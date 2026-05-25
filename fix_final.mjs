import ZAI from 'z-ai-web-dev-sdk';
import fs from 'fs';

const BATCH = 5;
const DELAY = 8000;

async function main() {
  const zai = await ZAI.create();
  const data = JSON.parse(fs.readFileSync('src/lib/data/traffic-signs.json', 'utf-8'));
  const signs = data.signs;
  
  const italianRe = /\b(il|lo|la|gli|che|non|sono|è |della|degli|delle|dei|dove|può|possono|devono|pertanto|perché|infatti|quindi|tuttavia|mentre|ancora|cioè)\b/i;
  
  const needsFix = [];
  for (let i = 0; i < signs.length; i++) {
    const es = signs[i].description_es || '';
    if (italianRe.test(es) && es !== signs[i].description) needsFix.push(i);
  }
  
  console.log(`Fixing ${needsFix.length} signs with ${DELAY}ms delay...`);
  let fixed = 0, errors = 0;
  
  for (const i of needsFix) {
    const es = signs[i].description_es || '';
    const prompt = `Traduce completamente al español. Reemplaza TODAS las palabras italianas. Responde SOLO la traducción:\n\n${es}`;
    
    try {
      const r = await zai.chat.completions.create({
        messages: [
          {role: 'system', content: 'Traductor italiano-español de señales de tráfico. SOLO traducción, sin explicaciones.'},
          {role: 'user', content: prompt}
        ],
        temperature: 0.05,
        max_tokens: 1200,
      });
      
      const t = r.choices[0]?.message?.content?.trim();
      if (t && t.length > 30 && !t.startsWith('Por supuesto') && !t.startsWith('###')) {
        signs[i].description_es = t;
        fixed++;
        process.stdout.write('.');
      } else {
        errors++;
        process.stdout.write('x');
      }
    } catch (err) {
      errors++;
      process.stdout.write('E');
      if (err.message?.includes('429')) {
        console.log('\n429 Rate limit, waiting 15s...');
        await new Promise(r => setTimeout(r, 15000));
        try {
          const r2 = await zai.chat.completions.create({
            messages: [
              {role: 'system', content: 'Solo traducción.'},
              {role: 'user', content: prompt}
            ],
            temperature: 0.05,
            max_tokens: 1200,
          });
          const t2 = r2.choices[0]?.message?.content?.trim();
          if (t2 && t2.length > 30) { signs[i].description_es = t2; fixed++; }
        } catch(e) {}
      }
      if (errors > 40) break;
    }
    
    if (fixed % 10 === 0 && fixed > 0) {
      fs.writeFileSync('src/lib/data/traffic-signs.json', JSON.stringify(data, null, 2), 'utf-8');
      fs.writeFileSync('public/signs-data.json', JSON.stringify(data, null, 2), 'utf-8');
      console.log(` [${fixed}/${needsFix.length}] `);
    }
    
    await new Promise(r => setTimeout(r, DELAY));
  }
  
  fs.writeFileSync('src/lib/data/traffic-signs.json', JSON.stringify(data, null, 2), 'utf-8');
  fs.writeFileSync('public/signs-data.json', JSON.stringify(data, null, 2), 'utf-8');
  console.log(`\nDone! Fixed: ${fixed}, Errors: ${errors}`);
}

main().catch(e => console.error('Fatal:', e.message));
