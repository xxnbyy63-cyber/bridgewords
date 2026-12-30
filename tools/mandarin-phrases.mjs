// Preserve legacy fixed phrases used by previously saved cards when rebuilding Mandarin.
// node tools/mandarin-phrases.mjs > mandarin-phrases.json
import {readFileSync} from 'node:fs';
import app from '../app.js';
import {phrasesFor} from './phrases.mjs';
const phrases=phrasesFor('zh');
const keys=new Set(phrases.map(p=>app.normalizeSpeechText(p.text)));
const prior=JSON.parse(readFileSync(new URL('../audio/manifest.json',import.meta.url),'utf8')).zh;
for(const key of Object.keys(prior.clips))if(!keys.has(key)){
  const item={key:'legacy.'+phrases.length,text:key};
  if(key.includes(' · '))item.spokenText=key.replaceAll(' · ','，');
  phrases.push(item);keys.add(key);
}
console.log(JSON.stringify({zh:phrases},null,2));
