// Controle van de taalpakketten: elke rij heeft 4 kolommen, geen lege vertalingen, placeholders gelijk in DE/FR/ES, geen rechte apostrof in tekst, geen dubbele sleutels.
const fs=require('fs'); global.window=global; let rows=[]; global.MV={i18n:{addRows(r){rows=rows.concat(r)}}};
for(const f of ['lang-pack-1','lang-pack-2','lang-pack-3','lang-pack-4']) eval(fs.readFileSync('js/'+f+'.js','utf8'));
const bad=[]; const seen=new Map(); const ph=s=>(String(s).match(/\{\w+\}/g)||[]).sort().join();
rows.forEach((r,i)=>{ if(r.length!==4) bad.push('rij '+i+' heeft '+r.length+' kolommen: '+r[0]); const k=r[0]; if(seen.has(k)) bad.push('dubbele sleutel '+k); seen.set(k,1);
  for(let c=1;c<4;c++){ if(!r[c]||!String(r[c]).trim()) bad.push('leeg '+k+' kolom '+c); if(/'/.test(r[c])) bad.push('rechte apostrof in '+k); if(/  /.test(r[c])) bad.push('dubbele spatie '+k); if(String(r[c])!==String(r[c]).trim()) bad.push('spatie rand '+k); }
  if(!(ph(r[1])===ph(r[2])&&ph(r[2])===ph(r[3]))) bad.push('placeholders verschillen '+k+': '+ph(r[1])+' | '+ph(r[2])+' | '+ph(r[3])); });
console.log(rows.length+' rijen'); bad.forEach(b=>console.log('PROBLEEM',b)); console.log(bad.length?bad.length+' problemen':'taalpakketten OK'); process.exit(bad.length?1:0);
