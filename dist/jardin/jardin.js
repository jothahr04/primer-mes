const tipos=Object.keys(especies);
const camas=[[.22,.63],[.46,.62],[.7,.64],[.3,.86],[.54,.84],[.76,.88]];
const fases=["brote","tallo","capullo","en flor"];
const clave="alejandra.jardin.v1";
const prado=document.querySelector("#prado"), canvas=document.querySelector("#paisaje");
const nota=document.querySelector("#nota"), ayuda=nota.textContent;
const fondo=document.createElement("canvas"), ctx=canvas.getContext("2d");
const reducido=matchMedia("(prefers-reduced-motion: reduce)");
let plantas=["rosa","girasol","cosmos","tulipan",null,"cosmos"].map(tipo=>tipo?{tipo,fase:3,hasta:0}:null);
let w,h,capa,gesto=null,lluvia=[],ondas=[],animacion=0,ultimaGota=0,aviso=0;
function cargar(){
  try{
    const datos=JSON.parse(localStorage.getItem(clave));
    if(Array.isArray(datos)&&datos.length===6&&datos.every(p=>p===null||(p&&Object.hasOwn(especies,p.tipo)&&Number.isInteger(p.fase)&&p.fase>=0&&p.fase<=3&&Number.isFinite(p.hasta)))) plantas=datos;
  }catch{document.querySelector("#error").hidden=false;}
}
function guardar(){
  try{localStorage.setItem(clave,JSON.stringify(plantas));}catch{document.querySelector("#error").hidden=false;}
}
function decir(texto){
  nota.textContent=texto;clearTimeout(aviso);aviso=setTimeout(()=>nota.textContent=ayuda,3000);
}
function base(i){return [camas[i][0]*w,camas[i][1]*h];}
function preparar(){
  const caja=canvas.getBoundingClientRect();w=Math.max(180,Math.round(caja.width/2.1));h=Math.max(150,Math.round(caja.height/2.1));
  canvas.width=fondo.width=w;canvas.height=fondo.height=h;
  const c=fondo.getContext("2d");paisaje(c,w,h);
  const rnd=azar(52);
  // Los bordes florecidos rodean los claros donde se puede sembrar.
  const adornos=[];
  for(let i=0;i<w*.32;i++){
    const franja=i%3, x=rnd()*w;
    const y=franja===0?h*(.51+rnd()*.04):franja===1?h*(.96+rnd()*.065):h*(.58+rnd()*.36);
    if(franja===2 && x>w*.095 && x<w*.86)continue;
    adornos.push({x,y,tipo:tipos[i%4],s:.29+rnd()*(franja===1?.64:.36)});
  }
  adornos.sort((a,b)=>a.y-b.y);
  capa=document.createElement("canvas");capa.width=w;capa.height=h;const delante=capa.getContext("2d");
  adornos.forEach(f=>pintarFlor(f.y>h*.94?delante:c,f.x,f.y,f.tipo,3,f.s));
  dibujar(performance.now());
}
function actualizar(){
  plantas.forEach((p,i)=>{
    const b=document.querySelector("#parcelas").children[i];
    b.setAttribute("aria-label",p?"Regar "+especies[p.tipo][0]+", "+fases[p.fase]:"Sembrar en el claro "+(i+1));
  });
}
function dibujar(t){
  if(!w)return;
  ctx.drawImage(fondo,0,0);const {oval:o,rect:r}=lapiz(ctx);
  plantas.forEach((p,i)=>{
    const [x,y]=base(i),esc=Math.min(1.34,w/196)*(i>2?1:.82);
    const onda=ondas.find(e=>e.i===i);
    o(x,y+1,Math.min(18,w*.078),3,p?"#90ab65":"#b08b61");
    if(!p){r(x-6,y,3,1,"#d0ac7c");r(x+3,y+1,4,1,"#866b4c");return;}
    for(const [dx,dy,escala] of [[-9,0,.73],[9,1,.62],[0,1,1]]){
      ctx.save();ctx.translate(Math.round(x+dx*esc),Math.round(y+dy));
      if(onda&&!reducido.matches)ctx.rotate(Math.sin((t-onda.t)/90)*.1*Math.max(0,1-(t-onda.t)/1000));
      pintarFlor(ctx,0,0,p.tipo,p.fase,esc*escala);ctx.restore();
    }
  });
  ctx.drawImage(capa,0,0);
  lluvia=lluvia.filter(g=>t-g.t<460);
  for(const g of lluvia){const f=Math.max(0,(t-g.t)/460);r(g.x+(1-f)*5,g.y-19*(1-f*f),1,2+f*2,"#538fa6");r(g.x+(1-f)*5+1,g.y-20*(1-f*f),1,2,"#d8f8fb");}
  for(const onda of ondas){
    if(plantas[onda.i]?.fase!==3 || reducido.matches)continue;
    const [bx,by]=base(onda.i),f=(t-onda.t)/1000;
    const x=bx+Math.sin(f*4)*9,y=by-28-f*18;
    o(x-2,y-1,2,2,"#f9cc7d");o(x+2,y-1,2,2,"#f1a66e");r(x,y,1,2,"#735e47");
  }
  const [cx,cy]=gesto?gesto.pos:[w*.93,h*.87];
  ctx.save();ctx.translate(Math.round(cx+5),Math.round(cy-(gesto?19:4)));
  ctx.rotate(gesto?-.25:0);
  o(15,2,5,5,"#385e67");o(15,2,3,3,"#a7d4c3");r(4,-2,11,11,"#548693");r(5,-1,8,7,"#87b5ae");r(4,8,11,2,"#3f6670");
  r(1,-1,4,4,"#578c92");r(-2,-3,4,3,"#79a5a5");r(-3,-4,3,2,"#436d74");ctx.restore();
  ondas=ondas.filter(e=>t-e.t<1000);
}
function bucle(t){
  animacion=0;
  if(gesto && t-ultimaGota>90) mojar(gesto.pos,t);
  dibujar(t);
  if(gesto||lluvia.length||ondas.length) animacion=requestAnimationFrame(bucle);
}
function animar(){if(!animacion)animacion=requestAnimationFrame(bucle);}
function coordenadas(e){
  const b=canvas.getBoundingClientRect();return [(e.clientX-b.left)*w/b.width,(e.clientY-b.top)*h/b.height];
}
function cercana([x,y]){
  let elegida=-1,distancia=Infinity;
  plantas.forEach((p,i)=>{
    const [bx,by]=base(i),alto=p?[7,13,21,30][p.fase]*Math.min(1.34,w/196):0;
    const d=Math.hypot((bx-x)/Math.min(25,w*.11),Math.max(0,by-alto-6-y,y-by-5)/12);
    if(d<1&&d<distancia){elegida=i;distancia=d;}
  });
  return elegida;
}
function regar(i,t){
  const p=plantas[i];
  if(!p||gesto?.visitadas.has(i))return;
  gesto?.visitadas.add(i);ondas=ondas.filter(e=>e.i!==i);ondas.push({i,t});
  if(p.fase<3 && !p.hasta){
    p.hasta=Date.now()+1400;guardar();decir("Tu "+especies[p.tipo][0].toLowerCase()+" está creciendo.");
  }
}
function mojar(pos,t){
  ultimaGota=t;
  for(let n=0;n<(reducido.matches?2:7);n++)lluvia.push({x:pos[0]+(Math.random()-.5)*13,y:pos[1]+Math.random()*5,t});
  const i=cercana(pos);if(i>=0)regar(i,t);
}
function sembrar(i){
  const tipo=tipos[Math.floor(Math.random()*tipos.length)];
  plantas[i]={tipo,fase:0,hasta:0};guardar();actualizar();decir("Brotó un "+(tipo==="rosa"?"rosal":especies[tipo][0].toLowerCase())+". Pasa el dedo para regarlo.");animar();
}
cargar();
camas.forEach(([x,y],i)=>{
  const b=document.createElement("button");b.className="parcela";b.style.left=(x*100)+"%";b.style.top=(y*100+2)+"%";
  b.onclick=e=>{if(e.detail!==0)return;if(!plantas[i])sembrar(i);else{mojar(base(i),performance.now());animar();}};
  document.querySelector("#parcelas").append(b);
});
prado.onpointerdown=e=>{
  if(gesto||e.button!==0)return;
  const pos=coordenadas(e);
  gesto={id:e.pointerId,pos,inicio:pos,visitadas:new Set(),arrastro:false};
  prado.setPointerCapture(e.pointerId);mojar(pos,performance.now());animar();
};
prado.onpointermove=e=>{
  if(e.pointerId!==gesto?.id)return;
  gesto.pos=coordenadas(e);
  if(Math.hypot(gesto.pos[0]-gesto.inicio[0],gesto.pos[1]-gesto.inicio[1])>5)gesto.arrastro=true;
  const i=cercana(gesto.pos);if(i>=0)regar(i,performance.now());
};
prado.onpointerup=e=>{
  if(e.pointerId!==gesto?.id)return;
  const i=cercana(coordenadas(e));if(!gesto.arrastro && i>=0&&!plantas[i])sembrar(i);
  gesto=null;
};
prado.onlostpointercapture=prado.onpointercancel=()=>{gesto=null;};
function madurar(){
  let cambio=false;
  plantas.forEach((p,i)=>{if(p?.hasta&&Date.now()>=p.hasta){p.fase=Math.min(3,p.fase+1);p.hasta=0;cambio=true;ondas.push({i,t:performance.now()});}});
  if(cambio){guardar();actualizar();animar();}
}
window.addEventListener("storage",e=>{if(e.key===clave){cargar();actualizar();animar();}});
new ResizeObserver(preparar).observe(prado);
actualizar();madurar();setInterval(madurar,300);

