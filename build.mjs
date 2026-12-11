import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const template=readFileSync('template.html','utf8'),css=readFileSync('style.css','utf8');
const model=readFileSync('shared/model.mjs','utf8').replace(/^export /gm,'');
const app=readFileSync('app.js','utf8');
function html(mode){return template.replace('__MODE__',mode).replace('__PWA__',mode==='cloud'?'<link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/icon-192.png"><link rel="icon" href="/icon-192.png">':'').replace('__CSS__',()=>css).replace('__SCRIPT__',()=>model+'\n'+app);}
mkdirSync('public',{recursive:true});writeFileSync('public/index.html',html('cloud'));if(process.argv.includes('--preview'))writeFileSync('../essens-planung-vorschau-v1.1.html',html('demo'));
