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

