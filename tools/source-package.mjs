// Build a flat GitHub source archive without dependencies or extracted copies.
import {existsSync,readFileSync,readdirSync,statSync,renameSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const defaultRoot=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const sourceDirectories=new Set(['audio','clinic-kit','docs','demo','proof','tests','tools']);
const rootFiles=new Set(['README.md','DEPLOYMENT.md','LANGUAGE_REVIEW.md','LICENSE',
  'index.html','app.js','styles.css','sw.js','manifest.webmanifest','icon.svg',
  'update-v71.html','update-v71.js','update-v71.css',
  'bridgewords.html','package.json','package-lock.json','amplify.jsonc',
  '.gitignore','.gitattributes','.amplifyignore','customHttp.yml',
  'ARTICLE.md','SUBMISSION_CHECKLIST.md','AGENT-TOOLKIT-PROOF.md']);
const ignoredDirectories=new Set(['node_modules','dist','.git','.aws','__pycache__']);
const ignoredFile=name=>/\.(?:zip|pyc|log|tmp|pem|p12|pfx|key)$/i.test(name)
  ||/^\.env(?:\.|$)/i.test(name)
  ||/^(?:credentials.*|id_rsa.*|id_ed25519.*|\.npmrc|\.netrc|.*secret.*|.*\.keystore)$/i.test(name)
  ||(/\.json$/i.test(name)&&!/^(?:manifest|package|package-lock|v\d+-(?:provenance|phonemes))\.json$/i.test(name));

export function collectSourceFiles(root=defaultRoot){
  const files=[];
  const manifest=join(root,'audio/manifest.json');
  const voices=new Set(existsSync(manifest)?Object.values(JSON.parse(readFileSync(manifest,'utf8'))).map(entry=>entry.file):[]);
  const release=existsSync(join(root,'sw.js'))?readFileSync(join(root,'sw.js'),'utf8').match(/bridgewords-v(\d+)/)?.[1]:null;
  function walk(directory,prefix=''){
    for(const entry of readdirSync(directory,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name,'en'))){
      const name=entry.name;
      if(prefix==='audio' && /\.mp3$/i.test(name) && !voices.has(name))continue;
      if(ignoredDirectories.has(name)||ignoredFile(name)||/^bridgewords-(?:github-update|amplify)-v\d+$/.test(name))continue;
      if(!prefix&&(entry.isDirectory()?!sourceDirectories.has(name):!rootFiles.has(name)))continue;
      const relative=prefix?prefix+'/'+name:name;
      if(release && prefix==='audio' && /^v\d+-/.test(name) &&
        !['v'+release+'-provenance.json','v65-phonemes.json','v49-provenance.json','v44-provenance.json'].includes(name))continue;
      if(release && prefix.startsWith('docs/') && /^(?:AUDIT|DEPLOYMENT|HANDOFF_REDESIGN)_/.test(name) &&
        !['AUDIT_V'+release+'.md','DEPLOYMENT_V'+release+'.md'].includes(name))continue;
      if(prefix==='demo' && !['YOUTUBE.md','DEMO_SCRIPT.md'].includes(name))continue;
      if(prefix==='proof' && !['agent-toolkit-install.png','agent-toolkit-list.png','agent-toolkit-use.png','VERIFICATION_V72.md','v72-restore.png','v72-playback.png'].includes(name))continue;
      if(entry.isSymbolicLink())throw new Error('Review symbolic link before packaging '+relative);
      if(entry.isDirectory())walk(join(directory,name),relative);
      else if(entry.isFile())files.push(relative);
    }
  }
  walk(root);
  return files.sort();
}

export function createSourcePackage(root=defaultRoot){
  const version=readFileSync(join(root,'sw.js'),'utf8').match(/bridgewords-v(\d+)/)?.[1];
  if(!version)throw new Error('Missing application cache version');
  const files=collectSourceFiles(root);
  for(const required of ['app.js','index.html','package.json','README.md','LICENSE','tools/site.mjs','audio/manifest.json']){
    if(!files.includes(required))throw new Error('Missing source file '+required);
  }
  const destination=join(root,'bridgewords-github-update-v'+version+'.zip');
  const temporary=destination+'.'+process.pid+'.tmp.zip';
  try{
    if(process.platform==='win32')execFileSync('tar.exe',['-a','-cf',temporary,'--',...files],{cwd:root,windowsHide:true,stdio:'pipe'});
    else execFileSync('zip',['-X',temporary,...files],{cwd:root,windowsHide:true,stdio:'pipe'});
    renameSync(temporary,destination);
  }finally{rmSync(temporary,{force:true});}
  return {path:destination,files:files.length,bytes:statSync(destination).size};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  console.log(JSON.stringify(createSourcePackage(),null,2));
}
