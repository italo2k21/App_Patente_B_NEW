#!/bin/bash
# Continuous translation runner - processes batches until done
cd /home/z/my-project

BATCHES=500  # Maximum number of batches to process
DELAY=2      # Seconds between batches

for i in $(seq 1 $BATCHES); do
  result=$(node -e "
import ZAI from 'z-ai-web-dev-sdk';
import fs from 'fs';
const questions = JSON.parse(fs.readFileSync('public/questions.json', 'utf-8'));
const existing = JSON.parse(fs.readFileSync('public/questions_es.json', 'utf-8'));
const subEsMap = {};
for (const q of questions) { const e = existing[q.id]; if (e?.sub_es) subEsMap[q.sub] = e.sub_es; }

const needsText = questions.filter(q => !existing[q.id]?.text_es);
if (needsText.length === 0) { console.log('ALL DONE'); process.exit(0); }

const zai = await ZAI.create();
const batch = needsText.slice(0, 40);
const input = batch.map((q, idx) => idx + 1 + '|' + q.id + '|' + q.text).join('\\n');
const completion = await zai.chat.completions.create({
  messages: [
    { role: 'system', content: 'Traductor italiano→español exámenes de conducir. Formato: NÚMERO|ID|TRADUCCIÓN_ESPAÑOL' },
    { role: 'user', content: input }
  ],
  temperature: 0.1,
});
const lines = (completion.choices[0]?.message?.content || '').trim().split('\\n');
let count = 0;
for (let j = 0; j < batch.length; j++) {
  const q = batch[j];
  if (j < lines.length) {
    const parts = lines[j].trim().split('|');
    const translated = parts.length >= 3 ? parts.slice(2).join('|').trim() : lines[j].trim();
    if (translated && translated.length > 5) {
      if (!existing[q.id]) existing[q.id] = {};
      existing[q.id].text_es = translated;
      if (!existing[q.id].sub_es && subEsMap[q.sub]) existing[q.id].sub_es = subEsMap[q.sub];
      count++;
    }
  }
}
fs.writeFileSync('public/questions_es.json', JSON.stringify(existing));
const total = Object.values(existing).filter(v => v.text_es).length;
console.log(total + '/7144 (' + (total/7144*100).toFixed(1) + '%)');
" 2>&1)
  
  echo "Batch $i: $result"
  
  if [[ "$result" == *"ALL DONE"* ]]; then
    echo "Translation complete!"
    break
  fi
  
  sleep $DELAY
done
