const tipos=Object.keys(especies), clave="alejandra.jardin.prado.v3";
const camas=[[.18,.75],[.41,.74],[.72,.77],[.3,.91],[.55,.88],[.82,.95]];
const nombres=["brote","tallo","capullo","en flor"];
const canvas=document.querySelector("#paisaje"),prado=document.querySelector("#prado");
const c=canvas.getContext("2d"),nota=document.querySelector("#nota"),ayuda=nota.textContent;
const quieto=matchMedia("(prefers-reduced-motion: reduce)");
let w=0,h=0,d=1,pintarFondo,floresSilvestres=[],plantas=[],gotas=[],ondas=[],gesto=null;
let raf=0,ultimoFrame=0,vista=0,destino=0,mensaje,teclado=[.5,.82],foco=false;
function cargar(){
  try{
    const datos=JSON.parse(localStorage.getItem(clave));
    const anteriores=Array.isArray(datos)?datos:JSON.parse(localStorage.getItem("alejandra.jardin.lago.v2"));
    if(Array.isArray(anteriores)){
      plantas=anteriores.filter(p=>p&&Object.hasOwn(especies,p.tipo)&&Number.isFinite(p.x)&&Number.isFinite(p.y)).map(p=>({
        x:p.x,y:p.y,tipo:p.tipo,progreso:Number.isFinite(p.progreso)?Math.max(.01,Math.min(1,p.progreso)):[.16,.4,.72,1][Math.max(0,Math.min(3,p.fase||0))],giro:p.giro||0
      }));
      if(!Array.isArray(datos))guardar();return;
    }
    const legado=JSON.parse(localStorage.getItem("alejandra.jardin.v1"));
    if(Array.isArray(legado)&&legado.length===6){
      plantas=legado.flatMap((p,i)=>p&&Object.hasOwn(especies,p.tipo)?[{tipo:p.tipo,progreso:[.16,.4,.72,1][Math.min(3,p.fase+(p.hasta&&p.hasta<=Date.now()?1:0))],x:camas[i][0],y:camas[i][1]}]:[]);
      guardar();return;
    }
  }catch{document.querySelector("#error").hidden=false;}
  plantas=camas.flatMap(([x,y],i)=>i===4?[]:[{x,y,tipo:tipos[i%4],progreso:1}]);
}
function guardar(){try{localStorage.setItem(clave,JSON.stringify(plantas.map(({x,y,tipo,progreso,giro})=>({x,y,tipo,progreso,giro}))));}catch{document.querySelector("#error").hidden=false;}}
function decir(texto){if(nota.textContent!==texto)nota.textContent=texto;clearTimeout(mensaje);mensaje=setTimeout(()=>nota.textContent=ayuda,3200);}
function preparar(){
  w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
  d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  c.setTransform(d,0,0,d,0,0);
  pintarFondo=crearPaisaje(w,h,d);
  const rnd=azar(108);floresSilvestres=[];
  const cantidad=Math.round(w*.105),grupos=Array.from({length:9},()=>({x:.04+rnd()*.92,tipo:tipos[Math.floor(rnd()*4)]}));
  for(let i=0;i<cantidad;i++){
    const banda=rnd(),grupo=grupos[Math.floor(rnd()*grupos.length)];
    const centro=banda>.79?(rnd()<.5?.08:.92):grupo.x;
    const x=Math.max(.01,Math.min(.99,centro+(rnd()-.5)*(banda>.79?.2:.15)));
    const y=banda<.34?orilla(x)+.012+rnd()*.045:banda<.79?.68+rnd()*.17:.81+rnd()*.17;
    const tipo=rnd()<.68?grupo.tipo:tipos[Math.floor(rnd()*4)];
    const s=banda<.34?.13+rnd()*.11:banda<.79?.23+rnd()*.16:.36+rnd()*.26;
    floresSilvestres.push({x,y,tipo,progreso:1,s,giro:(rnd()-.5)*.6});
  }
  dibujar(performance.now());animar();
}
function escala(p){return p.s||(.52+(p.y-.58)*1.1)*Math.min(1.1,w/405);}
function tocarFlor(x,y){
  let mejor=null,min=1;
  for(const p of plantas){
    const s=escala(p),alto=70*(p.progreso||.025)*s;
    const distancia=Math.hypot((x-p.x*w)/(Math.max(10,16*s)),Math.max(y-p.y*h,p.y*h-alto-y,0)/Math.max(10,19*s));
    if(distancia<min){min=distancia;mejor=p;}
  }
  return mejor;
}
function agitar(p,t){p.toque=t;}
function cultivar(x,y,t){
  let p=tocarFlor(x,y);
  if(!p){
    if(y<h*orilla(x/w))return;
    p={x:x/w,y:y/h,tipo:tipos[Math.floor(Math.random()*tipos.length)],progreso:.015,giro:(Math.random()-.5)*.12};
    plantas.push(p);gesto.ultimo=t;gesto.guardado=t;guardar();decir("Plantaste una semillita. Sigue regándola y va creciendo.");
  }
  if(gesto.planta!==p){gesto.planta=p;gesto.ultimo=t;gesto.guardado=t;agitar(p,t);}
  if(p.progreso<1){
    const avance=Math.min(90,Math.max(0,t-gesto.ultimo));
    p.progreso=Math.min(1,p.progreso+avance/10500);gesto.ultimo=t;agitar(p,t);
    if(t-gesto.guardado>650){guardar();gesto.guardado=t;}
    if(p.progreso===1){guardar();decir("Mira qué linda quedó tu "+especies[p.tipo][0].toLowerCase()+".");}
  }
}
function zona(x,y){
  if(tocarFlor(x,y)||y>=h*orilla(x/w))return "tierra";
  return y>=h*.422?"lago":"cielo";
}
function interactuar(t){
  const {x,y}=gesto,z=zona(x,y);
  if(z==="tierra"){
    cultivar(x,y,t);
    if(t-gesto.emision>75){
      for(let n=0;n<5;n++)gotas.push({x:x+(Math.random()-.5)*16,y:y+Math.random()*3,t});
      gesto.emision=t;
    }
  }else{
    gesto.planta=null;
    if(z==="lago"&&t-gesto.emision>480){ondas.push({x,y,t});gesto.emision=t;}
  }
}
function regadera(x,y){
  c.save();c.translate(x+7,y-29);c.rotate(-.22);
  trazo(c,"M14 -10 C38 -20 36 9 17 8","#446f77",4);
  c.fillStyle=grad(c,0,-14,17,12,"#b5d6c7","#72a3a1","#497780");
  c.fill(new Path2D("M-2 -12 Q9 -15 21 -10 L21 9 Q9 14 -2 9 Z"));
  trazo(c,"M2 2 Q-5 0 -10 -9","#759b9a",4);oval(c,-11,-10,5,2.2,"#537a7d",-.5);c.restore();
}
function dibujar(t){
  if(!pintarFondo)return;
  const sol=quieto.matches?0:t;vista+=(destino-vista)*.08;
  pintarFondo(c,t,quieto.matches?0:vista,quieto.matches);
  const orden=[...floresSilvestres,...plantas].sort((a,b)=>a.y-b.y);
  for(const p of orden){
    const viento=quieto.matches?0:Math.sin(sol/1600+p.x*7+p.y*3)*.04;
    const dt=t-(p.toque??-5000),balance=dt<950&&!quieto.matches?Math.sin(dt/100)*.12*(1-dt/950):0;
    if(p.progreso!==undefined)pintarPlanta(c,p.x*w,p.y*h,p.tipo,p.progreso,escala(p),viento+(p.giro||0)+balance,sol);
    else pintarPlanta(c,p.x*w,p.y*h,p.tipo,1,escala(p),viento+(p.giro||0)+balance,sol);
  }
  gotas=gotas.filter(g=>t-g.t<400);ondas=ondas.filter(o=>t-o.t<1100);
  for(const g of gotas){const f=(t-g.t)/400;oval(c,g.x-4*(1-f),g.y-37*(1-f*f),1.1,2+f,"#8ad0d9",-.15);}
  for(const a of ondas){
    const f=(t-a.t)/1100;c.beginPath();c.ellipse(a.x,a.y,2+f*23,1+f*6,0,0,2*Math.PI);
    c.strokeStyle="rgba(249,239,207,"+(1-f)+")";c.lineWidth=1.5;c.stroke();
  }
  if(gesto&&zona(gesto.x,gesto.y)==="tierra")regadera(gesto.x,gesto.y);
  if(foco){c.beginPath();c.arc(teclado[0]*w,teclado[1]*h,9,0,2*Math.PI);c.strokeStyle="#fff7cc";c.lineWidth=2;c.stroke();}
}
function frame(t){
  raf=0;if(document.hidden)return;
  if(t-ultimoFrame>=30){if(gesto)interactuar(t);dibujar(t);ultimoFrame=t;}
  if(!quieto.matches||gesto||ondas.length||gotas.length)animar();
}
function animar(){if(!raf&&!document.hidden)raf=requestAnimationFrame(frame);}
function empezar(id,x,y){
  const t=performance.now();gesto={id,x,y,emision:-2000,planta:null,ultimo:t,guardado:t};
  destino=x/w-.5;interactuar(t);
  if(zona(x,y)==="cielo")decir("Riega el prado que bordea el lago.");
  animar();
}
function posicion(e){
  const r=canvas.getBoundingClientRect();
  return [Math.max(0,Math.min(w-1,e.clientX-r.left)),Math.max(0,Math.min(h-1,e.clientY-r.top))];
}
prado.onpointerdown=e=>{
  if(gesto||e.button!==0)return;
  foco=false;prado.setPointerCapture(e.pointerId);empezar(e.pointerId,...posicion(e));
};
prado.onpointermove=e=>{
  const [x,y]=posicion(e);destino=x/w-.5;
  if(e.pointerId!==gesto?.id)return;
  const r=canvas.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){gesto=null;return;}
  gesto.x=x;gesto.y=y;
};
prado.onpointerup=prado.onpointercancel=prado.onlostpointercapture=e=>{if(e.pointerId===gesto?.id)gesto=null;};
prado.onkeydown=e=>{
  const pasos={ArrowUp:[0,-.04],ArrowDown:[0,.04],ArrowLeft:[-.04,0],ArrowRight:[.04,0]};
  if(!pasos[e.key]&&e.key!==" "&&e.key!=="Enter")return;
  e.preventDefault();foco=true;
  if(pasos[e.key])teclado=teclado.map((v,i)=>Math.max(.025,Math.min(.985,v+pasos[e.key][i])));
  else if(!gesto)empezar("teclado",teclado[0]*w,teclado[1]*h);
  if(gesto?.id==="teclado"){gesto.x=teclado[0]*w;gesto.y=teclado[1]*h;}animar();
};
prado.onkeyup=e=>{if((e.key===" "||e.key==="Enter")&&gesto?.id==="teclado")gesto=null;};
prado.onblur=()=>{foco=false;gesto=null;animar();};
document.addEventListener("visibilitychange",()=>{gesto=null;if(document.hidden){cancelAnimationFrame(raf);raf=0;}else animar();});
quieto.addEventListener("change",animar);
window.addEventListener("storage",e=>{if(e.key===clave){gesto=null;cargar();animar();}});
cargar();new ResizeObserver(preparar).observe(prado);

