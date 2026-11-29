const especies = {
  rosa: ["Rosa", "#962f56", "#df7290", "#ffcebf"],
  girasol: ["Girasol", "#b55d25", "#f2a735", "#ffe78f"],
  tulipan: ["Tulipán", "#ab4150", "#ed7c70", "#ffd3a3"],
  cosmos: ["Cosmos", "#85407c", "#d686c0", "#ffe0de"]
};
function azar(n){return ()=>{n=(1664525*n+1013904223)>>>0;return n/4294967296;};}
function oval(c,x,y,a,b,color,angle=0){
  c.beginPath();c.ellipse(x,y,a,b,angle,0,Math.PI*2);c.fillStyle=color;c.fill();
}
function grad(c,x,y,x2,y2,...colors){
  const g=c.createLinearGradient(x,y,x2,y2);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function trazo(c,path,color,width){
  c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(path));
}
function hoja(c,x,y,angle,largo,ancho,colors){
  c.save();c.translate(x,y);c.rotate(angle);
  c.fillStyle=grad(c,-ancho,-largo,ancho,0,...colors);
  c.beginPath();c.moveTo(0,0);
  c.bezierCurveTo(-ancho*.8,-largo*.22,-ancho,-largo*.96,-ancho*.28,-largo);
  c.quadraticCurveTo(1,-largo*1.05,ancho*.45,-largo*.96);
  c.bezierCurveTo(ancho,-largo*.83,ancho,-largo*.32,0,0);c.fill();
  c.beginPath();c.moveTo(0,-2);c.quadraticCurveTo(-ancho*.18,-largo*.57,0,-largo*.9);
  c.lineWidth=.6;c.strokeStyle=colors[1];c.stroke();c.restore();
}
const dibujos=new Map();
function flor(tipo,fase){
  const key=tipo+fase;if(dibujos.has(key))return dibujos.get(key);
  const img=document.createElement("canvas");img.width=132;img.height=228;
  const c=img.getContext("2d");c.scale(2,2);c.translate(32,110);
  const alt=[9,29,51,70][fase],incl=tipo==="cosmos"?7:-3;
  trazo(c,`M0 0 Q-5 ${-alt*.47} ${incl} ${-alt}`,"#3d674e",fase===0?1.3:2.1);
  for(let i=0;i<(fase===0?2:4);i++){
    const lado=i%2?1:-1;
    hoja(c,-1,-alt*(.12+i*.15),lado*(.91+i*.08),fase===0?8:17+i*1.5,tipo==="tulipan"?4:5.5,["#336652","#639360","#a4b67e"]);
  }
  c.translate(incl,-alt);
  const [,dark,mid,light]=especies[tipo],pal=[light,mid,dark];
  if(fase===2){hoja(c,0,0,-.22,13,5,pal);hoja(c,0,1,.28,11,5,pal);}
  if(fase===3){
    if(tipo==="rosa"){
      for(let j=0;j<4;j++){
        const n=8-j,r=18-j*4;
        for(let i=0;i<n;i++){const a=i*6.283/n+j*.67;
          c.save();c.rotate(a);oval(c,0,-r*.64,r*.68,r*.43,grad(c,0,-r*1.1,0,-r*.18,light,mid,dark),.2);c.restore();}
      }
    }else if(tipo==="tulipan"){
      for(const a of [-.52,.49,-.22,.21,.04]) hoja(c,0,2,a,21+(a===.04?1:0),8.8,pal);
    }else{
      const sol=tipo==="girasol",n=sol?21:9;
      for(let i=0;i<n;i++)hoja(c,0,0,i*6.283/n,sol?21+(i%2)*2:19,sol?3.8:7.4,pal);
      oval(c,0,0,sol?8:4,sol?7:3.8,sol?"#76452e":"#de9d40");
      for(let i=0;i<60;i++){let r=Math.sqrt(i/60)*(sol?7:3),a=i*2.4;oval(c,Math.cos(a)*r,Math.sin(a)*r*.85,.62,.6,sol?"#cb9c50":"#ffe397");}
    }
  }
  dibujos.set(key,img);return img;
}
function pintarFlor(c,x,y,tipo,fase,s,angulo){
  c.save();c.translate(x,y);c.rotate(angulo);c.scale(s,s);
  c.drawImage(flor(tipo,fase),-32,-110,66,114);c.restore();
}

function curvaHoja(c,lado,y,aparicion,escala,tono){
  if(aparicion<=0)return;
  c.save();c.translate(0,y);c.scale(aparicion,aparicion);
  c.rotate(lado*.83);hoja(c,0,0,0,19,6,tono);c.restore();
}

const plantasFlorecidas=new Map();
function pintarPlanta(c,x,y,tipo,progreso,s,angulo,tiempo=0,usarCache=true){
  const [,oscuro,medio,luz]=especies[tipo],p=Math.max(.025,Math.min(1,progreso));
  if(p>.999&&usarCache){
    let img=plantasFlorecidas.get(tipo);
    if(!img){
      img=document.createElement("canvas");img.width=256;img.height=360;
      const dibujo=img.getContext("2d");dibujo.scale(2,2);
      pintarPlanta(dibujo,64,170,tipo,1,1,0,0,false);plantasFlorecidas.set(tipo,img);
    }
    c.save();c.translate(x,y);c.rotate(angulo);c.scale(s,s);c.drawImage(img,-64,-170,128,180);c.restore();return;
  }
  const altura=72*(.08+.92*p),suave=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n);};
  c.save();c.translate(x,y);c.rotate(angulo);c.scale(s,s);
  const talloAlpha=suave((p-.015)/.12);c.globalAlpha=talloAlpha;
  c.fillStyle="#466e4c45";c.beginPath();c.ellipse(0,2,8+7*p,2.4,0,0,Math.PI*2);c.fill();
  const curva=Math.sin(tiempo/1450+x*3.7)*2.5;
  c.strokeStyle=grad(c,-2,0,2,-altura,"#355d47","#6d9458","#3b654b");c.lineWidth=2.7;
  c.lineCap="round";c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-2,-altura*.3,curva*.45,-altura*.67,curva,-altura);c.stroke();
  const verdes=["#315f48","#619665","#b2bf77"];
  for(const [lado,pos,inicio,escalaHoja] of [[-1,.31,.16,1],[1,.54,.31,.9],[-1,.76,.49,.78]]){
    c.save();c.translate(curva*(pos*.6),-altura*pos);
    curvaHoja(c,lado,0,suave((p-inicio)/.2),escalaHoja,verdes);c.restore();
  }
  // Las dos hojitas redondas son el primer brote, antes de que salga el tallo largo.
  const cotiledon=1-suave((p-.12)/.07);
  if(cotiledon>.01){
    c.save();c.translate(curva,-altura*.67);c.globalAlpha*=cotiledon;
    hoja(c,-.8,0,-.83,8,4.2,["#47764e","#85a968","#bac782"]);
    hoja(c,.8,0,.83,8,4.2,["#47764e","#85a968","#bac782"]);c.restore();
  }
  const abre=suave((p-.63)/.37),brote=1-suave((p-.77)/.19);
  const bob=Math.sin(tiempo/820+x*4)*1.15*abre;
  c.save();c.translate(curva,-altura+bob);
  if(brote>.01){
    c.save();c.globalAlpha*=brote;c.scale(.68+abre*.34,.76+abre*.24);
    if(tipo==="tulipan"){
      hoja(c,-.28,2,-.38,14,5.2,[luz,medio,oscuro]);hoja(c,.28,2,.38,14,5.2,[luz,medio,oscuro]);
      oval(c,0,-5,5.4,10,medio,.03);
    }else{
      oval(c,0,-4.5,7,9,grad(c,0,-13,0,3,luz,medio,oscuro));
      hoja(c,-.22,1,-.61,11,4.7,[luz,medio,oscuro]);hoja(c,.22,1,.61,11,4.7,[luz,medio,oscuro]);
    }
    c.restore();
  }
  if(abre>.004){
    const esRosa=tipo==="rosa",esTulipan=tipo==="tulipan",sol=tipo==="girasol",cosmos=tipo==="cosmos";
    const capas=esRosa?3:1;
    for(let capa=capas-1;capa>=0;capa--){
      const cantidad=esTulipan?5:sol?24:cosmos?12:(esRosa?13-capa*3:10);
      const largo=(sol?16.5:cosmos?19.5:esRosa?17-capa*3:17)*(esRosa?1-capa*.17:1);
      const ancho=(sol?2.7:cosmos?4.4:esTulipan?5.9:esRosa?5.8:5.2)*(esRosa?1-capa*.14:1);
      for(let i=0;i<cantidad;i++){
        const a=esTulipan?(-Math.PI/2+(i/(cantidad-1)-.5)*2.45*abre):(-Math.PI/2+i*2*Math.PI/cantidad*abre+capa*.27);
        c.save();c.rotate(a);
        const longitud=largo*(.43+.57*abre)*(esRosa&&capa===0?.72:1),anchura=ancho*(.58+.42*abre);
        c.fillStyle=grad(c,-anchura,0,anchura,-longitud,luz,medio,oscuro);
        c.beginPath();c.moveTo(0,1);
        c.bezierCurveTo(-anchura*.82,-longitud*.18,-anchura*.9,-longitud*.76,0,-longitud);
        c.bezierCurveTo(anchura*.9,-longitud*.76,anchura*.82,-longitud*.18,0,1);c.fill();
        c.beginPath();c.moveTo(0,-2);c.quadraticCurveTo(-.45,-longitud*.45,0,-longitud*.83);
        c.strokeStyle="#fff5d688";c.lineWidth=.55;c.stroke();
        c.restore();
      }
    }
    if(!esTulipan){
      const centro=sol?7.3:esRosa?4.1:3.6;
      const centroGrad=grad(c,0,-centro,0,centro,sol?"#9b6737":esRosa?"#7d3947":"#f0c96b",sol?"#66452f":esRosa?"#aa5960":"#b77835");
      oval(c,0,0,centro,centro*.82,centroGrad);
      const puntos=sol?82:esRosa?8:12;
      for(let i=0;i<puntos;i++){
        const a=i*2.4,r=Math.sqrt(i/puntos)*centro*.77;
        oval(c,Math.cos(a)*r,Math.sin(a)*r*.76,sol?.58:.52,sol?.52:.46,sol?(i%3?"#d4a04d":"#60442f"):"#e9bb63");
      }
    }
  }
  c.restore();c.restore();
}

function typeScale(tipo,fila){return tipo==="rosa"?1-fila*.23:tipo==="tulipan"?.89:.85;}

