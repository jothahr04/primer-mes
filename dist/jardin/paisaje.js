const orilla=x=>.59+.045*Math.sin(x*7-.8)+.045*Math.sin(x*3);
function lienzo(w,h,dpr){
  const img=document.createElement("canvas");img.width=Math.ceil(w*dpr);img.height=Math.ceil(h*dpr);
  const c=img.getContext("2d");c.scale(dpr,dpr);return [img,c];
}
function poligono(c,puntos,color){
  c.beginPath();puntos.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();
}
function pino(c,x,y,s,color,rnd){
  c.fillStyle=color;c.fillRect(x-s*.019,y-s,s*.038,s);
  for(let j=0;j<6;j++){
    const nivel=j/6,base=y-s*(.62-nivel*.75),ancho=s*(.07+nivel*.21);
    poligono(c,[[x,base-s*(.32+nivel*.11)],[x+ancho,base],[x+ancho*.41,base-2*rnd()],[x,base+2],[x-ancho,base+2*rnd()]],color);
  }
}
function crearPaisaje(w,h,d){
  const rnd=azar(319),[sky,c]=lienzo(w,h,d),[field,f]=lienzo(w,h,d);
  c.fillStyle=grad(c,0,0,0,h*.52,"#96bfc5","#f1c5b2","#ffddb0");c.fillRect(0,0,w,h);
  const sx=w*.71,sy=h*.16,radio=h*.064;
  const halo=c.createRadialGradient(sx,sy,radio*.5,sx,sy,radio*3.4);
  halo.addColorStop(0,"#fff1beba");halo.addColorStop(1,"#ffdaa000");c.fillStyle=halo;c.fillRect(0,0,w,h*.52);
  oval(c,sx,sy,radio,radio,"#fff1c6");
  const sierras=[];
  for(let k=0;k<3;k++){
    const [img,m]=lienzo(w+40,h*.48,d),crestas=[];
    const tonos=[["#ba9ead","#d3b3b2","#e8c3ba"],["#8c899c","#aba1a8","#c0a6ac"],["#637e88","#859497","#98a19a"]][k];
    const paso=w/(k+6);let x=-paso;
    while(x<w+2*paso){
      const y=h*(.29+k*.041-rnd()*(.19-k*.042));crestas.push([x,y]);x+=paso*(.55+rnd()*.75);
    }
    const borde=[];
    for(let j=1;j<crestas.length;j++){
      const [a,b]=crestas[j-1],[e,g]=crestas[j];
      for(let z=0;z<10;z++){const u=z/10;borde.push([a+(e-a)*u,b+(g-b)*u+(rnd()-.5)*h*.016]);}
    }
    poligono(m,[...borde,[w+50,h*.49],[-40,h*.49]],grad(m,0,0,0,h*.48,tonos[2],tonos[0],tonos[1]));
    for(let j=1;j<crestas.length-1;j++){
      const [x,y]=crestas[j],[nx,ny]=crestas[j+1];
      if(y<crestas[j-1][1]&&y<ny){
        poligono(m,[[x,y],[nx,ny],[nx+paso*.15,h*.46],[x+paso*.25,y+h*.11],[x+paso*.06,y+h*.06]],tonos[0]);
        if(k!==2)poligono(m,[[x,y],[x+(nx-x)*.36,y+(ny-y)*.36],[x+paso*.15,y+h*.034],[x+paso*.1,y+h*.056],[x+paso*.04,y+h*.019],[x-paso*.12,y+h*.036]],"#f2d6c7");
      }
    }
    sierras.push(img);
  }
  const [ribera,b]=lienzo(w,h,d);
  for(let i=0;i<w*.55;i++){let x=rnd()*w;let y=h*(.423+.014*Math.sin(x/w*9));pino(b,x,y,h*(.015+rnd()*.044),"#557c7a",rnd);}
  f.beginPath();f.moveTo(-1,h);for(let x=-1;x<=w+2;x+=2)f.lineTo(x,h*orilla(x/w));f.lineTo(w+2,h);f.closePath();
  f.fillStyle=grad(f,0,h*.54,0,h,"#99ac82","#a8b98a","#829c72","#557c65");f.fill();
  f.save();f.clip();
  for(let i=0;i<w*h/48;i++){
    let x=rnd()*w,y=h*(.53+rnd()*.48),a=1+rnd()*4;
    f.strokeStyle=i%4?"#f9e9ad40":"#3e725759";f.lineWidth=.65+rnd()*.7;
    f.beginPath();f.moveTo(x,y);f.quadraticCurveTo(x+a,y-a,x+a*.8,y-a*1.8);f.stroke();
    if(i%9===0)oval(f,x+a,y-a*1.8,1.4,.8,i%2?"#ffe1ae":"#e8b7ac");
  }
  f.restore();
  const puntas=[];for(let i=0;i<w/2.5;i++){const x=rnd()*w,y=h*orilla(x/w);puntas.push([x,y-rnd()*4]);}
  for(const [x,y] of puntas){trazo(f,`M${x} ${y+5} q0 -6 3 -10`,"#779b7c",.8);}
  const nubes=Array.from({length:7},(_,i)=>({x:i/7,y:.045+rnd()*.12,s:.5+rnd()*.8}));
  const reflejos=Array.from({length:80},()=>[rnd(),.43+rnd()*.21,2+rnd()*9,rnd()*6]);
  return (ctx,t,vista)=>{
    ctx.drawImage(sky,0,0,w,h);
    for(const nube of nubes){
      const x=((nube.x*(w+140)+t*.004*nube.s)%(w+140))-65,y=nube.y*h,s=nube.s*Math.min(1,w/550);
      ctx.save();ctx.translate(x,y);ctx.scale(s,s);
      for(const [dx,dy,rx,ry] of [[-18,4,24,4],[2,0,23,8],[18,1,16,6],[28,4,24,3]])oval(ctx,dx,dy,rx,ry,"#fff3daaa");ctx.restore();
    }
    sierras.forEach((img,k)=>ctx.drawImage(img,-20+vista*(k+1)*2+Math.sin(t/10500+k)*(k+1),0,w+40,h*.48));
    ctx.fillStyle=grad(ctx,0,h*.42,0,h*.67,"#aac4bd","#82aeac","#609994");ctx.fillRect(0,h*.421,w,h*.27);
    ctx.drawImage(ribera,0,0,w,h);
    ctx.save();ctx.beginPath();ctx.rect(0,h*.435,w,h*.11);ctx.clip();
    ctx.globalAlpha=.19;ctx.translate(0,h*.435*1.48);ctx.scale(1,-.48);
    ctx.drawImage(ribera,0,0,w,h);ctx.restore();
    for(const [x,y,len,phase] of reflejos){
      const brillo=Math.sin(t/950+phase);
      oval(ctx,x*w+brillo*3,y*h,len*(.75+.2*brillo),.6,Math.abs(x-.71)<.13?"#ffe2aeab":"#e4ede070");
    }
    for(const [u,v,s] of [[.16,.54,1],[.18,.535,.65],[.84,.49,.65],[.81,.50,.8]]){
      const x=u*w+Math.sin(t/2900+u*7),y=v*h+Math.sin(t/1800+v)*.45;
      oval(ctx,x,y+1,7*s,2.2*s,"#63938b");
      oval(ctx,x,y,7*s,2*s,"#95b69b",-.07);
      if(s===1||s===.8){
        for(let i=-2;i<=2;i++)oval(ctx,x+i*s,y-2.2*s,1.3*s,3*s,i%2?"#e9a7ac":"#fae1cf",i*.44);
        oval(ctx,x,y-1.6*s,1.6*s,.8*s,"#f9d387");
      }
    }
    ctx.drawImage(field,0,0,w,h);
    for(let i=0;i<3;i++){
      const x=((w*.32+i*18+t*.007)%(w+32))-16,y=h*.19+i*4+Math.sin(t/1200+i)*2;
      const ala=2+Math.sin(t/230+i)*2;
      ctx.beginPath();ctx.moveTo(x-5,y-ala);ctx.quadraticCurveTo(x-2,y-ala,x,y);ctx.quadraticCurveTo(x+2,y-ala,x+5,y-ala);
      ctx.strokeStyle="#647b7bb3";ctx.lineWidth=1.15;ctx.stroke();
    }
  };
}

