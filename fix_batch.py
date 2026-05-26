#!/usr/bin/env python3
"""Generate a Node.js script that fixes translations in batches, then execute each batch separately."""
import json
import os
import re

with open('src/lib/data/traffic-signs.json', 'r') as f:
    data = json.load(f)

italianRe = re.compile(r'\b(il|lo|la|gli|che|non|sono|è |della|degli|delle|dei|dove|può|possono|devono|pertanto|perché|infatti|quindi|tuttavia|mentre|ancora|cioè)\b', re.I)

# Find indices needing fix
needs_fix = []
for i, s in enumerate(data['signs']):
    es = s.get('description_es', '')
    if italianRe.search(es) and es != s['description']:
        needs_fix.append(i)

print(f"Total signs needing fix: {len(needs_fix)}")

# Split into batch files of 20
BATCH_SIZE = 20
for b in range(0, len(needs_fix), BATCH_SIZE):
    batch = needs_fix[b:b+BATCH_SIZE]
    batch_num = b // BATCH_SIZE
    script_path = f'/tmp/fix_batch_{batch_num}.mjs'
    
    indices_js = json.dumps(batch)
    
    script_content = f"""import ZAI from 'z-ai-web-dev-sdk';
import fs from 'fs';

async function main() {{
  const zai = await ZAI.create();
  const data = JSON.parse(fs.readFileSync('src/lib/data/traffic-signs.json', 'utf-8'));
  const signs = data.signs;
  const indices = {indices_js};
  
  let fixed = 0;
  
  for (const i of indices) {{
    const es = signs[i].description_es || '';
    const prompt = 'Traduce al español esta descripción de señal de tráfico. Reemplaza TODAS las palabras italianas. Términos: sorpasso=adelantamiento, precedenza=prioridad, sosta=estacionamiento, fermata=parada, carreggiata=calzada, strada=carretera, veicolo=vehículo. Responde SOLO la traducción:\\n\\n' + es;
    
    try {{
      const r = await zai.chat.completions.create({{
        messages: [
          {{role: 'system', content: 'Traductor. Responde SOLO la traducción al español.'}},
          {{role: 'user', content: prompt}}
        ],
        temperature: 0.05,
        max_tokens: 1200,
      }});
      
      const t = r.choices[0]?.message?.content?.trim();
      if (t && t.length > 30) {{
        signs[i].description_es = t;
        fixed++;
      }}
    }} catch (err) {{
      console.error('Error:', err.message?.substring(0, 80));
    }}
    
    await new Promise(r => setTimeout(r, 2000));
  }}
  
  fs.writeFileSync('src/lib/data/traffic-signs.json', JSON.stringify(data, null, 2), 'utf-8');
  fs.writeFileSync('public/signs-data.json', JSON.stringify(data, null, 2), 'utf-8');
  console.log('Batch done! Fixed:', fixed);
}}

main().catch(err => console.error('Fatal:', err.message));
"""
    with open(script_path, 'w') as f:
        f.write(script_content)

print(f"Generated {len(needs_fix) // BATCH_SIZE + 1} batch scripts in /tmp/")
print("Run them with: cd /home/z/my-project && node /tmp/fix_batch_N.mjs")
