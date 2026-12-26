(function(root,factory){
  if(typeof module==='object'&&module.exports) module.exports=factory();
  else root.FitnessMotion=factory();
})(typeof window!=='undefined'?window:globalThis,function(){
  // Joint coordinates in a simplified side or front view.
  const poses={
    bench:[
      [[48,102],[62,111],[72,116],[112,125],[77,91],[79,75],[133,112],[146,140],[160,144]],
      [[48,102],[62,111],[72,116],[112,125],[76,86],[76,52],[133,112],[146,140],[160,144]]],
    triceps:[
      [[94,22],[94,39],[91,49],[88,83],[100,55],[119,61],[94,110],[95,141],[109,144]],
      [[94,22],[94,39],[91,49],[88,83],[100,72],[104,94],[94,110],[95,141],[109,144]]],
    legcurl:[
      [[52,112],[68,121],[79,127],[112,129],[80,111],[65,109],[142,128],[165,137],[178,140]],
      [[52,112],[68,121],[79,127],[112,129],[80,111],[65,109],[142,128],[150,99],[157,87]]],
    extension:[
      [[80,24],[80,40],[78,50],[82,91],[92,66],[105,82],[126,93],[128,132],[142,136]],
      [[80,24],[80,40],[78,50],[82,91],[92,66],[105,82],[126,93],[158,94],[173,91]]],
    kneeRaise:[
      [[95,29],[95,45],[91,54],[88,91],[78,31],[77,10],[94,115],[96,141],[110,144]],
      [[95,29],[95,45],[91,54],[88,91],[78,31],[77,10],[124,88],[128,114],[140,118]]],
    deadbug:[
      [[46,115],[63,125],[73,130],[109,132],[77,110],[76,88],[125,103],[151,104],[163,106]],
      [[46,115],[63,125],[73,130],[109,132],[60,112],[42,100],[141,123],[169,136],[182,139]]],
    plank:[
      [[145,70],[130,79],[119,83],[84,95],[128,108],[145,137],[49,108],[25,138],[15,142]],
      [[145,70],[130,79],[119,83],[84,95],[128,108],[145,137],[49,108],[25,138],[15,142]]],
    fly:[
      [[100,22],[100,39],[83,49],[100,83],[56,51],[30,54],[85,111],[83,141],[72,144]],
      [[100,22],[100,39],[83,49],[100,83],[85,52],[99,56],[85,111],[83,141],[72,144]]],
    squat:[
      [[94,22],[94,39],[91,49],[88,83],[82,64],[76,47],[94,110],[95,141],[109,144]],
      [[102,40],[98,57],[93,65],[73,94],[110,66],[130,64],[111,109],[95,141],[109,144]]],
    hinge:[
      [[95,22],[94,39],[91,49],[88,83],[95,68],[96,89],[96,112],[96,141],[109,144]],
      [[127,56],[111,62],[103,65],[72,86],[110,84],[108,104],[88,114],[96,141],[109,144]]],
    press:[
      [[94,22],[94,39],[91,49],[88,83],[74,56],[64,42],[94,110],[95,141],[109,144]],
      [[94,22],[94,39],[91,49],[88,83],[113,46],[131,42],[94,110],[95,141],[109,144]]],
    overhead:[
      [[94,22],[94,39],[91,49],[88,83],[75,57],[82,39],[94,110],[95,141],[109,144]],
      [[94,22],[94,39],[91,49],[88,83],[83,30],[83,8],[94,110],[95,141],[109,144]]],
    row:[
      [[126,49],[110,58],[103,64],[73,85],[109,80],[122,94],[87,113],[96,141],[109,144]],
      [[126,49],[110,58],[103,64],[73,85],[84,68],[105,78],[87,113],[96,141],[109,144]]],
    curl:[
      [[94,22],[94,39],[91,49],[88,83],[89,68],[93,88],[94,110],[95,141],[109,144]],
      [[94,22],[94,39],[91,49],[88,83],[89,68],[108,56],[94,110],[95,141],[109,144]]],
    pull:[
      [[94,32],[94,48],[91,57],[88,91],[79,33],[77,10],[94,116],[95,141],[109,144]],
      [[94,19],[94,35],[91,44],[88,78],[74,42],[77,10],[94,103],[95,134],[109,137]]],
    raise:[
      [[100,22],[100,39],[83,49],[100,83],[78,68],[76,88],[85,111],[83,141],[72,144]],
      [[100,22],[100,39],[83,49],[100,83],[63,48],[43,49],[85,111],[83,141],[72,144]]],
    core:[
      [[55,116],[70,125],[80,129],[115,132],[83,112],[63,110],[132,111],[149,140],[164,144]],
      [[66,89],[78,103],[88,113],[115,132],[91,99],[72,96],[132,111],[149,140],[164,144]]],
    calf:[
      [[95,22],[94,39],[91,49],[88,83],[89,68],[93,88],[94,110],[95,141],[110,144]],
      [[95,16],[94,33],[91,43],[88,77],[89,62],[93,82],[94,104],[95,134],[110,144]]],
    lunge:[
      [[94,22],[94,39],[91,49],[88,83],[85,67],[87,86],[94,110],[95,141],[109,144]],
      [[94,40],[94,57],[91,65],[88,99],[85,81],[87,98],[121,111],[126,141],[141,144]]]
  };
  function pattern(name){
    const n=name.toLowerCase();
    if(/calf/.test(n)) return 'calf';
    if(/lunge/.test(n)) return 'lunge';
    if(/squat|leg press/.test(n)) return 'squat';
    if(/hamstring curl/.test(n)) return 'legcurl';
    if(/leg extension/.test(n)) return 'extension';
    if(/deadlift/.test(n)) return 'hinge';
    if(/knee raise/.test(n)) return 'kneeRaise';
    if(/dead bug/.test(n)) return 'deadbug';
    if(/plank/.test(n)) return 'plank';
    if(/crunch/.test(n)) return 'core';
    if(/pulldown|pull.up/.test(n)) return 'pull';
    if(/row/.test(n)) return 'row';
    if(/fly/.test(n)) return 'fly';
    if(/lateral raise|front raise/.test(n)) return 'raise';
    if(/pushdown|triceps extension/.test(n)) return 'triceps';
    if(/curl/.test(n)) return 'curl';
    if(/shoulder press/.test(n)) return 'overhead';
    if(/bench press|chest press/.test(n)) return 'bench';
    return null;
  }
  const links=[[0,1],[1,2],[2,3],[2,4],[4,5],[3,6],[6,7],[7,8]];
  function mount(svg,name){
    const ns='http://www.w3.org/2000/svg', p=poses[pattern(name)];
    if(!p) return null;
    const make=(tag,attrs)=>{const n=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));svg.append(n);return n;};
    svg.setAttribute('viewBox','0 0 200 160');
    svg.replaceChildren();
    make('path',{d:'M20 146 H180',stroke:'currentColor','stroke-opacity':'.25','stroke-width':2});
    const lines=links.map(()=>make('line',{stroke:'currentColor','stroke-width':6,'stroke-linecap':'round'}));
    const head=make('circle',{r:10,fill:'currentColor'});
    const joints=Array.from({length:9},()=>make('circle',{r:3,fill:'#96b978'}));
    function draw(t){
      const pts=p[0].map((v,i)=>v.map((x,j)=>x+(p[1][i][j]-x)*t));
      lines.forEach((line,i)=>{const [a,b]=links[i]; ['x1','y1','x2','y2'].forEach((k,j)=>line.setAttribute(k,[...pts[a],...pts[b]][j]));});
      head.setAttribute('cx',pts[0][0]);head.setAttribute('cy',pts[0][1]);
      joints.forEach((node,i)=>{node.setAttribute('cx',pts[i][0]);node.setAttribute('cy',pts[i][1]);});
    }
    let frame=0, running=false, start=0;
    function tick(time){if(!running)return;if(!start)start=time;draw((1-Math.cos((time-start)/650))/2);frame=requestAnimationFrame(tick);}
    function play(){if(running)return;running=true;start=0;frame=requestAnimationFrame(tick);}
    function pause(){running=false;cancelAnimationFrame(frame);}
    draw(0);return {play,pause};
  }
  return {pattern,mount};
});
