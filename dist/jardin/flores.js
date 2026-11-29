const flores = {
  rosa: { nombre: "Rosa", tono: "Rosa antiguo", color: "#c56478", luz: "#ffd0c5" },
  girasol: { nombre: "Girasol", tono: "Amarillo miel", color: "#d39727", luz: "#ffe598" },
  tulipan: { nombre: "Tulipán", tono: "Coral", color: "#c65a47", luz: "#ffb79b" },
  cosmos: { nombre: "Cosmos", tono: "Malva", color: "#aa6490", luz: "#f1c5df" }
};

function pincel(canvas, ancho, alto) {
  const escala = Math.min(devicePixelRatio || 1, 3);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = Math.max(1, Math.round(w * escala));
  canvas.height = Math.max(1, Math.round(h * escala));
  const ctx = canvas.getContext("2d");
  const zoom = Math.min(canvas.width / ancho, canvas.height / alto);
  ctx.translate(canvas.width / 2, canvas.height);
  ctx.scale(zoom, zoom);
  return ctx;
}

function petalo(ctx, giro, largo, radio, sombra, luz) {
  ctx.save();
  ctx.rotate(giro);
  const tinta = ctx.createLinearGradient(-radio, 0, radio, -largo);
  tinta.addColorStop(0, sombra);
  tinta.addColorStop(.8, luz);
  tinta.addColorStop(1, sombra);
  ctx.fillStyle = tinta;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-radio, -largo * .35, -radio, -largo * 1.08, 0, -largo);
  ctx.bezierCurveTo(radio, -largo * 1.07, radio, -largo * .25, 0, 0);
  ctx.fill();
  ctx.strokeStyle = sombra;
  ctx.lineWidth = .55;
  ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(-radio * .18, -largo * .5, 0, -largo * .86); ctx.stroke();
  ctx.restore();
}

function corola(ctx, tipo, capullo) {
  const { color, luz } = flores[tipo];
  if (capullo || tipo === "tulipan") {
    for (const a of [-.43, .41, -.18, .16]) petalo(ctx, a, capullo ? 15 : 27, capullo ? 6 : 12, color, luz);
    return;
  }
  const rosa = tipo === "rosa", sol = tipo === "girasol";
  const filas = rosa ? [10, 8, 6, 4] : sol ? [23, 19] : [9];
  filas.forEach((cantidad, fila) => {
    for (let i = 0; i < cantidad; i++) {
      petalo(ctx, i * 2 * Math.PI / cantidad + fila * .39, (rosa ? 25 - fila * 5.2 : 28 - fila * 5) + Math.sin(i * 5), sol ? 4.6 : rosa ? 13 - fila * 2 : 11, color, luz);
    }
  });
  const radio = rosa ? 2.5 : sol ? 10 : 6;
  ctx.fillStyle = sol ? "#5a3d29" : rosa ? "#92465d" : "#bb7b32";
  ctx.beginPath();ctx.arc(0, 0, radio, 0, 2*Math.PI);ctx.fill();
  ctx.fillStyle = sol ? "#b28a4d" : "#f5cb79";
  if (!rosa) for (let i=1; i<55; i++) {
    const r=radio*Math.sqrt(i/56), a=i*2.4;
    ctx.fillRect(r*Math.cos(a),r*Math.sin(a),1,1);
  }
}

function tallo(ctx,tipo,fase,altura,curva) {
  ctx.strokeStyle="#688064";ctx.lineWidth=2.3;
  ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(curva*.1,-altura*.58,curva,-altura);ctx.stroke();
  for (let i=0;i<(fase===0?2:4);i++) {
    const t=.17+i*.15;
    ctx.save();ctx.translate(curva*t*t,-altura*t);
    petalo(ctx,(i%2?1:-1)*(.86+i*.08), fase===0?11:18+i, fase===0?4:6,"#45664e","#b2bd89");ctx.restore();
  }
  if(fase>=2){ctx.save();ctx.translate(curva,-altura);corola(ctx,tipo,fase===2);ctx.restore()}
}

function pintarMaceta(canvas, planta) {
  const ctx=pincel(canvas,115,143);
  ctx.translate(0,-34);
  if(planta) tallo(ctx,planta.tipo,planta.fase,[13,37,65,78][planta.fase], [2,-3,5,4][planta.fase]);
  const barro=ctx.createLinearGradient(-24,0,24,2);
  barro.addColorStop(0,"#b97b5d");barro.addColorStop(.35,"#e1af87");barro.addColorStop(1,"#af7159");
  ctx.fillStyle=barro;ctx.beginPath();ctx.moveTo(-22,0);ctx.lineTo(-16,27);ctx.quadraticCurveTo(0,32,16,27);ctx.lineTo(22,0);ctx.fill();
  ctx.fillRect(-24,-1,48,6);
  ctx.fillStyle="#86644c";ctx.beginPath();ctx.ellipse(0,-1,24,3,0,0,2*Math.PI);ctx.fill();
}

function pintarRamo() {
  const canvas=document.querySelector("#ramo"), ctx=pincel(canvas,225,170);
  ctx.scale(1.12,1.12);
  [["cosmos",-69,-.36,114],["rosa",33,.46,121],["girasol",-4,.17,116],["tulipan",-28,-.21,88],["cosmos",57,.22,64],["rosa",-70,.14,64]].forEach(([tipo,x,angulo,h])=>{
    ctx.save();ctx.translate(x*.55,15);ctx.rotate(angulo);tallo(ctx,tipo,3,h,x*.25);ctx.restore();
  });
}
