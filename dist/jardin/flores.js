// El paisaje se dibuja a baja resolución, como un pequeño jardín de píxeles.
const especies = {
  rosa: ["Rosa", "#a5415b", "#ee8393", "#ffd7bc"],
  girasol: ["Girasol", "#bf771e", "#ffca4e", "#ffea84"],
  tulipan: ["Tulipán", "#bf5548", "#ff9177", "#ffd8a7"],
  cosmos: ["Cosmos", "#8e4c89", "#dc97c9", "#f9cdeb"]
};
function lapiz(ctx){
  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));}
  function oval(x,y,rx,ry,color){
    for(let j=-Math.floor(ry);j<=ry;j++){
      const r=Math.round(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));
      rect(x-r,y+j,2*r+1,1,color);
    }
  }
  return {rect,oval};
}
function azar(semilla){
  return ()=>{semilla=(1664525*semilla+1013904223)>>>0;return semilla/4294967296;};
}
function pintarFlor(ctx,x,y,tipo,fase,s=1){
  ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(s,s);
  const {rect:r,oval:o}=lapiz(ctx), [,oscuro,medio,luz]=especies[tipo];
  const altura=[5,12,22,30][fase];
  r(-1,-altura,2,altura,"#366347");o(-3,-4,3,2,"#54864e");o(3,-6,3,2,"#759650");
  if(fase>0){o(-4,-altura*.55,4,2,"#477a51");r(-7,-altura*.55-2,4,1,"#a9bf6a");}
  ctx.translate(0,-altura);
  if(fase===2){o(0,-2,3,5,medio);r(0,-6,1,3,luz);}
  if(fase===3){
    if(tipo==="rosa"){o(0,0,8,6,oscuro);o(-3,-3,5,4,medio);o(3,-3,5,3,medio);r(-4,-5,4,2,luz);r(-1,-2,4,2,oscuro);r(2,0,4,2,medio);r(-3,2,4,1,luz);}
    else if(tipo==="tulipan"){o(0,0,6,6,oscuro);r(-6,-7,3,8,medio);r(-1,-8,3,10,medio);r(3,-6,3,7,luz);o(0,1,4,3,medio);}
    else{
      const sol=tipo==="girasol", n=sol?13:7;
      for(let i=0;i<n;i++){let a=i*2*Math.PI/n,x=Math.cos(a)*6,y=Math.sin(a)*6;o(x,y,3,3,medio);r(x-1,y-2,2,2,luz);}
      o(0,0,sol?5:3,sol?4:2,sol?"#79512d":"#e8af50");r(-2,-1,2,1,sol?"#bb8550":"#fff4ab");
    }
  }
  ctx.restore();
}
function paisaje(ctx,w,h){
  const {rect:r,oval:o}=lapiz(ctx),rnd=azar(28);
  const horizonte=Math.floor(h*.4);
  const cielo=ctx.createLinearGradient(0,0,0,horizonte);cielo.addColorStop(0,"#a4d6d8");cielo.addColorStop(1,"#ffe9bd");r(0,0,w,h,cielo);
  o(w*.79,h*.09,15,15,"#fff3ba");
  for(let i=0;i<6;i++){
    let x=(i+.25)*w/6,y=6+rnd()*h*.11;
    o(x,y,14,3,"#fff0d2");o(x+7,y-3,8,4,"#fff7df");o(x+17,y,9,2,"#fff2d8");
  }
  for(let x=0;x<w;x+=2){
    let y=h*(.26+.04*Math.sin(x*.027)+.033*Math.sin(x*.056));r(x,y,2,h-y,"#a5bdaa");
    y=h*(.32+.045*Math.sin(x*.038+1));r(x,y,2,h-y,"#83a584");
  }
  r(0,horizonte,w,h-horizonte,"#add080");
  function arbol(x,y,s){
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);
    r(-3,-22,6,24,"#7f6547");r(0,-17,2,18,"#b68a5b");
    o(-3,-26,15,12,"#51765d");o(6,-27,13,12,"#66885a");o(-5,-34,13,10,"#7d9e61");o(3,-35,10,8,"#96af71");
    for(let i=0;i<9;i++)r(-12+rnd()*21,-40+rnd()*12,3,1,"#b4c780");ctx.restore();
  }
  for(let i=0;i<7;i++)arbol(i*w/6+6,horizonte+3,(i%3===0?.95:.63));
  const fy=h*.42;
  for(let k=0;k<2;k++){r(0,fy+k*5,w,2,"#b99874");r(0,fy+k*5,w,1,"#edcfa4");}
  for(let x=4;x<w;x+=17){r(x,fy-2,3,12,"#b79370");r(x,fy-3,2,12,"#f6dcb2");}
  for(let i=0;i<w*h/42;i++){
    let x=rnd()*w,y=h*.46+rnd()*h*.54;r(x,y,1+rnd()*2,1,i%3?"#bad888":"#95bd72");
    if(i%13===0){r(x+1,y-1,1,2,"#759e66");r(x,y-2,2,1,i%2?"#fff2bb":"#dfa1a2");}
  }
  // Un sendero bordea el cantero y llega a la cerca.
  for(let y=Math.floor(h*.46);y<h;y++){
    const t=(y-h*.46)/(h*.54),x=w*(.88+.12*t+.035*Math.sin(t*5));
    r(x,y,w*.07+7*t,1,"#dec294");if(y%3===0)r(x+3+rnd()*w*.04,y,3,1,"#eed5a9");
  }
  for(let i=0;i<20;i++){
    const x=i%2?rnd()*w*.075:w*.94+rnd()*w*.06,y=h*.58+rnd()*h*.42;
    pintarFlor(ctx,x,y,Object.keys(especies)[i%4],3,.38+rnd()*.18);
  }
}

