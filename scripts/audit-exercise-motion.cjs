// Generate static start/middle/end diagrams for manual visual review.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const motion=require('../exercise-motion.js');
const dir=process.argv[2]||path.join(os.tmpdir(),'fitness-motion-audit');
fs.mkdirSync(dir,{recursive:true});
class Element{
  constructor(tag){this.tag=tag;this.attrs={};this.children=[];}
  setAttribute(k,v){this.attrs[k]=String(v);}
  append(n){this.children.push(n);}
  replaceChildren(){this.children=[];}
  html(){
    const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
    return '<'+this.tag+' '+Object.entries(this.attrs).map(([k,v])=>k+'="'+esc(v)+'"').join(' ')+'>'+
      this.children.map(n=>n.html()).join('')+'</'+this.tag+'>';
  }
}
global.document={createElementNS:(_,tag)=>new Element(tag)};
global.cancelAnimationFrame=()=>{};
const names=motion.names();
for(let i=0;i<names.length;i+=5){
  const rows=names.slice(i,i+5).map(name=>{
    const svg=new Element('svg'),anim=motion.mount(svg,name);
    const frames=[0,.5,1].map(t=>{anim.seek(t);return '<div>'+svg.html()+'<small>'+Math.round(t*100)+'%</small></div>';});
    return '<section><h2>'+name+'</h2><article>'+frames.join('')+'</article></section>';
  });
  fs.writeFileSync(path.join(dir,'page-'+(i/5+1)+'.html'),'<!doctype html><meta charset="utf-8"><style>'+
    'body{margin:14px;background:#edf3ed;color:#203b32;font:16px system-ui}section{background:white;border-radius:12px;margin-bottom:10px;padding:8px 12px}h2{font-size:17px;margin:0}article{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}svg{display:block;width:100%;height:150px;background:#f2f6f1}small{display:block;text-align:center}</style>'+rows.join(''));
}
console.log(dir);
