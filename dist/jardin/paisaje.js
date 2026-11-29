const orilla=x=>.59+.035*Math.sin(x*6-.8)+.025*Math.sin(x*3+.5);
function lienzo(w,h,dpr){
  const img=document.createElement("canvas");img.width=Math.ceil(w*dpr);img.height=Math.ceil(h*dpr);
  const c=img.getContext("2d");c.scale(dpr,dpr);return [img,c];
}
function poligono(c,puntos,color){
  c.beginPath();puntos.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();
}
function pino(c,x,y,s,color,rnd){
  const top=y-s,ancho=s*(.22+rnd()*.1);
  c.fillStyle="#735c48";c.fillRect(x-s*.035,y-s*.12,s*.07,s*.14);
  c.fillStyle="rgba(44,73,62,.15)";c.beginPath();c.ellipse(x,y-s*.015,ancho*.68,s*.035,0,0,Math.PI*2);c.fill();
  for(let j=0;j<6;j++){
    const u=j/6,base=top+s*(.2+u*.72),w=ancho*(.33+u*.82),alto=s*(.19+u*.045),saliente=s*(.045+rnd()*.025);
    c.beginPath();c.moveTo(x,base-alto);
    c.bezierCurveTo(x-w*.22,base-alto*.65,x-w*.6,base-alto*.35,x-w,base+saliente*.45);
    c.bezierCurveTo(x-w*.77,base+saliente,x-w*.33,base+saliente*.75,x,base+saliente*.8);
    c.bezierCurveTo(x+w*.33,base+saliente*.75,x+w*.77,base+saliente,x+w,base+saliente*.45);
    c.bezierCurveTo(x+w*.6,base-alto*.35,x+w*.22,base-alto*.65,x,base-alto);c.closePath();
    c.fillStyle=j%2===0?color:"#58836f";c.fill();
    c.strokeStyle="rgba(210,220,174,.18)";c.lineWidth=Math.max(.6,s*.012);
    c.beginPath();c.moveTo(x-w*.66,base+saliente*.42);c.quadraticCurveTo(x-w*.2,base+saliente*.72,x,base+saliente*.66);c.stroke();
  }
}
function dibujarPez(c,x,y,s,direccion,t,fase,colores,reduce){
  const nado=reduce?0:Math.sin(t/190+fase)*.24,aleta=reduce?0:Math.sin(t/115+fase)*.48;
  c.save();c.translate(x,y);c.scale(direccion*s,s);c.globalAlpha=.9;
  c.fillStyle="#527d7966";c.beginPath();c.ellipse(0,6,13,2.3,0,0,Math.PI*2);c.fill();
  c.save();c.translate(-10,0);c.rotate(aleta);
  c.fillStyle=colores[0];c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-7,-7,-13,-7);c.quadraticCurveTo(-10,-1,-16,0);c.quadraticCurveTo(-10,1,-13,7);c.quadraticCurveTo(-6,6,0,0);c.fill();c.restore();
  c.save();c.translate(nado,0);c.rotate(-.04);
  const cuerpo=c.createLinearGradient(0,-7,0,7);cuerpo.addColorStop(0,colores[2]);cuerpo.addColorStop(.48,colores[1]);cuerpo.addColorStop(1,colores[0]);
  c.fillStyle=cuerpo;c.beginPath();c.moveTo(-13,0);c.bezierCurveTo(-10,-5.8,-3,-7,4,-5.4);c.quadraticCurveTo(10,-4,14,0);c.quadraticCurveTo(10,4,4,5.4);c.bezierCurveTo(-4,7,-10,5.8,-13,0);c.fill();
  c.fillStyle=colores[2];c.beginPath();c.moveTo(-3,-5.5);c.quadraticCurveTo(0,-10,5,-6);c.quadraticCurveTo(1,-5,0,-3);c.fill();
  c.save();c.translate(1,1);c.rotate(aleta*.7);c.fillStyle=colores[0];c.beginPath();c.moveTo(-1,0);c.quadraticCurveTo(4,1,6,5);c.quadraticCurveTo(1,5,-2,2);c.fill();c.restore();
  for(let i=0;i<4;i++)oval(c,-6+i*3.1,0,1,.8,i%2?"#fff4d28c":"#754f3f55");
  oval(c,9,-1.4,1.25,1.25,"#34473d");oval(c,9.25,-1.8,.4,.4,"#fff8dd");
  c.restore();c.restore();
}
function crearPaisaje(w,h,d){
  const rnd=azar(319),[sky,c]=lienzo(w,h,d),[field,f]=lienzo(w,h,d);
  c.fillStyle=grad(c,0,0,0,h*.57,"#9dcbd0","#b9d4cb","#f6d3b7","#ffe1b5");c.fillRect(0,0,w,h);
  const sierras=[];
  for(let k=0;k<3;k++){
    const [img,m]=lienzo(w+40,h*.49,d),crestas=[];
    const tonos=[["#c59eaa","#dcb6ad","#edc9b4"],["#929ca1","#b1b1a6","#c6afa3"],["#71898a","#8fa19a","#a8aca0"]][k];
    const paso=w/(k+6);let x=-paso;
    while(x<w+2*paso){const y=h*(.28+k*.043-rnd()*(.16-k*.03));crestas.push([x,y]);x+=paso*(.68+rnd()*.56);}
    const borde=[];
    for(let j=1;j<crestas.length;j++){
      const [a,b]=crestas[j-1],[e,g]=crestas[j];
      for(let z=0;z<12;z++){const u=z/12;borde.push([a+(e-a)*u,b+(g-b)*u+(rnd()-.5)*h*.009]);}
    }
    poligono(m,[...borde,[w+50,h*.5],[-40,h*.5]],grad(m,0,0,0,h*.49,tonos[2],tonos[0],tonos[1]));
    for(let j=1;j<crestas.length-1;j++){
      const [px,py]=crestas[j],[nx,ny]=crestas[j+1];
      if(py<crestas[j-1][1]&&py<ny){
        poligono(m,[[px,py],[nx,ny],[nx+paso*.2,h*.48],[px+paso*.27,py+h*.1],[px+paso*.06,py+h*.055]],tonos[0]);
        if(k!==2)poligono(m,[[px,py],[px+(nx-px)*.34,py+(ny-py)*.34],[px+paso*.11,py+h*.025],[px+paso*.1,py+h*.05],[px+paso*.035,py+h*.022],[px-paso*.1,py+h*.038]],"#f4ded0");
      }
    }
    sierras.push(img);
  }
  const [ribera,b]=lienzo(w,h,d);
  // Árboles espaciados y con ramas visibles para que la orilla se lea como bosque.
  const arboles=[];let tx=-16;
  while(tx<w+24){
    const x=tx+(rnd()-.5)*w*.025,y=h*(.435+.009*Math.sin(tx/w*8));
    arboles.push({x,y,s:h*(.065+rnd()*.075),tono:["#456f69","#527b6d","#5f826f"][Math.floor(rnd()*3)]});
    tx+=w*(.027+rnd()*.027);
  }
  // Una franja de tierra deja claro que el bosque está en la orilla, no dentro del lago.
  b.beginPath();b.moveTo(-2,h*.414);
  for(let x=-2;x<=w+2;x+=4)b.lineTo(x,h*(.459+.003*Math.sin(x/w*7)+.002*Math.sin(x/w*15)));
  b.lineTo(w+2,h*.414);b.closePath();
  b.fillStyle=grad(b,0,h*.414,0,h*.463,"#9cab7c","#8da176","#6d896f");b.fill();
  for(let i=0;i<w*.08;i++){
    const x=rnd()*w,y=h*(.444+rnd()*.014);
    trazo(b,`M${x} ${y+2} q${(rnd()-.5)*2} -${2+rnd()*3} ${rnd()*3} -${2+rnd()*4}`,i%3?"#667f62aa":"#c6bc83a0",.7+rnd()*.7);
  }
  for(const a of arboles)pino(b,a.x,a.y,a.s,a.tono,rnd);

  f.beginPath();f.moveTo(-1,h);for(let x=-1;x<=w+2;x+=2)f.lineTo(x,h*orilla(x/w));f.lineTo(w+2,h);f.closePath();
  f.fillStyle=grad(f,0,h*.54,0,h,"#aebd8c","#b9c58f","#91ab79","#668866");f.fill();
  f.save();f.clip();
  // Manchas suaves de color y pequeños macizos para dar profundidad al prado.
  for(let i=0;i<80;i++){
    const x=rnd()*w,y=h*(.62+rnd()*.4),rx=8+rnd()*30,ry=3+rnd()*9;
    const g=f.createRadialGradient(x,y,1,x,y,rx);g.addColorStop(0,i%3?"#66896320":"#e4d99b2a");g.addColorStop(1,"#718b6500");
    f.fillStyle=g;f.beginPath();f.ellipse(x,y,rx,ry,rnd()-.5,0,Math.PI*2);f.fill();
  }
  // Hoja ancha y curva, agrupada en matas en vez de rayitas uniformes.
  const hierbas=[];
  for(let i=0;i<w*1.25;i++){
    const x=rnd()*w,y=h*(.59+rnd()*.43),prof=(y/h-.57)/.43;
    hierbas.push({x,y,l:(2+rnd()*7+prof*7)*Math.min(1,w/620),a:(rnd()-.5)*.95,an:.45+rnd()*1.15,
      col:["#547a5d","#66885f","#779669","#9bae74","#c3bc7b"][Math.floor(rnd()*5)],fase:rnd()*6.28});
  }
  for(let i=0;i<w*.13;i++){
    const x=rnd()*w,y=h*(.61+rnd()*.38),alto=5+rnd()*10;
    for(let j=0;j<5;j++)hierbas.push({x:x+(rnd()-.5)*8,y:y+(rnd()-.5)*5,l:alto*(.55+rnd()*.5),a:(rnd()-.5)*1.1,an:1+rnd(),col:j%2?"#52775b":"#719064",fase:rnd()*6.28});
  }
  f.restore();
  const nubes=Array.from({length:7},(_,i)=>({x:i/7,y:.055+rnd()*.13,s:.62+rnd()*.72}));
  const reflejos=Array.from({length:54},()=>[rnd(),.465+rnd()*.13,5+rnd()*17,rnd()*6.28]);
  const ondasLago=Array.from({length:15},(_,i)=>({y:.466+i*.011,x:rnd(),ancho:.055+rnd()*.14,vel:.8+rnd()*.8,fase:rnd()*6.28}));
  const nenufares=Array.from({length:8},(_,i)=>({x:.08+rnd()*.84,y:.485+rnd()*.065,s:.56+rnd()*.68,fase:rnd()*6.28,flor:i===1||i===4||i===6}));
  const peces=Array.from({length:5},(_,i)=>({inicio:rnd(),y:.482+rnd()*.085,s:.7+rnd()*.5,direccion:i%2?1:-1,vel:.025+rnd()*.016,fase:rnd()*6.28,
    colores:[["#ca7650","#efb879","#fff0d0"],["#698e83","#aac3a5","#f0ecc7"],["#cf7770","#f2c49b","#fff0da"]][i%3]}));
  const rayos=Array.from({length:10},(_,i)=>i*Math.PI/5);
  return (ctx,t,vista,reduce=false)=>{
    ctx.drawImage(sky,0,0,w,h);
    // Halo, aro de luz y rayos que respiran lentamente alrededor del sol.
    const sx=w*(.71+(reduce?0:Math.sin(t/4200)*.032)),sy=h*(.16+(reduce?0:Math.sin(t/2900)*.016)),radio=h*.064,respira=reduce?0:Math.sin(t/1450)*.16;
    const halo=ctx.createRadialGradient(sx,sy,radio*.42,sx,sy,radio*(4+respira));
    halo.addColorStop(0,"#fff8d9d8");halo.addColorStop(.45,"#fff0c76b");halo.addColorStop(1,"#ffe1a500");
    ctx.fillStyle=halo;ctx.fillRect(sx-radio*4,sy-radio*4,radio*8,radio*8);
    ctx.save();ctx.translate(sx,sy);
    if(!reduce)ctx.rotate(t/4500);
    ctx.strokeStyle="#ffdda1a8";ctx.lineWidth=Math.max(1,h*.004);
    for(let i=0;i<rayos.length;i++){
      const a=rayos[i],fuerza=reduce ? .46 : .36+.64*(.5+.5*Math.sin(t/720+i*1.7));
      ctx.save();ctx.rotate(a);ctx.beginPath();ctx.moveTo(0,-radio*1.16);ctx.quadraticCurveTo(radio*.08,-radio*(1.42+fuerza*.12),0,-radio*(1.7+fuerza*.55));ctx.stroke();ctx.restore();
    }
    const sol=ctx.createRadialGradient(-radio*.26,-radio*.28,radio*.1,0,0,radio*1.12);
    sol.addColorStop(0,"#fff8d8");sol.addColorStop(1,"#ffe6a9");oval(ctx,0,0,radio*(1+respira),radio*(1+respira),sol);ctx.restore();
    for(const nube of nubes){
      const movimiento=reduce?0:t*.008*nube.s;
      const x=((nube.x*(w+130)+movimiento)%(w+130))-62,y=nube.y*h+(reduce?0:Math.sin(t/3100+nube.x*8)*2),s=nube.s*Math.min(1,w/550);
      ctx.save();ctx.translate(x,y);ctx.scale(s,s);
      oval(ctx,0,5,34,5,"#b88f8c20");
      oval(ctx,-19,4,22,5,"#fff6e3bf");oval(ctx,1,0,22,8,"#fff9e8d9");oval(ctx,17,2,20,6,"#fff5e0c9");oval(ctx,31,5,22,4,"#fff6e2b3");
      ctx.restore();
    }
    sierras.forEach((img,k)=>{
      const ola=reduce?0:Math.sin(t/6000+k*1.7)*(k+1)*1.8;
      ctx.drawImage(img,-20+vista*(k+1)*2+ola,k*.6,w+40,h*.49);
    });
    ctx.fillStyle=grad(ctx,0,h*.46,0,h*.67,"#b3d3c8","#91beb6","#78aaa4");ctx.fillRect(0,h*.46,w,h*.23);
    // Brillos largos que se desplazan con el viento sobre el lago.
    ctx.save();ctx.beginPath();ctx.rect(0,h*.46,w,h*.14);ctx.clip();
    for(const onda of ondasLago){
      const y=h*(onda.y+(reduce?0:Math.sin(t/950+onda.fase)*.006));
      const x=((onda.x*w+(reduce?0:t*.032*onda.vel))%(w+onda.ancho*w))-onda.ancho*w;
      ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+onda.ancho*w*.25,y-2.2,x+onda.ancho*w*.65,y+2.2,x+onda.ancho*w,y);
      ctx.strokeStyle="#eff7d99c";ctx.lineWidth=1.5;ctx.stroke();
    }
    ctx.restore();
    ctx.drawImage(ribera,0,0,w,h);
    ctx.save();ctx.beginPath();ctx.rect(0,h*.46,w,h*.09);ctx.clip();ctx.globalAlpha=.085;ctx.translate(0,h*.435*1.48);ctx.scale(1,-.48);ctx.drawImage(ribera,0,0,w,h);ctx.restore();
    for(const [x,y,len,phase] of reflejos){
      const brillo=reduce?0:Math.sin(t/420+phase);
      oval(ctx,x*w+(reduce?0:Math.sin(t/760+phase)*24),y*h+brillo*1.2,len*(.62+.48*brillo),.8,Math.abs(x-.71)<.13?"#fff0c7d0":"#f4f3db9c");
    }
    // Peces que recorren el agua en pequeños grupos, con cola, aletas y burbujas.
    for(const pez of peces){
      const tramo=w+100,movimiento=pez.inicio*w+(reduce?0:t*pez.vel),ciclo=movimiento%tramo;
      const x=pez.direccion===1?ciclo-50:w+50-ciclo,y=h*(pez.y+(reduce?0:Math.sin(t/1200+pez.fase)*.008));
      dibujarPez(ctx,x,y,pez.s*Math.min(1,w/600),pez.direccion,t,pez.fase,pez.colores,reduce);
      if(!reduce){
        for(let j=0;j<2;j++){
          const sube=(t/1250+pez.fase+j*.48)%1,bx=x-pez.direccion*8*pez.s+Math.sin(t/350+pez.fase+j)*2,by=y-4-sube*14;
          ctx.beginPath();ctx.arc(bx,by,1+sube*1.1,0,Math.PI*2);ctx.fillStyle=`rgba(238,250,225,${.4*(1-sube)})`;ctx.fill();
          ctx.beginPath();ctx.arc(bx-.3,by-.3,.55,Math.PI,Math.PI*1.65);ctx.strokeStyle=`rgba(255,255,240,${.52*(1-sube)})`;ctx.lineWidth=.45;ctx.stroke();
        }
      }
    }
    for(const nen of nenufares){
      const bob=reduce?0:Math.sin(t/920+nen.fase)*1.35,x=nen.x*w+(reduce?0:Math.sin(t/2800+nen.fase)*2.5),y=nen.y*h+bob,s=nen.s;
      oval(ctx,x,y+2,9*s,2.4*s,"#638d7c88");
      ctx.fillStyle="#61876f";ctx.beginPath();ctx.ellipse(x,y,8*s,3*s,-.08,Math.PI*.03,Math.PI*1.9);ctx.lineTo(x,y);ctx.fill();
      ctx.beginPath();ctx.ellipse(x,y,8*s,3*s,-.08,Math.PI*1.9,Math.PI*2.03);ctx.strokeStyle="#d5d49a";ctx.lineWidth=.8;ctx.stroke();
      if(nen.flor){for(let j=0;j<7;j++)oval(ctx,x+Math.cos(j*.897)*2.2*s,y-2.8*s+Math.sin(j*.897)*1.1*s,1.4*s,2.5*s,j%2?"#f3c3b7":"#fff0d9",j*.897);oval(ctx,x,y-2.8*s,1.2*s,.9*s,"#edc66f");}
    }
    ctx.drawImage(field,0,0,w,h);
    // Cada brizna se curva a distinto ritmo; el movimiento corre por el campo.
    for(const hoja of hierbas){
      const sway=reduce?0:Math.sin(t/1050+hoja.fase+hoja.x*.012)*.22;
      const a=hoja.a+sway,tipx=hoja.x+Math.sin(a)*hoja.l,tipy=hoja.y-hoja.l;
      ctx.beginPath();ctx.moveTo(hoja.x,hoja.y);ctx.quadraticCurveTo(hoja.x+Math.sin(a)*hoja.l*.26,hoja.y-hoja.l*.57,tipx,tipy);
      ctx.strokeStyle=hoja.col;ctx.lineWidth=hoja.an;ctx.lineCap="round";ctx.stroke();
    }
    for(let i=0;i<3;i++){
      const x=((w*.32+i*18+(reduce?0:t*.008))%(w+32))-16,y=h*.19+i*4+(reduce?0:Math.sin(t/1200+i)*2),ala=2+Math.sin(t/230+i)*2;
      ctx.beginPath();ctx.moveTo(x-5,y-ala);ctx.quadraticCurveTo(x-2,y-ala,x,y);ctx.quadraticCurveTo(x+2,y-ala,x+5,y-ala);
      ctx.strokeStyle="#647b7bb3";ctx.lineWidth=1.15;ctx.stroke();
    }
  };
}
