(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.FitnessRenderViewer=factory();
})(typeof window!=='undefined'?window:globalThis,function(){
  'use strict';
  const slug=name=>String(name).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const angleIndex=n=>((Math.round(n)%8)+8)%8;
  const frameIndex=t=>Math.round(Math.max(0,Math.min(1,Number(t)||0))*8);
  function mount(stage,svg,name,onFrame=()=>{}){
    const doc=stage.ownerDocument;
    const wrap=doc.createElement('div');wrap.className='render-viewer';
    const canvas=doc.createElement('canvas');canvas.width=320;canvas.height=400;canvas.tabIndex=0;
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',name+' rendered exercise preview. Use left and right arrow keys to change angle.');
    const tools=doc.createElement('div');tools.className='render-viewer-tools';
    const status=doc.createElement('span');status.setAttribute('role','status');status.textContent='Loading rendered preview…';
    function button(label,fn){
      const b=doc.createElement('button');b.type='button';b.className='mini-btn';b.textContent=label;b.onclick=fn;return b;
    }
    let angle=1,frame=0,side=1,running=false,raf=0,start=null,disposed=false,failed=false;
    let image=null,loadId=0,fallback=null,drag=null;
    const images=new Map();
    function draw(){
      if(disposed||failed||!image)return;
      const ctx=canvas.getContext('2d');
      if(ctx){ctx.drawImage(image,angle*320,frame*400,320,400,0,0,320,400);}
      status.textContent='Angle '+(angle*45)+'° · '+(frame+1)+' of 9 positions';
    }
    function turn(delta){angle=angleIndex(angle+delta);draw();}
    const left=button('Rotate left',()=>turn(-1)),right=button('Rotate right',()=>turn(1));
    tools.append(left,status,right);wrap.append(canvas,tools);stage.append(wrap);svg.setAttribute('hidden','');
    function load(){
      const id=++loadId;
      const key=slug(name+(name==='Dead Bug'&&side<0?' Alternate':''));
      if(images.has(key)){image=images.get(key);draw();return;}
      const img=new Image();
      img.onload=()=>{
        if(disposed||id!==loadId)return;
        if(img.naturalWidth!==2560||img.naturalHeight!==3600){useFallback();return;}
        images.set(key,img);image=img;draw();
      };
      img.onerror=()=>{if(!disposed&&id===loadId)useFallback();};
      img.src=new URL('assets/exercise-renders/'+key+'.jpg',doc.baseURI).href;
    }
    function useFallback(){
      if(failed)return;
      failed=true;wrap.hidden=true;svg.removeAttribute('hidden');
      fallback=window.FitnessMotion?.mount(svg,name,onFrame)||null;
      const note=doc.createElement('p');note.className='sub render-fallback-note';
      note.textContent='Rendered preview unavailable. Showing the movement diagram.';
      stage.append(note);
      if(running)fallback?.play();
    }
    canvas.addEventListener('pointerdown',e=>{
      if(e.pointerType==='mouse'&&e.button!==0)return;
      drag={id:e.pointerId,x:e.clientX};canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const delta=e.clientX-drag.x;
      if(Math.abs(delta)>=32){const steps=Math.trunc(delta/32);turn(steps);drag.x+=steps*32;}
    });
    const end=()=>{drag=null;};
    canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
    canvas.addEventListener('lostpointercapture',end);
    canvas.addEventListener('keydown',e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1);}
    });
    function tick(time){
      if(!running||disposed||failed)return;
      if(start===null)start=time;
      const phase=(time-start)/2800;
      const t=(1-Math.cos(phase*2*Math.PI))/2;
      const next=frameIndex(t);
      if(next!==frame){frame=next;draw();onFrame(frame/8);}
      raf=requestAnimationFrame(tick);
    }
    function pause(){
      running=false;cancelAnimationFrame(raf);fallback?.pause();
    }
    function play(){
      if(running||disposed)return;
      running=true;start=null;
      if(failed)fallback?.play();else raf=requestAnimationFrame(tick);
    }
    function seek(t,s=1){
      pause();
      if(failed){fallback?.seek(t,s);return;}
      frame=frameIndex(t);
      if(name==='Dead Bug'&&s!==side){side=s;image=null;load();}
      else draw();
    }
    function dispose(){
      if(disposed)return;
      pause();disposed=true;loadId++;images.clear();image=null;wrap.remove();
    }
    load();
    return {play,pause,seek,dispose};
  }
  return {slug,angleIndex,frameIndex,mount};
});
