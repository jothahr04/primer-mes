const clave = "alejandra.jardin.v1";
const etapas = ["Brote", "En crecimiento", "Capullo", "En flor"];
const inicial = () => [{tipo:"rosa",fase:3,hasta:0},null,null,null,null,null];
const modal = document.querySelector("#cuidados");
const detalle = document.querySelector("#detalle");
const bancal = document.querySelector("#bancal");
let macetas = inicial(), abierta = null, temporizador;

function cargar() {
  try {
    const datos = JSON.parse(localStorage.getItem(clave));
    if (Array.isArray(datos) && datos.length === 6 && datos.every(p => p === null ||
      (p && Object.hasOwn(flores,p.tipo) && Number.isInteger(p.fase) && p.fase >= 0 &&
       p.fase <= 3 && Number.isFinite(p.hasta)))) macetas = datos;
  } catch { document.querySelector("#storage-error").hidden = false; }
}
function guardar() {
  try { localStorage.setItem(clave,JSON.stringify(macetas)); }
  catch { document.querySelector("#storage-error").hidden = false; }
}
function avisar(mensaje) {
  const aviso = document.querySelector("#aviso");
  aviso.textContent = mensaje;
  clearTimeout(temporizador);
  temporizador = setTimeout(() => aviso.textContent = "",3500);
}
function boton(texto,accion,principal=false) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = principal ? "accion principal" : "accion";
  b.textContent = texto;
  b.onclick = accion;
  return b;
}
function lienzo() {
  const c=document.createElement("canvas"); c.setAttribute("aria-hidden","true"); return c;
}
function dibujar() {
  pintarRamo();
  bancal.querySelectorAll("canvas").forEach((c,i)=>pintarMaceta(c,macetas[i]));
  document.querySelectorAll("#catalogo canvas").forEach(c=>{
    const ctx=pincel(c,70,68);ctx.translate(0,-28);corola(ctx,c.dataset.tipo,false);
  });
  const c=detalle.querySelector("canvas");
  if(modal.open && c && macetas[abierta]) pintarMaceta(c,macetas[abierta]);
}
function mostrarBancal() {
  macetas.forEach((p,i)=>{
    const b=bancal.children[i];
    b.classList.toggle("vacia",!p);
    b.querySelector("strong").textContent = p ? flores[p.tipo].nombre : "+ Sembrar";
    b.querySelector(".fase").textContent = p ? etapas[p.fase] + (p.hasta ? " · Regada" : "") : "Maceta libre";
    b.setAttribute("aria-label", "Maceta "+(i+1)+", "+b.innerText.replace(/\n/g," "));
  });
  const n=macetas.filter(Boolean).length;
  document.querySelector("#recuento").textContent=n+" de 6 plantadas";
  dibujar();
}
function abrir(titulo,texto) {
  detalle.innerHTML='<h2 id="dialog-title"></h2><p class="hint"></p><div class="opciones"></div>';
  detalle.querySelector("h2").textContent=titulo;
  detalle.querySelector("p").textContent=texto;
  if(!modal.open) modal.showModal();
  return detalle.querySelector(".opciones");
}
function plantar(i,tipo) {
  if(macetas[i]) { verMaceta(i);return; }
  macetas[i]={tipo,fase:0,hasta:0};
  guardar();mostrarBancal();verMaceta(i);
}
function desdeCatalogo(tipo) {
  abierta=null;
  const haySitio=macetas.includes(null);
  const opciones=abrir(flores[tipo].nombre,haySitio ? "Elige dónde sembrarla." : "Tus macetas están llenas. Cuando una flor se abra, puedes recogerla para volver a sembrar.");
  macetas.forEach((p,i)=>{if(!p) opciones.append(boton("Sembrar en maceta "+(i+1),()=>plantar(i,tipo)))});
}
function verMaceta(i) {
  abierta=i;
  const p=macetas[i];
  if(!p){
    const opciones=abrir("¿Qué vas a sembrar?","Elige una semilla para la maceta "+(i+1)+".");
    Object.entries(flores).forEach(([tipo,f])=>opciones.append(boton(f.nombre+" · "+f.tono,()=>plantar(i,tipo))));
    return;
  }
  const opciones=abrir(flores[p.tipo].nombre,etapas[p.fase]+" · Maceta "+(i+1));
  const c=lienzo();c.className="modal-art";detalle.prepend(c);pintarMaceta(c,p);
  if(p.fase===3) {
    opciones.append(boton("Recoger flor",()=>{
      const confirmar=abrir("¿Recoger tu "+flores[p.tipo].nombre.toLowerCase()+"?","La maceta quedará libre para otra semilla.");
      confirmar.append(boton("Dejarla en el jardín",()=>verMaceta(i)),boton("Sí, recoger",()=>{
        macetas[i]=null;guardar();mostrarBancal();modal.close();avisar("Flor recogida. Ya puedes volver a sembrar.");
      },true));
    }));
  } else if(p.hasta){
    const espera=document.createElement("p");espera.className="hint";espera.id="espera";opciones.append(espera);esperar(p);
  } else {
    opciones.append(boton("Regar "+flores[p.tipo].nombre.toLowerCase(),()=>{
      p.hasta=Date.now()+15000;guardar();mostrarBancal();verMaceta(i);
    },true));
  }
}
function esperar(p){
  const el=document.querySelector("#espera");
  if(el && p?.hasta) el.textContent="Ya tiene agua. Crecerá en "+Math.max(1,Math.ceil((p.hasta-Date.now())/1000))+" s.";
}
function crecer() {
  let cambio=false, actualizarModal=false;
  macetas.forEach((p,i)=>{
    if(p?.hasta && Date.now()>=p.hasta){
      p.fase=Math.min(3,p.fase+1);p.hasta=0;cambio=true;
      if(abierta===i && modal.open) actualizarModal=true;
    }
  });
  if(cambio){guardar();mostrarBancal();if(actualizarModal) verMaceta(abierta);}
  if(modal.open) esperar(macetas[abierta]);
}
cargar();
macetas.forEach((_,i)=>{
  const b=document.createElement("button");b.className="maceta";b.onclick=()=>verMaceta(i);
  const fase=document.createElement("span");fase.className="fase";
  b.append(lienzo(),document.createElement("strong"),fase);bancal.append(b);
});
Object.entries(flores).forEach(([tipo,f])=>{
  const b=document.createElement("button"),c=lienzo();c.dataset.tipo=tipo;
  const titulo=document.createElement("strong"), tono=document.createElement("small");
  titulo.textContent=f.nombre;tono.textContent=f.tono;
  b.append(c,titulo,tono);b.onclick=()=>desdeCatalogo(tipo);document.querySelector("#catalogo").append(b);
});
modal.addEventListener("close",()=>{abierta=null;});
window.addEventListener("storage",e=>{if(e.key===clave){cargar();modal.close();crecer();mostrarBancal();}});
window.addEventListener("resize",dibujar);
document.addEventListener("visibilitychange",()=>{if(!document.hidden) crecer();});
crecer();mostrarBancal();setInterval(crecer,1000);
