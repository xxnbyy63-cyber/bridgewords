// Verify the shipped recording, its Mandarin syllables and its guard silence.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import app from '../app.js';
import {phrasesFor} from '../tools/phrases.mjs';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root));
const json=p=>JSON.parse(read(p));
const manifest=json('audio/manifest.json').zh;
const release=app.CACHE_VERSION.replace('bridgewords-','');
const voice=json('audio/'+release+'-provenance.json').voices.zh;
const audit=json('audio/'+voice.phonemeAudit);
assert.equal(createHash('sha256').update(read('audio/'+voice.phonemeAudit)).digest('hex'),voice.phonemeAuditSha256);
assert.equal(audit.mp3DelaySamples,576);
assert.equal(audit.lengthScale,1.12);
assert.equal(voice.trimGeneratedSpeech,false);
const details=new Map(audit.details.map(d=>[app.normalizeSpeechText(d.text),d]));
assert.deepEqual([...details.keys()].sort(),Object.keys(manifest.clips).sort());
for(const phrase of phrasesFor('zh')){
  const d=details.get(app.normalizeSpeechText(phrase.text));
  assert.equal(d.spokenText||d.text,phrase.spokenText||phrase.text);
  assert.ok(d.phonemes.flat().length>0,phrase.text);
  const times=manifest.clips[app.normalizeSpeechText(phrase.text)];
  assert.ok(Math.abs(times[0]-(d.start_samples+576)/audit.sampleRate)<.0011);
  assert.ok(Math.abs(times[1]-d.samples/audit.sampleRate)<.0006);
}
const allergy=details.get(app.normalizeSpeechText(app.STR.zh.questions.allergy));
assert.deepEqual(allergy.phonemes.flat(),['n','in','2','d','ui','4','sh','en','2','m','e','5','y','ao','4','w','u','4','g','uo','4','m','in','3','m','a','5','？']);
for(const key of ['when','meds']){
  const phones=details.get(app.normalizeSpeechText(app.STR.zh.questions[key])).phonemes.flat().join(' ');
  assert.ok(phones.includes('m e 5'),key+' must retain 么 as a neutral-tone syllable');
}
const portable=JSON.parse(read('bridgewords.html').toString().split('window.__BW_CORE_AUDIO__=')[1].split(';</script>')[0]).zh;
for(const [label,bytes,clips] of [
  ['hosted',read('audio/'+manifest.file),manifest.clips],
  ['portable',Buffer.from(portable.src.split(',')[1],'base64'),portable.clips]
]){
  const pcm=execFileSync('ffmpeg',['-v','error','-i','pipe:0','-ar','22050','-ac','1','-f','s16le','pipe:1'],{input:bytes,maxBuffer:128*1024*1024,windowsHide:true});
  for(const [key,[start,duration]] of Object.entries(clips)){
    const begin=Math.round(start*22050),size=Math.round(duration*22050);
    let first=-1,last=-1;
    for(let n=0;n<size;n++)if(Math.abs(pcm.readInt16LE((begin+n)*2))>=80){if(first<0)first=n;last=n;}
    assert.ok(first>=22050*.40,label+' insufficient onset guard: '+key);
    assert.ok(last>first,label+' empty recording: '+key);
    assert.ok((size-last)/22050>=.14,label+' insufficient final guard: '+key);
  }
}
console.log('Verified all 520 Mandarin phoneme entries and hosted/portable onset and ending guards.');
