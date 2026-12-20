"use strict";

const canvas=document.getElementById("game");
const ctx=canvas.getContext("2d");

const W=canvas.width;
const H=canvas.height;

const WORLD_W=2800;
const WORLD_H=1700;

const keys=new Set();

const camera={x:0,y:0,zoom:1};

const clamp=(n,a,b)=>
 Math.max(a,Math.min(b,n));

const $=id=>document.getElementById(id);

let crystals=0;
let energy=100;

const discovered=new Set(["home"]);

// ISLAS

const islands=[

 {id:"home",name:"Refugio del viento",
 x:1400,y:850,w:330,h:185,biome:"green"},

 {id:"jade",name:"Jardín de jade",
 x:1000,y:680,w:280,h:160,biome:"green"},

 {id:"moon",name:"Luna quebrada",
 x:1780,y:660,w:265,h:155,biome:"violet"},

 {id:"falls",name:"Cascada eterna",
 x:1790,y:1040,w:310,h:180,biome:"water"},

 {id:"amber",name:"Bosque de ámbar",
 x:1050,y:1090,w:295,h:165,biome:"gold"},

 {id:"frost",name:"Corona de hielo",
 x:1360,y:320,w:330,h:185,biome:"ice"},

 {id:"ruins",name:"Ruinas del viento",
 x:560,y:980,w:310,h:170,biome:"gold"},

 {id:"sky",name:"Santuario celeste",
 x:2240,y:790,w:340,h:190,biome:"violet"},

 {id:"last",name:"Isla del horizonte",
 x:1450,y:1430,w:355,h:190,biome:"green"}

];

// COLORES DE LOS BIOMAS

const biomes={

 green:{
  top:"#6ca875",
  edge:"#3c7459",
  light:"#a4ce84",
  dark:"#508e65",
  rock:"#596c76",
  shade:"#3d4c5c",
  leaf:"#3c8d69"
 },

 violet:{
  top:"#9987c7",
  edge:"#635488",
  light:"#c4afe3",
  dark:"#8069ae",
  rock:"#65627c",
  shade:"#494862",
  leaf:"#8570b4"
 },

 water:{
  top:"#6bc4b1",
  edge:"#398e88",
  light:"#b2e6d0",
  dark:"#51ad9c",
  rock:"#607a8b",
  shade:"#3e586c",
  leaf:"#48a38c"
 },

 gold:{
  top:"#c1a45b",
  edge:"#987443",
  light:"#e4c77c",
  dark:"#ad904d",
  rock:"#78706a",
  shade:"#554d55",
  leaf:"#c99049"
 },

 ice:{
  top:"#b2d9e1",
  edge:"#729db7",
  light:"#e7f6f7",
  dark:"#94bfcd",
  rock:"#7d9aac",
  shade:"#526c88",
  leaf:"#79afbe"
 }

};

function R(c,x,y,w,h,color){

 c.fillStyle=color;

 c.fillRect(
  Math.round(x),Math.round(y),w,h
 );

}

function rand(seed,n){

 let v=Math.imul(seed+7,374761393)^
 Math.imul(n+31,668265263);

 v=Math.imul(v^(v>>>13),1274126177);

 return ((v^(v>>>16))>>>0)/4294967296;

}

function inside(i,x,y){

 return (
  ((x-i.x)/(i.w/2-5))**2+
  ((y-i.y)/(i.h/2-5))**2
 )<=1;

}

function islandAt(x,y){

 return [...islands].reverse()
 .find(i=>inside(i,x,y))||null;

}

// ÁRBOLES PIXEL ART

function tree(c,x,y,b){

 R(c,x-3,y-3,6,13,"#745b4b");

 R(c,x-13,y-12,26,14,b.edge);

 R(c,x-11,y-19,22,15,b.leaf);

 R(c,x-7,y-24,14,12,b.light);

 R(c,x-11,y-16,7,4,b.light);

 R(c,x+4,y-9,8,4,b.dark);

}

// CRISTALES

function crystal(c,x,y,b){

 R(c,x-4,y-5,8,9,"#4c6481");

 R(c,x-4,y-15,8,10,"#72c8ee");

 R(c,x-2,y-19,4,4,"#b5eeff");

 R(c,x-2,y-14,2,11,"#dffaff");

 R(c,x+7,y-5,4,9,"#9a91e9");

}

// GENERAR TEXTURAS DE ISLAS

function makeIsland(i,index){

 const p=biomes[i.biome];

 const s=document.createElement("canvas");

 s.width=i.w+32;
 s.height=i.h+150;

 const c=s.getContext("2d");

 const mx=s.width/2;
 const my=i.h/2+24;

 // ROCAS FLOTANTES

 for(let y=0;y<112;y+=4){

  const t=y/112;

  const half=Math.max(
   3,
   Math.floor(i.w/2*(1-t*.94)/4)*4
  );

  const shift=Math.round(Math.sin(t*5)*10);

  R(
   c,mx-half+shift,
   my+i.h/4+y,
   half*2,4,
   y%12===0?p.shade:p.rock
  );

  if(y%12===0){

   R(
    c,mx-half+shift+5,
    my+i.h/4+y,
    Math.max(2,half*.65),2,
    "#ffffff17"
   );

  }

 }

 // SUPERFICIE

 for(let y=-i.h/2;y<i.h/2;y+=4){

  const t=y/(i.h/2);

  const half=Math.floor(
   i.w/2*Math.sqrt(Math.max(0,1-t*t))/4
  )*4;

  if(half<1)continue;

  R(c,mx-half,my+y,half*2,5,p.edge);

  R(
   c,mx-half+4,my+y,
   Math.max(0,half*2-8),4,p.top
  );

 }

 // HIERBA, FLORES Y TEXTURAS

 for(let n=0;n<160;n++){

  const x=(rand(index,n*3)-.5)*i.w;

  const y=(rand(index,n*3+1)-.5)*i.h;

  if(
   (x/(i.w/2-12))**2+
   (y/(i.h/2-9))**2>.91
  )continue;

  R(
   c,mx+x,my+y,
   3+n%5,2,
   n%4===0?p.light:p.dark
  );

  if(n%13===0){

   R(c,mx+x,my+y-3,2,5,p.edge);

   R(c,mx+x-2,my+y-4,5,2,"#f5dea5");

  }

 }

 // VEGETACIÓN

 for(let n=0;n<6;n++){

  const x=(n-2.5)*i.w*.12;

  const y=-i.h*.23+
   rand(index,n+700)*10;

  tree(c,mx+x,my+y,p);

 }

 for(let n=0;n<3;n++){

  const x=(n-1)*i.w*.14+i.w*.14;

  const y=i.h*.22+(n%2)*10;

  crystal(c,mx+x,my+y,p);

 }

 // RUINAS ANTIGUAS

 if(i.biome==="gold"||i.biome==="violet"){

  const x=mx-i.w*.25;
  const y=my+10;

  R(c,x,y-26,8,29,"#a8b1b0");

  R(c,x+24,y-26,8,29,"#a8b1b0");

  R(c,x-3,y-29,14,4,"#d5d8c2");

  R(c,x+21,y-29,14,4,"#d5d8c2");

  R(c,x+7,y-26,18,6,"#a0aaa9");

 }

 i.sprite=s;

 i.offsetX=mx;

 i.offsetY=my;

}

islands.forEach(makeIsland);

// NUBES

const cloud=document.createElement("canvas");

cloud.width=124;
cloud.height=45;

const cg=cloud.getContext("2d");

R(cg,7,25,110,15,"#c9e5ef");
R(cg,16,16,93,18,"#e0f1f4");
R(cg,28,7,62,23,"#eff8f8");
R(cg,45,1,34,16,"#f5fbfa");
R(cg,1,31,122,9,"#c9e5ef");

const clouds=Array.from(

 {length:14},(_,n)=>({

  x:rand(200,n)*1800,

  y:rand(201,n)*740,

  scale:.7+rand(202,n)*1.4

 })

);

// CIELO

const sky=document.createElement("canvas");

sky.width=W;
sky.height=H;

const sk=sky.getContext("2d");

const gradient=sk.createLinearGradient(
 0,0,0,H
);

gradient.addColorStop(0,"#486e9f");

gradient.addColorStop(.55,"#89bdcf");

gradient.addColorStop(1,"#cbded5");

sk.fillStyle=gradient;

sk.fillRect(0,0,W,H);

R(sk,745,40,58,58,"#fde5ac");

const home=islands[0];

let selected=home;

// CÁMARA

function boundCamera(){

 camera.x=clamp(
  camera.x,0,
  Math.max(0,WORLD_W-W/camera.zoom)
 );

 camera.y=clamp(
  camera.y,0,
  Math.max(0,WORLD_H-H/camera.zoom)
 );

}

function center(){

 camera.x=home.x-W/(2*camera.zoom);

 camera.y=home.y-H/(2*camera.zoom);

 boundCamera();

}

function local(e){

 const r=canvas.getBoundingClientRect();

 return {

  x:(e.clientX-r.left)*W/r.width,

  y:(e.clientY-r.top)*H/r.height

 };

}

function zoomAt(value,sx=W/2,sy=H/2){

 const x=camera.x+sx/camera.zoom;

 const y=camera.y+sy/camera.zoom;

 camera.zoom=clamp(value,.55,2.2);

 camera.x=x-sx/camera.zoom;

 camera.y=y-sy/camera.zoom;

 boundCamera();

}

$("minus").onclick=()=>
 zoomAt(camera.zoom/1.2);

$("plus").onclick=()=>
 zoomAt(camera.zoom*1.2);

$("center").onclick=center;

// ARRASTRAR EL MAPA

let drag=null;

canvas.addEventListener("pointerdown",e=>{

 const p=local(e);

 drag={
  id:e.pointerId,
  x:p.x,
  y:p.y,
  startX:p.x,
  startY:p.y,
  move:false
 };

 canvas.setPointerCapture(e.pointerId);

});

canvas.addEventListener("pointermove",e=>{

 if(!drag||drag.id!==e.pointerId)return;

 const p=local(e);

 if(Math.hypot(
  p.x-drag.startX,p.y-drag.startY
 )>6)drag.move=true;

 if(drag.move){

  camera.x-=(p.x-drag.x)/camera.zoom;

  camera.y-=(p.y-drag.y)/camera.zoom;

  boundCamera();

 }

 drag.x=p.x;
 drag.y=p.y;

});

canvas.addEventListener("pointerup",e=>{

 if(drag&&!drag.move){

  const p=local(e);

  const i=islandAt(

   camera.x+p.x/camera.zoom,

   camera.y+p.y/camera.zoom

  );

  if(i){

   selected=i;

   discovered.add(i.id);

   $("islands").textContent=discovered.size;

   $("status").textContent=
    i.name+" · Isla descubierta";

  }

 }

 drag=null;

});

canvas.addEventListener(
 "pointercancel",()=>drag=null
);

canvas.addEventListener("wheel",e=>{

 e.preventDefault();

 const p=local(e);

 zoomAt(
  camera.zoom*(e.deltaY<0?1.12:1/1.12),
  p.x,p.y
 );

},{passive:false});

// CONTROLES DE TECLADO

window.addEventListener("keydown",e=>{

 const k=e.key.toLowerCase();

 if([
  "w","a","s","d",
  "arrowup","arrowleft",
  "arrowdown","arrowright"
 ].includes(k)){

  keys.add(k);

  e.preventDefault();

 }

});

window.addEventListener("keyup",e=>
 keys.delete(e.key.toLowerCase())
);

window.addEventListener(
 "blur",()=>keys.clear()
);

// ACTUALIZACIÓN DEL MUNDO

function update(dt){

 const dx=

  Number(keys.has("d")||keys.has("arrowright"))-

  Number(keys.has("a")||keys.has("arrowleft"));

 const dy=

  Number(keys.has("s")||keys.has("arrowdown"))-

  Number(keys.has("w")||keys.has("arrowup"));

 camera.x+=dx*290*dt/camera.zoom;

 camera.y+=dy*290*dt/camera.zoom;

 boundCamera();

}

// DIBUJAR EL MUNDO

function draw(time){

 ctx.setTransform(1,0,0,1,0,0);

 ctx.imageSmoothingEnabled=false;

 ctx.drawImage(sky,0,0);

 // NUBES ANIMADAS

 ctx.globalAlpha=.8;

 for(const c of clouds){

  const span=W+260;

  const x=(
   (c.x-time*7-camera.x*.18)%span+span
  )%span-130;

  const y=(
   (c.y-camera.y*.15)%(H+90)+H+90
  )%(H+90)-40;

  ctx.drawImage(
   cloud,
   Math.round(x),
   Math.round(y),
   124*c.scale,
   45*c.scale
  );

 }

 ctx.globalAlpha=1;

 ctx.setTransform(

  camera.zoom,0,0,camera.zoom,

  -Math.round(camera.x*camera.zoom),

  -Math.round(camera.y*camera.zoom)

 );
if(window.fsDrawBridges)window.fsDrawBridges();
 for(const i of [...islands].sort(
  (a,b)=>a.y-b.y
 )){

  if(

   i.x+i.w/2<camera.x||

   i.x-i.w/2>camera.x+W/camera.zoom||

   i.y+i.h/2+130<camera.y||

   i.y-i.h/2-24>camera.y+H/camera.zoom

  )continue;

  ctx.drawImage(

   i.sprite,

   Math.round(i.x-i.offsetX),

   Math.round(i.y-i.offsetY)

  );

  // CASCADAS

  if(i.biome==="water"){

   const x=i.x+i.w*.18;

   const y=i.y+i.h*.37;

   R(ctx,x,y,14,115,"#4a9cbf");

   R(ctx,x+3,y,6,115,"#a5e6f2");

   for(let n=0;n<5;n++){

    R(
     ctx,x+2,
     y+(time*45+n*23)%112,
     3,10,"#e1fcff"
    );

   }

  }

  // ISLA SELECCIONADA

  if(selected===i){

   ctx.strokeStyle="#fff4bc";

   ctx.lineWidth=2;

   ctx.beginPath();

   ctx.ellipse(
    i.x,i.y,i.w/2,i.h/2,
    0,0,Math.PI*2
   );

   ctx.stroke();

  }

 }

}

// BUCLE OPTIMIZADO

let last=0;
let rendered=-100;
let time=0;

function loop(now){

 const dt=last?
  Math.min((now-last)/1000,.05):0;

 last=now;

 if(!document.hidden){

  time+=dt;

  update(dt);

  if(now-rendered>=1000/30){

   rendered=now;

   draw(time);

  }

 }

 requestAnimationFrame(loop);

}

center();

$("status").textContent=
 "WASD o flechas · Arrastra el cielo · Pulsa una isla para descubrirla";

requestAnimationFrame(loop);
// FRAGMENTED SKY - EL EXPLORADOR

(() => {

 if(window.fsPlayer)return;

 const player={

  island:home,
  x:home.x,
  y:home.y+20,
  speed:105,
  dir:"down",
  moving:false

 };

 window.fsPlayer=player;

 let freeCamera=false;

 window.addEventListener("keydown",e=>{

  if(e.key==="Shift")
   freeCamera=true;

 });

 window.addEventListener("keyup",e=>{

  if(e.key==="Shift")
   freeCamera=false;

 });

 window.addEventListener("blur",()=>
  freeCamera=false
 );

 // LÍMITES DE LA ISLA

 function walk(x,y){

  return inside(player.island,x,y);

 }

 // CÁMARA DE SEGUIMIENTO

 function follow(dt){

  const tx=player.x-W/(2*camera.zoom);

  const ty=player.y-H/(2*camera.zoom);

  const smooth=Math.min(1,dt*9);

  camera.x+=(tx-camera.x)*smooth;

  camera.y+=(ty-camera.y)*smooth;

  boundCamera();

 }

 $("center").onclick=()=>{

  camera.x=player.x-W/(2*camera.zoom);

  camera.y=player.y-H/(2*camera.zoom);

  boundCamera();

 };

 // MOVIMIENTO

 const oldUpdate=update;

 update=function(dt){

  if(freeCamera){

   player.moving=false;

   oldUpdate(dt);

   return;

  }

  let dx=

   Number(keys.has("d")||keys.has("arrowright"))-

   Number(keys.has("a")||keys.has("arrowleft"));

  let dy=

   Number(keys.has("s")||keys.has("arrowdown"))-

   Number(keys.has("w")||keys.has("arrowup"));

  if(dx&&dy){

   dx*=Math.SQRT1_2;

   dy*=Math.SQRT1_2;

  }

  if(dx||dy){

   if(Math.abs(dx)>=Math.abs(dy)&&dx!==0){

    player.dir=dx>0?"right":"left";

   }else{

    player.dir=dy>0?"down":"up";

   }

  }

  const x=player.x;

  const y=player.y;

  const nx=x+dx*player.speed*dt;

  const ny=y+dy*player.speed*dt;

  if(walk(nx,y))player.x=nx;

  if(walk(player.x,ny))player.y=ny;

  player.moving=

   Math.hypot(player.x-x,player.y-y)>.01;

  if(dx||dy)follow(dt);

 };

 // TEXTURAS Y ANIMACIONES

 const sprites={};

 for(const dir of [
  "up","down","left","right"
 ]){

  sprites[dir]=[0,1,2,3].map(step=>{

   const s=document.createElement("canvas");

   s.width=24;
   s.height=30;

   const c=s.getContext("2d");

   const r=(x,y,w,h,col)=>
    R(c,x,y,w,h,col);

   // BOTAS Y PANTALÓN

   const stride=

    step===1?2:step===3?-2:0;

   r(7,22,4,5+stride,"#293c58");

   r(13,22,4,5-stride,"#293c58");

   r(6,26+stride,6,3,"#2b2f45");

   r(12,26-stride,6,3,"#2b2f45");

   // ABRIGO Y MANGAS

   r(6,12,12,11,"#576c9f");

   r(7,14,10,7,"#7b99c9");

   r(4,13,3,8,"#3d4e77");

   r(17,13,3,8,"#3d4e77");

   r(5,19,2,3,"#e8b993");

   r(17,19,2,3,"#e8b993");

   r(7,20,10,2,"#344e70");

   // CABEZA Y GORRO

   r(7,4,10,9,"#ebbf99");

   r(6,2,12,4,"#344b72");

   r(8,0,8,3,"#516f9f");

   r(7,6,10,2,"#526e9a");

   r(9,2,3,1,"#a6d6f0");

   // BUFANDA ANIMADA

   r(6,12,12,3,"#76e1df");

   r(17,13,3,step%2?6:4,"#49b4c2");

   // DIRECCIONES

   if(dir==="down"){

    r(9,9,2,2,"#243148");

    r(14,9,2,2,"#243148");

    r(11,11,3,1,"#aa765d");

    r(9,16,6,2,"#e3c47e");

   }else if(dir==="up"){

    r(7,7,10,6,"#435d88");

    r(8,15,8,7,"#455b83");

    r(9,16,6,4,"#d6b877");

    r(11,17,2,2,"#d9f9ff");

   }else{

    const x=dir==="left"?8:15;

    r(x,9,2,2,"#243148");

    r(
     dir==="left"?16:5,
     15,4,7,"#d6b877"
    );

   }

   return s;

  });

 }

 // DIBUJAR EXPLORADOR

 const oldDraw=draw;

 draw=function(time){

  oldDraw(time);

  const x=Math.round(player.x);

  const y=Math.round(player.y);

  if(

   x<camera.x-30||

   x>camera.x+W/camera.zoom+30||

   y<camera.y-30||

   y>camera.y+H/camera.zoom+30

  )return;

  ctx.setTransform(

   camera.zoom,0,0,camera.zoom,

   -Math.round(camera.x*camera.zoom),

   -Math.round(camera.y*camera.zoom)

  );

  ctx.imageSmoothingEnabled=false;

  // SOMBRA

  R(ctx,x-8,y-2,16,4,"#26354f40");

  R(ctx,x-5,y-4,10,2,"#26354f30");

  // ANIMACIÓN

  const step=player.moving?

   Math.floor(time*9)%4:0;

  const bounce=

   player.moving&&step%2?1:0;

  ctx.drawImage(

   sprites[player.dir][step],

   x-12,

   y-29-bounce

  );

 };

 $("status").textContent=

  "WASD o flechas: caminar · Shift: mover cámara · Arrastra para explorar";

})();
// FRAGMENTED SKY - ISLAS DETALLADAS

(() => {

 if(window.fsIslandArt)return;

 window.fsIslandArt=true;

 function rowAt(i,y){

  return i.surfaceRows?.[
   Math.floor((y+i.h/2)/4)
  ];

 }

 function onSurface(i,x,y,margin=5){

  const row=rowAt(i,y);

  return !!row&&

   y>-i.h/2+margin&&

   y<i.h/2-margin&&

   x>row.left+margin&&

   x<row.right-margin;

 }

 // NUEVOS LÍMITES

 inside=function(i,x,y){

  return onSurface(
   i,x-i.x,y-i.y,5
  );

 };

 function rebuild(i,index){

  const p=biomes[i.biome];

  const s=document.createElement("canvas");

  s.width=i.w+70;

  s.height=i.h+195;

  const c=s.getContext("2d");

  const mx=s.width/2;

  const my=i.h/2+38;

  const r=(x,y,w,h,col)=>
   R(c,mx+x,my+y,w,h,col);

  // ROCAS IRREGULARES

  for(let y=0;y<132;y+=4){

   const t=y/132;

   const center=Math.round(
    Math.sin(t*6+index)*14
   );

   const half=Math.max(4,

    Math.floor(
     i.w*.49*Math.pow(1-t,.8)/4+
     Math.sin(t*16+index)*2
    )*4

   );

   const yy=i.h*.19+y;

   r(center-half,yy,half*2,4,p.shade);

   r(
    center-half+4,yy,
    Math.max(2,half*.83),4,p.rock
   );

   r(
    center-half*.25,yy,
    Math.max(2,half*.68),4,p.rock
   );

   if(y%16===0){

    r(
     center-half+7,yy,
     Math.max(2,half*.4),2,
     "#ffffff23"
    );

    r(
     center+half*.38,yy,
     Math.max(2,half*.3),2,
     "#152d4435"
    );

   }

  }

  // BORDES NATURALES

  i.surfaceRows=[];

  for(let y=-i.h/2;y<i.h/2;y+=4){

   const t=y/(i.h/2);

   const half=i.w*.49*
    Math.sqrt(Math.max(0,1-t*t));

   const shift=Math.round(
    Math.sin(t*5+index*2)*8
   );

   const wave=

    Math.sin(t*12+index)*7+

    Math.sin(t*24-index)*3;

   const width=Math.max(
    4,Math.round((half+wave)/4)*4
   );

   const left=shift-width;

   const right=shift+width;

   i.surfaceRows.push({
    left,right,y
   });

   r(left,y,right-left,5,p.edge);

   r(
    left+4,y,
    Math.max(0,right-left-8),
    4,p.top
   );

   if(y<-i.h*.22){

    r(
     left+5,y,
     Math.max(0,right-left-10),
     1,p.light
    );

   }

  }

  // TEXTURAS NATURALES

  for(let n=0;n<360;n++){

   const x=
    (rand(index+31,n*3)-.5)*i.w;

   const y=
    (rand(index+31,n*3+1)-.5)*i.h;

   if(!onSurface(i,x,y,9))continue;

   const color=

    n%5===0?p.light:

    n%3===0?p.edge:p.dark;

   r(
    x,y,
    2+n%4,
    1+n%2,
    color
   );

   if(n%23===0){

    r(x,y-3,2,5,p.edge);

    r(
     x-2,y-4,5,2,
     i.biome==="ice"?
      "#f2ffff":"#ffe3a1"
    );

   }

  }

  // SENDEROS

  for(let y=-i.h*.22;y<i.h*.26;y+=4){

   const x=Math.round(
    Math.sin(y*.035+index)*10
   );

   r(
    x-9,y,18,4,
    i.biome==="ice"?
     "#dae9ed":"#b6a98a"
   );

   r(x-6,y,2,2,"#ffffff40");

  }

  // ÁRBOLES DE DIFERENTES BIOMAS

  function plant(x,y,size){

   const k=size;

   const a=(dx,dy,w,h,col)=>

    r(
     x+dx*k,y+dy*k,
     w*k,h*k,col
    );

   if(i.biome==="ice"){

    a(-2,-5,4,13,"#697b84");

    for(let j=0;j<7;j++){

     a(
      -2-j,-30+j*3,
      4+j*2,4,
      j%2?p.leaf:p.light
     );

    }

    a(-6,-15,12,3,"#effafa");

   }else if(i.biome==="violet"){

    a(-2,-10,4,19,"#5a527c");

    a(-12,-20,24,9,"#6b5898");

    a(-10,-26,20,9,p.leaf);

    a(-6,-29,12,5,p.light);

    a(-7,-20,4,3,"#e5cfff");

   }else{

    a(-3,-8,6,16,"#6f5641");

    a(-14,-16,28,12,p.edge);

    a(-13,-24,26,14,p.leaf);

    a(-7,-30,15,12,p.light);

    a(-16,-18,10,9,p.dark);

    a(-10,-25,7,5,p.light);

    a(5,-16,8,4,p.dark);

   }

   a(-8,6,16,2,"#263e4430");

  }

  // DISTRIBUCIÓN DE VEGETACIÓN

  for(let n=0;n<12;n++){

   const a=rand(index+84,n)*Math.PI*2;

   const f=.68+rand(index+12,n)*.15;

   const x=Math.cos(a)*i.w*.5*f;

   const y=Math.sin(a)*i.h*.5*f;

   if(!onSurface(i,x,y,10))continue;

   if(
    i.biome==="water"&&
    x>i.w*.04&&y>0
   )continue;

   plant(
    x,y,
    .72+rand(index+21,n)*.45
   );

  }

  // CRISTALES DETALLADOS

  function gem(x,y,size,col){

   const k=size;

   r(
    x-6*k,y-3*k,
    12*k,6*k,"#536075"
   );

   r(
    x-4*k,y-15*k,
    8*k,15*k,col
   );

   r(
    x-2*k,y-20*k,
    4*k,5*k,"#b9efff"
   );

   r(
    x-2*k,y-14*k,
    2*k,12*k,"#edffff"
   );

   r(
    x+5*k,y-6*k,
    5*k,7*k,"#887cd1"
   );

  }

  for(let n=0;n<4;n++){

   const x=i.w*(.12+n*.05);

   const y=i.h*(.04+(n%2)*.12);

   if(onSurface(i,x,y,14)){

    gem(
     x,y,
     .7+rand(index,n)*.45,
     i.biome==="violet"?
      "#c899f5":"#62c7e5"
    );

   }

  }

  // CAMPAMENTO INICIAL

  if(i.id==="home"){

   const x=-i.w*.24;

   const y=i.h*.02;

   r(x-13,y-5,26,15,"#536b8d");

   for(let j=0;j<6;j++){

    r(
     x-2-j*2,
     y-17+j*2,
     4+j*4,3,
     "#729ec0"
    );

   }

   r(x-4,y+1,8,9,"#314761");

   r(x+20,y-22,2,31,"#795e46");

   r(x+22,y-22,12,7,"#85e2d9");

  }

  // ESTANQUE Y CASCADA

  if(i.biome==="water"){

   const x=i.w*.18;

   const y=i.h*.16;

   for(let j=-17;j<=17;j+=3){

    const half=
     Math.sqrt(1-(j/18)**2)*35;

    r(
     x-half,y+j,
     half*2,3,
     "#3d8fa7"
    );

    r(
     x-half+3,y+j,
     Math.max(0,half*2-6),
     2,"#79ccdb"
    );

   }

   r(x,y+8,14,i.h*.22,"#5cacc6");

   r(x+3,y+8,6,i.h*.22,"#b0e8ef");

  }

  // RUINAS Y SANTUARIOS

  if(i.id==="ruins"||i.id==="sky"){

   const x=-i.w*.22;

   const y=i.h*.04;

   r(x-18,y+5,43,5,"#536c7b");

   for(let n=0;n<3;n++){

    const a=x-13+n*15;

    r(a,y-28,8,33,"#aab5b9");

    r(a+2,y-27,2,28,"#e5dccc");

    r(a-2,y-30,12,5,"#ced8d3");

   }

   r(x-15,y-34,30,5,"#bfc9bf");

   r(x-3,y-39,8,5,"#91dbe8");

  }

  if(i.id==="frost"){

   gem(-i.w*.18,4,1.65,"#9fd8fa");

  }

  if(i.id==="moon"){

   gem(-i.w*.18,10,1.65,"#b68af0");

  }

  i.sprite=s;

  i.offsetX=mx;

  i.offsetY=my;

 }

 islands.forEach(rebuild);

 // CONTORNO DE LA ISLA SELECCIONADA

 const oldDraw=draw;

 draw=function(time){

  const active=selected;

  selected=null;

  try{

   oldDraw(time);

  }finally{

   selected=active;

  }

  if(!active)return;

  ctx.setTransform(

   camera.zoom,0,0,camera.zoom,

   -Math.round(camera.x*camera.zoom),

   -Math.round(camera.y*camera.zoom)

  );

  const rows=active.surfaceRows;

  ctx.strokeStyle="#fff4bc";

  ctx.lineWidth=1.5;

  ctx.beginPath();

  ctx.moveTo(
   active.x+rows[0].left,
   active.y+rows[0].y
  );

  for(const row of rows){

   ctx.lineTo(
    active.x+row.left,
    active.y+row.y
   );

  }

  for(let n=rows.length-1;n>=0;n--){

   ctx.lineTo(
    active.x+rows[n].right,
    active.y+rows[n].y
   );

  }

  ctx.closePath();

  ctx.stroke();

 };

})();
// FRAGMENTED SKY - ISLAS MOVILES Y PUENTES
(() => {
 if(window.fsBridges)return;
 const p=window.fsPlayer;
 if(!p){
  $("status").textContent="Falta el codigo del explorador.";
  return;
 }

 const bridges=window.fsBridges=[];
 const bar=document.querySelector(".controls");
 const say=s=>$("status").textContent=s;

 function button(label,action){
  const b=document.createElement("button");
  b.textContent=label;
  b.type="button";
  b.onclick=action;
  bar.appendChild(b);
  return b;
 }

 let moving=false,held=null,trip=null;

 const locked=i=>i===home||i===p.island||
  bridges.some(b=>b.a===i||b.b===i);

 function edge(a,b){
  const d=Math.hypot(b.x-a.x,b.y-a.y)||1;
  const ux=(b.x-a.x)/d;
  const uy=(b.y-a.y)/d;

  let r=0;

  while(
   r<Math.max(a.w,a.h)&&
   inside(a,a.x+ux*(r+2),a.y+uy*(r+2))
  ){
   r+=2;
  }

  r=Math.max(0,r-5);

  return {
   x:a.x+ux*r,
   y:a.y+uy*r
  };
 }

 function spend(n){
  energy=Math.max(0,energy-n);
  $("energy").textContent=Math.floor(energy);
 }

 // CONSTRUIR PUENTES

 function connect(){
  const a=p.island,b=selected;

  if(trip||held)return;

  if(moving)
   return say("Termina el movimiento primero.");

  if(!b||a===b)
   return say("Selecciona otra isla.");

  if(bridges.some(t=>
   (t.a===a&&t.b===b)||
   (t.a===b&&t.b===a)
  )){
   return say("Ya existe un puente. Pulsa E para cruzar.");
  }

  const u=edge(a,b),v=edge(b,a);

  if(Math.hypot(u.x-v.x,u.y-v.y)>190)
   return say("La isla esta lejos. Activa Mover isla y acercala.");

  if(energy<15)
   return say("Necesitas 15 de energia.");

  bridges.push({a,b,u,v});

  spend(15);

  say("Puente construido. Pulsa E para cruzar.");
 }

 // VIAJAR ENTRE ISLAS

 function cross(){
  if(trip||held||moving)return;

  const a=p.island;

  const list=bridges.filter(b=>
   b.a===a||b.b===a
  );

  const b=list.find(b=>
   selected!==a&&
   (b.a===selected||b.b===selected)
  )||(list.length===1?list[0]:null);

  if(!b)
   return say("Selecciona una isla conectada y pulsa E.");

  const dest=b.a===a?b.b:b.a;
  const u=b.a===a?b.u:b.v;
  const v=b.a===a?b.v:b.u;

  trip={
   dest,
   points:[
    {x:a.x,y:a.y},
    u,
    v,
    {x:dest.x,y:dest.y}
   ]
  };

  say("Viajando a "+dest.name+"...");
 }

 // BOTONES

 const mode=button("Mover isla (10)",()=>{
  if(trip||held)return;

  moving=!moving;

  mode.textContent=moving?
   "Terminar movimiento":
   "Mover isla (10)";

  say(moving?
   "Arrastra una isla libre.":
   "Modo exploracion.");
 });

 button("Conectar (15)",connect);
 button("Cruzar (E)",cross);

 window.addEventListener("keydown",e=>{
  if(e.key.toLowerCase()==="e"&&!e.repeat)
   cross();
 });

 function world(e){
  const q=local(e);

  return {
   x:camera.x+q.x/camera.zoom,
   y:camera.y+q.y/camera.zoom
  };
 }

 // MOVER LAS ISLAS

 canvas.addEventListener("pointerdown",e=>{
  if(!moving)return;

  e.stopImmediatePropagation();

  const q=world(e);
  const i=islandAt(q.x,q.y);

  if(!i)
   return say("Selecciona una isla libre.");

  if(locked(i))
   return say("Las islas ocupadas, conectadas y el refugio estan fijos.");

  if(energy<10)
   return say("Necesitas 10 de energia.");

  selected=i;

  held={
   i,
   id:e.pointerId,
   x:i.x,
   y:i.y,
   dx:i.x-q.x,
   dy:i.y-q.y
  };

  canvas.setPointerCapture(e.pointerId);

 },true);

 canvas.addEventListener("pointermove",e=>{
  if(!moving)return;

  e.stopImmediatePropagation();

  if(!held||held.id!==e.pointerId)return;

  const q=world(e),i=held.i;

  i.x=clamp(
   q.x+held.dx,
   i.w/2,
   WORLD_W-i.w/2
  );

  i.y=clamp(
   q.y+held.dy,
   i.h/2,
   WORLD_H-i.h/2-130
  );

 },true);

 function release(e,cancel){
  if(!moving)return;

  e.stopImmediatePropagation();

  if(!held||held.id!==e.pointerId)return;

  const {i,x,y}=held;

  held=null;

  const blocked=islands.some(j=>
   j!==i&&
   Math.abs(j.x-i.x)<(j.w+i.w)/2+12&&
   Math.abs(j.y-i.y)<(j.h+i.h)/2+12
  );

  const onBridge=bridges.some(b=>{
   const dx=b.v.x-b.u.x;
   const dy=b.v.y-b.u.y;

   const t=clamp(
    ((i.x-b.u.x)*dx+(i.y-b.u.y)*dy)/
    (dx*dx+dy*dy||1),
    0,1
   );

   return Math.hypot(
    i.x-b.u.x-t*dx,
    i.y-b.u.y-t*dy
   )<i.w/2+12;
  });

  if(cancel||blocked||onBridge||energy<10){
   i.x=x;
   i.y=y;

   say("Posicion no valida.");

  }else if(Math.hypot(i.x-x,i.y-y)>4){

   spend(10);

   say("Isla movida.");

  }else{
   i.x=x;
   i.y=y;
  }
 }

 canvas.addEventListener(
  "pointerup",
  e=>release(e,false),
  true
 );

 canvas.addEventListener(
  "pointercancel",
  e=>release(e,true),
  true
 );

 // ANIMACION DEL VIAJE

 const oldUpdate=update;

 update=function(dt){

  if(!held)
   energy=Math.min(100,energy+dt*2);

  const e=String(Math.floor(energy));

  if($("energy").textContent!==e)
   $("energy").textContent=e;

  if(held){
   p.moving=false;
   return;
  }

  if(!trip){
   oldUpdate(dt);
   return;
  }

  const q=trip.points[0];

  const dx=q.x-p.x;
  const dy=q.y-p.y;
  const d=Math.hypot(dx,dy);

  p.moving=true;

  if(d<=125*dt){

   p.x=q.x;
   p.y=q.y;

   trip.points.shift();

   if(!trip.points.length){

    p.island=trip.dest;
    selected=p.island;

    discovered.add(p.island.id);

    $("islands").textContent=discovered.size;

    say("Llegaste a "+p.island.name);

    p.moving=false;
    trip=null;
   }

  }else{

   p.x+=dx/d*125*dt;
   p.y+=dy/d*125*dt;

   p.dir=Math.abs(dx)>Math.abs(dy)?
    (dx>0?"right":"left"):
    (dy>0?"down":"up");
  }

  camera.x+=(
   p.x-W/(2*camera.zoom)-camera.x
  )*Math.min(1,dt*9);

  camera.y+=(
   p.y-H/(2*camera.zoom)-camera.y
  )*Math.min(1,dt*9);

  boundCamera();
 };

 // TEXTURAS DE LOS PUENTES

 window.fsDrawBridges=()=>{

  ctx.save();

  for(const b of bridges){

   const {u,v}=b;

   function line(color,width,dash=[]){

    ctx.strokeStyle=color;
    ctx.lineWidth=width;

    ctx.setLineDash(dash);

    ctx.beginPath();
    ctx.moveTo(u.x,u.y);
    ctx.lineTo(v.x,v.y);
    ctx.stroke();
   }

   line("#413d45",24);
   line("#8b6849",20);
   line("#d6b486",16,[6,3]);
   line("#e9d1a3",2);
  }

  ctx.restore();
 };

 say("Selecciona otra isla y construye un puente.");

})();
// FRAGMENTED SKY - RECURSOS Y HERRAMIENTAS
(() => {
 if(window.fsResources)return;

 const p=window.fsPlayer;
 if(!p)return;

 const bag={
  wood:0,
  stone:0,
  axe:false,
  pick:false
 };

 const nodes=[];

 window.fsResources={bag,nodes};

 const names={
  wood:"Madera",
  stone:"Piedra",
  gem:"Cristales"
 };

 // RECURSOS EN LAS ISLAS

 for(const i of islands){

  const spots=[
   ["wood",-.17,-.03],
   ["wood",-.26,.18],
   ["stone",.12,-.19],
   ["stone",-.08,-.26],
   ["gem",.19,.23],
   ["gem",.28,-.06]
  ];

  for(const [type,dx,dy] of spots){

   const x=i.w*dx;
   const y=i.h*dy;

   if(inside(i,i.x+x,i.y+y)){

    nodes.push({
     i,x,y,type,wait:0
    });

   }
  }
 }

 // INVENTARIO

 const panel=document.createElement("div");

 panel.style.cssText=
  "margin:12px auto;padding:12px;border:1px solid #516881;border-radius:12px;background:#18283e;color:#fff;display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:center";

 const info=document.createElement("strong");

 panel.appendChild(info);

 const bar=document.querySelector(".controls");

 bar.parentNode.insertBefore(panel,bar.nextSibling);

 function button(label,action){

  const b=document.createElement("button");

  b.type="button";
  b.textContent=label;

  b.style.cssText=
   "padding:9px 12px;border-radius:7px;border:1px solid #607e9b;background:#314d6c;color:white;cursor:pointer";

  b.onclick=action;

  panel.appendChild(b);

  return b;
 }

 const say=s=>$("status").textContent=s;

 let cooldown=0;

 // DETECTAR RECURSOS CERCANOS

 function nearest(){

  let best=null,d=37;

  for(const n of nodes){

   if(n.i!==p.island||n.wait>0)continue;

   const distance=Math.hypot(
    p.x-n.i.x-n.x,
    p.y-n.i.y-n.y
   );

   if(distance<d){

    d=distance;
    best=n;

   }
  }

  return best;
 }

 // RECOLECCION

 function collect(){

  if(cooldown>0)return;

  const n=nearest();

  if(!n)
   return say("Acercate a un recurso brillante y pulsa F.");

  cooldown=.35;

  const amount=
   n.type==="wood"?(bag.axe?4:2):
   n.type==="stone"?(bag.pick?4:2):
   (bag.pick?3:1);

  if(n.type==="gem"){

   crystals+=amount;

  }else{

   bag[n.type]+=amount;

  }

  n.wait=35;

  say("+"+amount+" "+names[n.type]);

  refresh();
 }

 // FABRICAR HERRAMIENTAS

 function craft(type,w,s){

  if(bag[type])return;

  if(bag.wood<w||bag.stone<s){

   return say(
    "Necesitas "+w+" madera y "+s+" piedra."
   );

  }

  bag.wood-=w;
  bag.stone-=s;
  bag[type]=true;

  say(
   type==="axe"?
   "Hacha fabricada.":
   "Pico fabricado."
  );

  refresh();
 }

 button("Recoger (F)",collect);

 const axe=button(
  "Hacha (3 M + 2 P)",
  ()=>craft("axe",3,2)
 );

 const pick=button(
  "Pico (2 M + 3 P)",
  ()=>craft("pick",2,3)
 );

 function refresh(){

  info.textContent=
   "Madera: "+bag.wood+
   " | Piedra: "+bag.stone;

  $("crystals").textContent=crystals;

  axe.textContent=bag.axe?
   "Hacha equipada":
   "Hacha (3 M + 2 P)";

  pick.textContent=bag.pick?
   "Pico equipado":
   "Pico (2 M + 3 P)";

  axe.disabled=bag.axe;
  pick.disabled=bag.pick;
 }

 window.addEventListener("keydown",e=>{

  if(e.key.toLowerCase()==="f"&&!e.repeat){

   collect();

  }
 });

 // REGENERACION

 const oldUpdate=update;

 update=function(dt){

  oldUpdate(dt);

  cooldown=Math.max(0,cooldown-dt);

  for(const n of nodes){

   if(n.wait>0){

    n.wait=Math.max(0,n.wait-dt);

   }
  }
 };

 // TEXTURAS PIXEL ART

 const oldDraw=draw;

 draw=function(time){

  oldDraw(time);

  ctx.save();

  ctx.setTransform(
   camera.zoom,0,0,camera.zoom,
   -Math.round(camera.x*camera.zoom),
   -Math.round(camera.y*camera.zoom)
  );

  const near=nearest();

  for(const n of nodes){

   if(n.wait>0)continue;

   const x=n.i.x+n.x;
   const y=n.i.y+n.y;

   if(
    x<camera.x-25||
    x>camera.x+W/camera.zoom+25||
    y<camera.y-25||
    y>camera.y+H/camera.zoom+25
   )continue;

   const r=(dx,dy,w,h,c)=>
    R(ctx,x+dx,y+dy,w,h,c);

   r(-10,3,20,4,"#23394d50");

   // MADERA

   if(n.type==="wood"){

    r(-9,-5,16,8,"#7b4930");
    r(-7,-8,16,6,"#a86c41");
    r(5,-8,5,6,"#edbd80");
    r(3,-2,5,5,"#d59a65");
    r(-5,-6,7,2,"#e2aa6d");

   // PIEDRA

   }else if(n.type==="stone"){

    r(-9,-2,18,6,"#536579");
    r(-7,-9,14,10,"#8a9aaf");
    r(-3,-12,8,4,"#b4c8d6");
    r(-6,-7,5,4,"#dee6ea");

   // CRISTALES

   }else{

    r(-5,-10,10,14,"#439fd0");
    r(-3,-16,6,6,"#9cf4ff");
    r(-3,-11,3,12,"#e1fdff");
    r(4,-6,5,9,"#7e7cdb");

   }

   // BRILLO ANIMADO

   const glow=Math.floor(time*3+n.x)%2;

   if(glow===0){

    r(9,-13,3,3,"#fff3bd");

   }

   // INDICADOR DE RECOLECCION

   if(n===near){

    r(-8,-29,16,13,"#16263e");

    ctx.fillStyle="#fff";
    ctx.font="bold 10px Arial";
    ctx.textAlign="center";
    ctx.textBaseline="middle";

    ctx.fillText("F",x,y-22);

   }
  }

  ctx.restore();
 };

 refresh();

 say(
  "Acercate a madera, piedra o cristales. Pulsa F para recoger."
 );

})();
// FRAGMENTED SKY - CONSTRUCCIONES
(() => {

 if(window.fsBuildings)return;

 const p=window.fsPlayer;
 const res=window.fsResources;

 if(!p||!res)return;

 const bag=res.bag;
 const buildings=[];

 window.fsBuildings=buildings;

 const types={

  house:{
   name:"Casa",
   wood:5,stone:2,gem:0
  },

  workshop:{
   name:"Taller",
   wood:5,stone:5,gem:0
  },

  storage:{
   name:"Almacen",
   wood:7,stone:3,gem:0
  },

  generator:{
   name:"Generador",
   wood:3,stone:5,gem:2
  }
 };

 const say=s=>$("status").textContent=s;

 const resourcePanel=
  document.querySelector(".controls").nextElementSibling;

 const info=resourcePanel.querySelector("strong");

 // MENU DE CONSTRUCCION

 const panel=document.createElement("div");

 panel.style.cssText=
  "margin:12px auto;padding:12px;border:1px solid #516881;border-radius:12px;background:#18283e;color:#fff;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center";

 resourcePanel.parentNode.insertBefore(
  panel,
  resourcePanel.nextSibling
 );

 const label=document.createElement("strong");

 label.textContent="Construir:";

 panel.appendChild(label);

 let choice="house";

 const buttons={};

 function refresh(){

  info.textContent=
   "Madera: "+bag.wood+
   " | Piedra: "+bag.stone;

  $("crystals").textContent=crystals;

  for(const k in buttons){

   buttons[k].style.background=
    k===choice?"#6478ad":"#314d6c";

  }
 }

 function button(text,fn){

  const b=document.createElement("button");

  b.type="button";
  b.textContent=text;

  b.style.cssText=
   "padding:9px;border:1px solid #607e9b;border-radius:7px;background:#314d6c;color:white;cursor:pointer";

  b.onclick=fn;

  panel.appendChild(b);

  return b;
 }

 for(const k in types){

  const t=types[k];

  buttons[k]=button(

   t.name+" ("+t.wood+" M, "+t.stone+" P"+
   (t.gem?", "+t.gem+" C":"")+")",

   ()=>{

    choice=k;

    refresh();

    say(
     t.name+" seleccionada. Camina a un lugar libre y pulsa B."
    );

   }
  );
 }

 // POSICION DEL EDIFICIO

 function position(){

  const dx=
   p.dir==="left"?-32:
   p.dir==="right"?32:0;

  const dy=
   p.dir==="up"?-32:
   p.dir==="down"?32:0;

  return {
   i:p.island,
   x:p.x+dx-p.island.x,
   y:p.y+dy-p.island.y
  };
 }

 function valid(q){

  const i=q.i;

  if(!inside(i,p.x,p.y))return false;

  if(![-16,16].every(dx=>
   [-12,12].every(dy=>
    inside(i,i.x+q.x+dx,i.y+q.y+dy)
   )
  ))return false;

  if(buildings.filter(b=>b.i===i).length>=6)
   return false;

  if(buildings.some(b=>
   b.i===i&&
   Math.hypot(b.x-q.x,b.y-q.y)<40
  ))return false;

  if(res.nodes.some(n=>
   n.i===i&&
   Math.hypot(n.x-q.x,n.y-q.y)<23
  ))return false;

  if(i===home&&
   Math.hypot(q.x+i.w*.24,q.y-i.h*.02)<36
  )return false;

  return true;
 }

 // CONSTRUIR

 function build(){

  const q=position();
  const t=types[choice];

  if(!valid(q))
   return say("Busca un espacio libre dentro de la isla.");

  if(
   bag.wood<t.wood||
   bag.stone<t.stone||
   crystals<t.gem
  ){

   return say(
    "No tienes suficientes recursos para "+t.name+"."
   );

  }

  bag.wood-=t.wood;
  bag.stone-=t.stone;
  crystals-=t.gem;

  buildings.push({
   ...q,
   type:choice,
   timer:0
  });

  refresh();

  say(t.name+" construida.");
 }

 button("Construir (B)",build);

 window.addEventListener("keydown",e=>{

  if(e.key.toLowerCase()==="b"&&!e.repeat){

   build();

  }
 });

 // FUNCIONES DE LOS EDIFICIOS

 const oldUpdate=update;

 update=function(dt){

  oldUpdate(dt);

  let extra=0;
  let changed=false;

  for(const b of buildings){

   // CASA

   if(
    b.type==="house"&&
    b.i===p.island&&
    Math.hypot(
     p.x-b.i.x-b.x,
     p.y-b.i.y-b.y
    )<65
   ){

    extra+=2;

   }

   // GENERADOR

   if(b.type==="generator"){

    extra+=1.5;

   }

   // PRODUCCION

   if(
    b.type==="storage"||
    b.type==="workshop"
   ){

    b.timer+=dt;

    if(b.timer>=25){

     b.timer-=25;

     bag[
      b.type==="storage"?"wood":"stone"
     ]++;

     changed=true;

    }
   }
  }

  if(extra>0){

   energy=Math.min(
    100,
    energy+Math.min(6,extra)*dt
   );

   $("energy").textContent=Math.floor(energy);
  }

  if(changed)refresh();
 };

 // TEXTURAS PIXEL ART

 const oldDraw=draw;

 draw=function(time){

  oldDraw(time);

  ctx.save();

  ctx.setTransform(

   camera.zoom,0,0,camera.zoom,

   -Math.round(camera.x*camera.zoom),
   -Math.round(camera.y*camera.zoom)

  );

  for(const b of buildings){

   const x=b.i.x+b.x;
   const y=b.i.y+b.y;

   if(
    x<camera.x-45||
    x>camera.x+W/camera.zoom+45||
    y<camera.y-45||
    y>camera.y+H/camera.zoom+45
   )continue;

   const r=(dx,dy,w,h,c)=>
    R(ctx,x+dx,y+dy,w,h,c);
if(window.fsArt){
 window.fsArt.building(b,x,y,time);
 continue;
}
   r(-18,7,36,7,"#28384455");

   // CASA

   if(b.type==="house"){

    r(-15,-14,30,25,"#d0ab78");
    r(-16,9,32,4,"#795943");

    for(let n=0;n<6;n++){

     r(
      -3-n*3,-32+n*3,
      6+n*6,4,"#ac6251"
     );

    }

    r(-18,-14,36,4,"#78483f");
    r(-4,-1,8,12,"#5c4436");
    r(-12,-9,6,6,"#9fe4eb");
    r(8,-9,6,6,"#9fe4eb");

   // TALLER

   }else if(b.type==="workshop"){

    r(-16,-18,32,29,"#8b7b69");
    r(-19,-22,38,7,"#526b7b");
    r(7,-35,8,14,"#604d49");

    r(-11,-8,22,19,"#4b4846");
    r(-6,-4,12,7,"#f2b869");

    // Humo animado

    r(
     -4,-27-(time*8)%12,
     5,4,"#b6c8d080"
    );

   // ALMACEN

   }else if(b.type==="storage"){

    r(-17,-15,34,27,"#91724c");
    r(-19,-20,38,6,"#c1a16e");

    r(-15,-11,13,11,"#d1af75");
    r(1,-11,14,11,"#d1af75");

    r(-15,2,13,8,"#b58b59");
    r(1,2,14,8,"#b58b59");

    r(-1,-11,2,21,"#594d40");

   // GENERADOR DE ENERGIA

   }else{

    r(-16,3,32,10,"#52667b");
    r(-11,-14,22,19,"#758fab");

    r(-4,-26,8,19,"#adf4ff");
    r(-9,-19,18,10,"#59b8d6");

    r(
     -3,-16,6,9,
     Math.floor(time*4)%2?
     "#e1ffff":"#8be4f7"
    );

    r(-13,-4,4,5,"#e3bd76");
    r(9,-4,4,5,"#e3bd76");

   }
  }

  ctx.restore();
 };

 refresh();

 say(
  "Elige una construccion y pulsa B para colocarla delante del explorador."
 );

})();
// FRAGMENTED SKY - FAUNA Y DIARIO
(() => {

 if(window.fsFauna)return;

 const p=window.fsPlayer;

 if(!p)return;

 const fauna=[];
 const seen=new Set();

 window.fsFauna={fauna,seen};

 // ESPECIES ORIGINALES

 const species={

  green:{
   name:"Mushin",
   body:"#83b968",
   light:"#c2e5a0",
   dark:"#416c54",
   kind:0
  },

  violet:{
   name:"Zorrito astral",
   body:"#9a79c7",
   light:"#e1bbf6",
   dark:"#594778",
   kind:1
  },

  water:{
   name:"Nubolote",
   body:"#59bcc0",
   light:"#a6f0e4",
   dark:"#316e84",
   kind:2
  },

  gold:{
   name:"Escarabajo solar",
   body:"#d3a147",
   light:"#ffe6a0",
   dark:"#8a6036",
   kind:3
  },

  ice:{
   name:"Liebre de escarcha",
   body:"#b9dae7",
   light:"#f6ffff",
   dark:"#698eac",
   kind:0
  },

  bird:{
   name:"Alaviento",
   body:"#7eabdb",
   light:"#dbefff",
   dark:"#445b8c",
   kind:4
  },

  moth:{
   name:"Polilla de luz",
   body:"#e4c275",
   light:"#fff1b8",
   dark:"#a27a55",
   kind:5
  }
 };

 // RUTAS SEGURAS

 function safe(a,x,y){

  if(!inside(a.i,a.i.x+x,a.i.y+y))
   return false;

  return !(window.fsBuildings||[]).some(b=>
   b.i===a.i&&
   Math.hypot(b.x-x,b.y-y)<24
  );
 }

 function waypoint(a){

  for(let n=0;n<24;n++){

   const x=(Math.random()-.5)*a.i.w*.78;
   const y=(Math.random()-.5)*a.i.h*.7;

   if(safe(a,x,y)){

    a.tx=x;
    a.ty=y;

    return;
   }
  }

  a.tx=a.x;
  a.ty=a.y;
 }

 // GENERAR CRIATURAS

 for(const i of islands){

  for(let n=0;n<2;n++){

   const a={

    i,
    type:i.biome,

    x:(n-.5)*i.w*.35,
    y:0,

    dir:1,
    wait:0,
    speed:18+n*7,

    moving:false,

    phase:Math.random()*6.28,

    fly:false
   };

   waypoint(a);

   fauna.push(a);
  }

  fauna.push({

   i,

   type:fauna.length%2?
    "moth":"bird",

   x:0,
   y:0,
   dir:1,

   phase:Math.random()*6.28,

   fly:true,
   moving:true

  });
 }

 // TEXTURAS OPTIMIZADAS

 const sprites={};

 for(const type in species){

  const s=species[type];

  sprites[type]=[0,1].map(frame=>{

   const img=document.createElement("canvas");

   img.width=28;
   img.height=24;

   const c=img.getContext("2d");

   const r=(x,y,w,h,color)=>
    R(c,x,y,w,h,color);

   if(s.kind<=3){

    // CUERPO Y PATAS

    r(5,11,17,9,s.dark);
    r(6,9,15,9,s.body);
    r(9,9,9,3,s.light);

    r(18,8,8,9,s.body);
    r(23,11,2,2,"#26344b");
    r(24,14,3,2,s.light);

    r(7,19-frame*2,4,4,s.dark);
    r(18,19+frame,4,3,s.dark);

    if(s.kind===0){

     // LIEBRES

     r(19,1,3,9,s.light);
     r(23,2,3,7,s.body);
     r(2,12,5,5,s.light);

    }else if(s.kind===1){

     // ZORRITO

     r(19,4,3,6,s.dark);
     r(24,4,3,6,s.dark);
     r(0,7,7,9,s.body);
     r(0,7,3,4,s.light);

    }else if(s.kind===2){

     // NUBOLOTE

     r(17,5,3,5,"#ed9bc1");
     r(24,5,3,5,"#ed9bc1");
     r(2,10,7,4,s.light);
     r(8,17,4,3,s.light);

    }else{

     // ESCARABAJO

     r(7,9,13,10,s.light);
     r(13,9,2,10,s.dark);
     r(19,5,2,5,s.dark);
     r(24,5,2,5,s.dark);

    }

   }else if(s.kind===4){

    // AVE VOLADORA

    r(8,11,16,7,s.body);
    r(18,8,7,8,s.light);

    r(24,11,4,3,"#eac475");
    r(22,10,2,2,"#28374b");

    r(3,12,6,3,s.dark);

    r(9,frame?15:2,11,9,s.dark);
    r(11,frame?16:3,7,5,s.light);

   }else{

    // POLILLA

    r(12,5,4,15,s.dark);

    r(frame?5:2,4,10,9,s.body);
    r(frame?13:16,4,10,9,s.body);

    r(frame?7:4,6,5,5,s.light);
    r(frame?15:19,6,5,5,s.light);

    r(7,13,6,5,s.light);
    r(15,13,6,5,s.light);

   }

   return img;
  });
 }

 // DIARIO DE CRIATURAS

 const diary=document.createElement("button");

 diary.type="button";

 diary.style.cssText=
  "margin:8px;padding:9px 14px;border:1px solid #607e9b;border-radius:8px;background:#314d6c;color:white";

 diary.textContent="Diario: 0/7";

 document.querySelector(".controls")
 .appendChild(diary);

 diary.onclick=()=>{

  $("status").textContent=seen.size?

   [...seen].map(k=>species[k].name).join(" · "):

   "Acercate a una criatura y pulsa G para estudiarla.";

 };

 function study(){

  let best=null;
  let d=65;

  for(const a of fauna){

   const distance=Math.hypot(
    p.x-a.i.x-a.x,
    p.y-a.i.y-a.y
   );

   if(distance<d){

    d=distance;
    best=a;

   }
  }

  if(!best){

   return $("status").textContent=
    "Acercate a una criatura.";

  }

  seen.add(best.type);

  diary.textContent="Diario: "+seen.size+"/7";

  $("status").textContent=
   "Especie descubierta: "+
   species[best.type].name;
 }

 const inspect=document.createElement("button");

 inspect.type="button";
 inspect.textContent="Estudiar (G)";
 inspect.onclick=study;

 inspect.style.cssText=diary.style.cssText;

 document.querySelector(".controls")
 .appendChild(inspect);

 window.addEventListener("keydown",e=>{

  if(e.key.toLowerCase()==="g"&&!e.repeat){

   study();

  }
 });

 // INTELIGENCIA Y MOVIMIENTO

 let clock=0;

 const oldUpdate=update;

 update=function(dt){

  oldUpdate(dt);

  clock+=dt;

  for(const a of fauna){

   if(a.fly){

    const t=clock*.43+a.phase;

    a.x=Math.cos(t)*(a.i.w*.56+20);
    a.y=Math.sin(t)*a.i.h*.65-24;

    a.dir=Math.sin(t)>0?-1:1;

    continue;
   }

   if(a.wait>0){

    a.wait-=dt;
    a.moving=false;

    continue;
   }

   const dx=a.tx-a.x;
   const dy=a.ty-a.y;

   const d=Math.hypot(dx,dy);

   if(d<3){

    waypoint(a);

    a.wait=.5+Math.random()*2;
    a.moving=false;

    continue;
   }

   const step=Math.min(d,a.speed*dt);

   const x=a.x+dx/d*step;
   const y=a.y+dy/d*step;

   if(
    safe(a,x,y)||
    (!safe(a,a.x,a.y)&&
     inside(a.i,a.i.x+x,a.i.y+y))
   ){

    a.x=x;
    a.y=y;

    a.moving=true;

    if(Math.abs(dx)>.1)
     a.dir=dx>0?1:-1;

   }else{

    waypoint(a);

    a.wait=.3;
    a.moving=false;

   }
  }
 };

 // ANIMACIONES DE LAS CRIATURAS

 const oldDraw=draw;

 draw=function(time){

  oldDraw(time);

  ctx.save();

  ctx.setTransform(
   camera.zoom,0,0,camera.zoom,
   -Math.round(camera.x*camera.zoom),
   -Math.round(camera.y*camera.zoom)
  );

  for(const a of fauna){

   const x=a.i.x+a.x;
   const y=a.i.y+a.y;

   if(
    x<camera.x-35||
    x>camera.x+W/camera.zoom+35||
    y<camera.y-60||
    y>camera.y+H/camera.zoom+35
   )continue;

   const frame=a.moving?

    Math.floor(
     time*(a.fly?8:5)+a.phase
    )%2:0;

   const lift=a.fly?

    12+Math.sin(time*3+a.phase)*5:

    frame*2;

   if(!a.fly){

    R(
     ctx,x-8,y-2,16,3,
     "#24354840"
    );

   }

   ctx.save();

   ctx.translate(
    Math.round(x),
    Math.round(y-lift)
   );

   ctx.scale(a.dir,1);

   ctx.drawImage(
    sprites[a.type][frame],
    -14,-23
   );

   ctx.restore();
  }

  ctx.restore();
 };

})();
// FRAGMENTED SKY - DIA, NOCHE Y CLIMA
(() => {

 if(window.fsWeather)return;

 const p=window.fsPlayer;

 if(!p)return;

 const weather=window.fsWeather={

  minutes:480,
  elapsed:0,
  kind:"Despejado",
  intensity:0

 };

 // COLORES DEL CIELO

 const palette=[

  [0,[25,24,59],[63,58,105]],

  [5,[45,56,104],[177,116,133]],

  [7,[83,142,190],[195,226,224]],

  [12,[68,135,193],[195,230,222]],

  [17,[86,101,158],[247,182,135]],

  [19,[48,45,91],[131,98,130]],

  [24,[25,24,59],[63,58,105]]

 ];

 // PARTICULAS OPTIMIZADAS

 const dots=Array.from(
  {length:60},(_,n)=>({

   x:rand(901,n*3)*W,

   y:rand(902,n*3+1)*H,

   speed:40+rand(903,n*3+2)*200

  })
 );

 const stars=Array.from(
  {length:50},(_,n)=>({

   x:rand(911,n)*W,

   y:rand(912,n)*H*.65,

   size:n%7===0?3:2

  })
 );

 // RELOJ

 const status=document.createElement("span");

 status.style.cssText=
  "padding:8px 12px;border:1px solid #516881;border-radius:8px;color:#e0efff;background:#18283e;font-size:14px";

 document.querySelector(".controls")
 .appendChild(status);

 let nextPaint=0;
 let lastText="";

 function mix(a,b,t){

  return "rgb("+a.map(
   (v,j)=>Math.round(v+(b[j]-v)*t)
  ).join(",")+")";
 }

 // DIBUJAR EL CIELO

 function paintSky(){

  const h=weather.minutes/60;

  let j=0;

  while(
   j<palette.length-2&&
   h>=palette[j+1][0]
  )j++;

  const a=palette[j];
  const b=palette[j+1];

  const t=(h-a[0])/(b[0]-a[0]);

  const c=sky.getContext("2d");

  const grad=c.createLinearGradient(0,0,0,H);

  grad.addColorStop(0,mix(a[1],b[1],t));
  grad.addColorStop(1,mix(a[2],b[2],t));

  c.fillStyle=grad;

  c.fillRect(0,0,W,H);

  // ESTRELLAS

  const daylight=Math.max(
   0,
   Math.sin((h-6)/12*Math.PI)
  );

  const night=1-Math.min(1,daylight*2);

  c.globalAlpha=night*.8;

  for(const s of stars){

   R(c,s.x,s.y,s.size,s.size,"#e4e9ff");

  }

  c.globalAlpha=1;

  // SOL

  if(h>=6&&h<18){

   const f=(h-6)/12;

   const x=55+f*(W-110);

   const y=
    H*.70-Math.sin(f*Math.PI)*H*.57;

   R(c,x-23,y-23,46,46,"#fff1bb");

   R(c,x-19,y-19,38,38,"#ffe397");

  }else{

   // LUNA

   const f=((h+6)%24)/12;

   const x=55+f*(W-110);

   const y=
    H*.70-Math.sin(f*Math.PI)*H*.57;

   R(c,x-18,y-18,36,36,"#e0e8f9");

   R(c,x-12,y-9,7,7,"#c0c9e2");

   R(c,x+5,y+5,6,6,"#c0c9e2");

  }
 }

 // CLIMA SEGUN EL BIOMA

 function forecast(){

  const phase=
   Math.floor(weather.elapsed/28)%4;

  if(phase===0||phase===2)
   return "Despejado";

  const biome=p.island.biome;

  if(biome==="ice")
   return "Nieve";

  if(biome==="gold")
   return "Polvo dorado";

  if(biome==="violet")
   return "Bruma astral";

  return phase===3?
   "Tormenta":"Lluvia";

 }

 // ACTUALIZAR EL TIEMPO

 const oldUpdate=update;

 update=function(dt){

  oldUpdate(dt);

  weather.elapsed+=dt;

  weather.minutes=
   (weather.minutes+dt*8)%1440;

  const wanted=forecast();

  // TRANSICIONES SUAVES

  if(wanted!==weather.kind){

   weather.intensity=Math.max(
    0,
    weather.intensity-dt*1.7
   );

   if(weather.intensity===0){

    weather.kind=wanted;

   }

  }else{

   weather.intensity=Math.min(
    1,
    weather.intensity+dt*.6
   );

  }

  const h=Math.floor(weather.minutes/60);

  const m=Math.floor(weather.minutes%60);

  const label=

   String(h).padStart(2,"0")+":"+

   String(m).padStart(2,"0")+

   " · "+weather.kind;

  if(label!==lastText){

   status.textContent=label;

   lastText=label;

  }

  nextPaint-=dt;

  if(nextPaint<=0){

   paintSky();

   nextPaint=.75;

  }
 };

 // EFECTOS AMBIENTALES

 const oldDraw=draw;

 draw=function(time){

  oldDraw(time);

  ctx.save();

  ctx.setTransform(1,0,0,1,0,0);

  const h=weather.minutes/60;

  const sun=Math.max(
   0,
   Math.sin((h-6)/12*Math.PI)
  );

  const darkness=
   (1-Math.min(1,sun*2))*.32;

  ctx.globalAlpha=darkness;

  ctx.fillStyle="#202447";

  ctx.fillRect(0,0,W,H);

  ctx.globalAlpha=1;

  const k=weather.kind;

  const n=weather.intensity;

  if(k!=="Despejado"){

   ctx.globalAlpha=
    n*(k==="Tormenta"?.22:.10);

   ctx.fillStyle=

    k==="Polvo dorado"?"#dfb86f":

    k==="Bruma astral"?"#b49ce4":

    "#57718f";

   ctx.fillRect(0,0,W,H);

   ctx.globalAlpha=n*.78;

   const rain=
    k==="Lluvia"||k==="Tormenta";

   for(const d of dots){

    const speed=
     rain?d.speed+140:d.speed*.20;

    const shift=

     rain?time*85:

     Math.sin(time+d.x)*12;

    const x=((d.x+shift)%W+W)%W;

    const y=((d.y+time*speed)%H+H)%H;

    if(rain){

     R(
      ctx,x,y,2,
      k==="Tormenta"?19:12,
      "#cde9f4"
     );

    }else{

     R(
      ctx,x,y,3,3,

      k==="Nieve"?"#f5ffff":

      k==="Polvo dorado"?"#f3d48b":

      "#d9c4ff"
     );

    }
   }
  }

  ctx.restore();

 };

 paintSky();

})();
// FRAGMENTED SKY - EL CORAZON DEL CIELO

(() => {

 if(window.fsQuest)return;

 const p=window.fsPlayer;
 const res=window.fsResources;

 if(!p||!res)return;

 const q=window.fsQuest={

  stage:0,

  visited:new Set(["home",p.island.id]),

  found:new Set(),

  treasures:new Set(),

  restored:false,
  faunaReward:false,
  done:false

 };

 // OBJETOS SECRETOS

 const objects=[

  {
   id:"luna",
   island:"moon",
   name:"Fragmento lunar",
   type:"relic",
   x:-.18,y:.04
  },

  {
   id:"hielo",
   island:"frost",
   name:"Fragmento de escarcha",
   type:"relic",
   x:-.18,y:.04
  },

  {
   id:"viento",
   island:"ruins",
   name:"Fragmento del viento",
   type:"relic",
   x:-.22,y:.04
  },

  {
   id:"ambar",
   island:"amber",
   name:"Cofre de ambar",
   type:"chest",
   x:.06,y:.20
  },

  {
   id:"cascada",
   island:"falls",
   name:"Cofre de la cascada",
   type:"chest",
   x:-.12,y:.18
  },

  {
   id:"horizonte",
   island:"last",
   name:"Cofre del horizonte",
   type:"chest",
   x:.08,y:.21
  },

  {
   id:"corazon",
   island:"sky",
   name:"Corazon del cielo",
   type:"altar",
   x:-.22,y:.04
  }

 ].map(o=>({

  ...o,

  i:islands.find(i=>i.id===o.island)

 })).filter(o=>o.i);

 // MISIONES PRINCIPALES

 const tasks=[

  {
   name:"Primer vuelo",

   desc:()=>
    "Construye un puente y visita otra isla.",

   ok:()=>
    (window.fsBridges||[]).length>0&&
    q.visited.size>=2,

   reward:2
  },

  {
   name:"Manos de artesano",

   desc:()=>
    "Fabrica un hacha o un pico.",

   ok:()=>
    res.bag.axe||res.bag.pick,

   reward:3
  },

  {
   name:"Un nuevo hogar",

   desc:()=>
    "Construye tu primer edificio.",

   ok:()=>
    (window.fsBuildings||[]).length>0,

   reward:4
  },

  {
   name:"Los tres fragmentos",

   desc:()=>
    "Investiga Luna quebrada, Corona de hielo y Ruinas del viento. "+
    q.found.size+"/3",

   ok:()=>q.found.size===3,

   reward:8
  },

  {
   name:"El Corazon del cielo",

   desc:()=>
    "Viaja al Santuario celeste y restaura el altar con T.",

   ok:()=>q.restored,

   reward:15
  }
 ];

 const say=s=>$("status").textContent=s;

 // PANEL DE MISIONES

 const bar=document.querySelector(".controls");

 const box=document.createElement("div");

 box.style.cssText=
  "margin:12px auto;padding:14px;border:1px solid #6474a1;border-radius:12px;background:#19283e;color:#edf5ff;text-align:left;line-height:1.6";

 bar.parentNode.insertBefore(box,bar);

 const title=document.createElement("strong");
 const details=document.createElement("div");
 const counters=document.createElement("small");

 box.appendChild(title);
 box.appendChild(details);
 box.appendChild(counters);

 let last="";

 function refresh(){

  const task=tasks[q.stage];

  const label=task?

   "Mision "+(q.stage+1)+"/5 · "+task.name:

   "Historia completada";

  const text=task?

   task.desc():

   "El Corazon del cielo vuelve a brillar. Sigue explorando las islas.";

  const counts=

   "Islas visitadas: "+q.visited.size+"/9"+

   " | Tesoros: "+q.treasures.size+"/3"+

   " | Reliquias: "+q.found.size+"/3";

  if(label+text+counts!==last){

   title.textContent=label;

   details.textContent=text;

   counters.textContent=counts;

   last=label+text+counts;

  }
 }

 function reward(n){

  crystals+=n;

  $("crystals").textContent=crystals;

 }

 // DETECTAR OBJETOS

 function visible(o){

  return o.type==="relic"?
   !q.found.has(o.id):

   o.type==="chest"?
   !q.treasures.has(o.id):

   !q.restored;
 }

 function nearest(){

  let near=null;

  let d=42;

  for(const o of objects){

   if(o.i!==p.island||!visible(o))
    continue;

   const distance=Math.hypot(

    p.x-o.i.x-o.i.w*o.x,

    p.y-o.i.y-o.i.h*o.y

   );

   if(distance<d){

    d=distance;

    near=o;

   }
  }

  return near;

 }

 // INVESTIGAR RELIQUIAS Y TESOROS

 function interact(){

  const o=nearest();

  if(!o){

   return say(
    "Acercate a una reliquia, cofre o altar y pulsa T."
   );

  }

  if(o.type==="relic"){

   q.found.add(o.id);

   say("Reliquia recuperada: "+o.name);

  }else if(o.type==="chest"){

   q.treasures.add(o.id);

   reward(5);

   say(o.name+" abierto. +5 cristales.");

  }else{

   if(q.stage<4||q.found.size<3){

    return say(
     "El altar necesita los tres fragmentos y las misiones anteriores."
    );

   }

   q.restored=true;

   say(
    "El Corazon del cielo ha sido restaurado."
   );

  }

  refresh();

 }

 const btn=document.createElement("button");

 btn.type="button";

 btn.textContent="Investigar (T)";

 btn.onclick=interact;

 btn.style.cssText=
  "padding:9px 12px;border-radius:8px;border:1px solid #607e9b;background:#314d6c;color:white";

 bar.appendChild(btn);

 window.addEventListener("keydown",e=>{

  if(e.key.toLowerCase()==="t"&&!e.repeat){

   interact();

  }
 });

 // PROGRESO AUTOMATICO

 const oldUpdate=update;

 update=function(dt){

  oldUpdate(dt);

  if(inside(p.island,p.x,p.y)){

   q.visited.add(p.island.id);

  }

  let count=0;

  while(

   q.stage<tasks.length&&

   tasks[q.stage].ok()

  ){

   count+=tasks[q.stage].reward;

   q.stage++;

  }

  if(count){

   reward(count);

   q.done=q.stage===tasks.length;

   say(q.done?

    "¡Historia completada! +"+count+" cristales":

    "Mision completada. +"+count+" cristales."

   );

  }

  // RECOMPENSA DEL DIARIO

  if(

   !q.faunaReward&&

   window.fsFauna?.seen.size===7

  ){

   q.faunaReward=true;

   reward(8);

   say("Diario completo. +8 cristales.");

  }

  refresh();

 };

 // TEXTURAS DE RELIQUIAS Y COFRES

 const oldDraw=draw;

 draw=function(time){

  oldDraw(time);

  ctx.save();

  ctx.setTransform(

   camera.zoom,0,0,camera.zoom,

   -Math.round(camera.x*camera.zoom),

   -Math.round(camera.y*camera.zoom)

  );

  const near=nearest();

  for(const o of objects){

   if(!visible(o))continue;

   const x=o.i.x+o.i.w*o.x;

   const y=o.i.y+o.i.h*o.y;

   if(

    x<camera.x-30||

    x>camera.x+W/camera.zoom+30||

    y<camera.y-50||

    y>camera.y+H/camera.zoom+30

   )continue;

   const r=(dx,dy,w,h,c)=>

    R(ctx,x+dx,y+dy,w,h,c);

   if(o.type==="chest"){

    r(-12,-10,24,13,"#76503a");

    r(-10,-14,20,6,"#bd8d51");

    r(-12,-6,24,3,"#e8c77a");

    r(-3,-5,6,6,"#ffdd80");

   }else{

    const f=Math.round(
     Math.sin(time*3)*3
    );

    const color=

     o.type==="altar"?

     "#bfa0ff":

     "#86deee";

    r(-12,1,24,5,"#53677c");

    r(-8,-5,16,6,"#a0b7c8");

    r(-6,-22+f,12,14,color);

    r(-3,-27+f,6,5,"#e9ffff");

    r(-3,-20+f,3,11,"#fff9dc");

   }

   // INDICADOR DE INTERACCION

   if(o===near){

    r(-8,-40,16,13,"#17283f");

    ctx.fillStyle="#fff";

    ctx.font="bold 10px Arial";

    ctx.textAlign="center";

    ctx.textBaseline="middle";

    ctx.fillText("T",x,y-33);

   }
  }

  ctx.restore();

 };

 refresh();

 say(
  "Una antigua fuerza separo las islas. Recupera los tres fragmentos del cielo."
 );

})();
// FRAGMENTED SKY - MENU PRINCIPAL

(() => {

 if(window.fsMenu)return;

 const menu=window.fsMenu={

  paused:true,
  started:false,
  low:false

 };

 const bar=document.querySelector(".controls");

 // ESTILO DEL MENU

 const style=document.createElement("style");

 style.textContent=[

  "#fs-menu{box-sizing:border-box;width:min(520px,calc(100% - 24px));max-height:90vh;overflow:auto;padding:0;border:1px solid #8092ba;border-radius:20px;background:#17243b;color:#edf5ff;box-shadow:0 18px 80px #101c30b0}",

  "#fs-menu::backdrop{background:#081322e0}",

  "#fs-cover{height:130px;position:relative;overflow:hidden;background:linear-gradient(#435f96,#9acbd6);display:flex;align-items:center;justify-content:center}",

  "#fs-cover:before,#fs-cover:after{content:'';position:absolute;background:#d9eef1;opacity:.8;width:120px;height:16px;left:8%;top:30%;box-shadow:14px -10px 0 -3px #e8f6f7;animation:fs-cloud 10s ease-in-out infinite alternate}",

  "#fs-cover:after{left:68%;top:65%;animation-duration:13s}",

  "@keyframes fs-cloud{to{transform:translateX(35px)}}",

  "#fs-cover canvas{position:relative;z-index:1;image-rendering:pixelated;width:210px;height:118px;object-fit:contain}",

  "#fs-menu .fs-content{padding:22px;text-align:center}",

  "#fs-menu h2{margin:0 0 8px;font-size:clamp(25px,6vw,38px);letter-spacing:2px;color:#e3f4ff}",

  "#fs-menu p{font-size:14px;color:#b9cade;margin:0 0 16px;line-height:1.5}",

  "#fs-menu button,#fs-menu a,#fs-menu select{box-sizing:border-box;display:block;width:100%;padding:12px;margin:8px 0;border:1px solid #546d95;border-radius:9px;background:#293e5d;color:#f5fbff;font-size:15px;text-decoration:none;text-align:center;cursor:pointer}",

  "#fs-menu button.fs-primary{background:#86cddd;color:#142c41;font-weight:bold;border-color:#bce8f1}",

  "#fs-menu button:hover,#fs-menu a:hover{background:#46668a;color:white}",

  "#fs-menu label{display:block;text-align:left;color:#d1e1f4;margin:12px 0 4px;font-size:14px}",

  "#fs-menu .fs-controls{text-align:left;font-size:14px;line-height:1.8;color:#d4e4fa}",

  ".controls{display:flex!important;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px}",

  ".controls button{min-height:39px;white-space:normal;padding:9px 12px}",

  ".fs-group{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:7px;padding:8px;border:1px solid #425b7b;border-radius:10px;background:#18283e}",

  ".fs-group small{color:#b5cce4;font-size:12px;flex-basis:100%;text-align:center}",

  "@media(prefers-reduced-motion:reduce){#fs-cover:before,#fs-cover:after{animation:none}}"

 ].join("\n");

 document.head.appendChild(style);

 // ORGANIZAR LOS CONTROLES

 const groups={};

 function group(name){

  const g=document.createElement("div");

  g.className="fs-group";

  const label=document.createElement("small");

  label.textContent=name;

  g.appendChild(label);

  bar.appendChild(g);

  groups[name]=g;

  return g;
 }

 const original=[...bar.children];

 const cameraGroup=group("Camara");

 const travelGroup=group("Exploracion");

 const worldGroup=group("Mundo");

 for(const el of original){

  const t=el.textContent.toLowerCase();

  if(

   ["minus","plus","center"].includes(el.id)||

   t.includes("zoom")||

   t==="centrar"

  ){

   cameraGroup.appendChild(el);

  }else if(

   t.includes("mover isla")||

   t.includes("conectar")||

   t.includes("cruzar")

  ){

   travelGroup.appendChild(el);

  }else{

   worldGroup.appendChild(el);

  }
 }

 const pause=document.createElement("button");

 pause.type="button";

 pause.textContent="Menu (Esc)";

 pause.onclick=()=>open("main");

 bar.insertBefore(pause,bar.firstChild);

 // CREAR MENU PRINCIPAL

 const dialog=document.createElement("dialog");

 dialog.id="fs-menu";

 const cover=document.createElement("div");

 cover.id="fs-cover";

 const art=document.createElement("canvas");

 art.width=180;
 art.height=100;

 cover.appendChild(art);

 const c=art.getContext("2d");

 const i=home;

 c.imageSmoothingEnabled=false;

 c.drawImage(

  i.sprite,

  0,0,

  i.sprite.width,i.sprite.height,

  21,4,138,92

 );

 dialog.appendChild(cover);

 const content=document.createElement("div");

 content.className="fs-content";

 dialog.appendChild(content);

 document.body.appendChild(dialog);

 // COMPONENTES

 function el(tag,text){

  const e=document.createElement(tag);

  e.textContent=text;

  content.appendChild(e);

  return e;

 }

 function button(text,fn,primary=false){

  const b=el("button",text);

  b.type="button";

  if(primary)b.className="fs-primary";

  b.onclick=fn;

  return b;

 }

 function clear(){

  content.replaceChildren();

 }

 // CONTINUAR PARTIDA

 function resume(){

  menu.started=true;

  menu.paused=false;

  keys.clear();

  if(dialog.open)dialog.close();

 }

 // PANTALLA COMPLETA

 async function fullscreen(){

  try{

   if(document.fullscreenElement){

    await document.exitFullscreen();

   }else{

    await document.documentElement.requestFullscreen();

   }

  }catch(e){

   $("status").textContent=
    "Pantalla completa no disponible.";

  }
 }

 let screen="main";

 // PANTALLAS DEL MENU

 function render(){

  clear();

  if(screen==="main"){

   el("h2","FRAGMENTED SKY");

   el("p",
    "Reconecta las islas y restaura el Corazon del Cielo."
   );

   button(

    menu.started?

    "Continuar":

    "Comenzar aventura",

    resume,true

   );

   button("Configuracion",()=>{

    screen="settings";

    render();

   });

   button("Controles",()=>{

    screen="help";

    render();

   });

   const link=el(
    "a","Volver a Nexus Games"
   );

   link.href="../index.html";

  }else if(screen==="settings"){

   el("h2","Configuracion");

   el("label","Calidad grafica");

   const select=el("select","");

   for(const [value,name] of [

    ["normal","Normal · 30 FPS objetivo"],

    ["low","Economica · 15 FPS objetivo"]

   ]){

    const option=document.createElement("option");

    option.value=value;

    option.textContent=name;

    select.appendChild(option);

   }

   select.value=menu.low?"low":"normal";

   select.onchange=()=>

    menu.low=select.value==="low";

   button(
    "Pantalla completa",
    fullscreen
   );

   el("p",

    "El modo economico dibuja menos fotogramas sin cambiar la velocidad del personaje."

   );

   button("Volver",()=>{

    screen="main";

    render();

   },true);

  }else{

   el("h2","Controles");

   const list=el("div","");

   list.className="fs-controls";

   list.textContent=

    "WASD / Flechas: caminar · Shift: mover camara · E: cruzar · F: recoger · B: construir · G: estudiar · T: investigar · Esc: pausa";

   button("Volver",()=>{

    screen="main";

    render();

   },true);

  }
 }

 function open(page){

  menu.paused=true;

  keys.clear();

  screen=page;

  render();

  if(!dialog.open)dialog.showModal();

 }

 dialog.addEventListener("cancel",e=>{

  e.preventDefault();

  if(screen!=="main"){

   screen="main";

   render();

  }else if(menu.started){

   resume();

  }
 });

 // TECLA ESCAPE

 window.addEventListener("keydown",e=>{

  if(e.key==="Escape"){

   e.preventDefault();

   e.stopImmediatePropagation();

   if(!menu.paused){

    open("main");

   }else if(screen!=="main"){

    screen="main";

    render();

   }else if(menu.started){

    resume();

   }

   return;
  }

  if(menu.paused){

   e.stopImmediatePropagation();

   if(![

    "Tab","Enter"," ",

    "ArrowUp","ArrowDown",

    "ArrowLeft","ArrowRight"

   ].includes(e.key)){

    e.preventDefault();

   }
  }

 },true);

 // PAUSA REAL DEL MUNDO

 const oldUpdate=update;

 update=function(dt){

  if(!menu.paused){

   oldUpdate(dt);

  }
 };

 // OPTIMIZACION DE RENDIMIENTO

 const oldDraw=draw;

 let lastTime=0;

 let visualTime=0;

 let lastPaint=-10;

 let first=true;

 draw=function(time){

  const dt=Math.min(
   .1,
   Math.max(0,time-lastTime)
  );

  lastTime=time;

  if(menu.paused&&!first)return;

  if(!menu.paused){

   visualTime+=dt;

  }

  if(

   menu.low&&

   visualTime-lastPaint<.064&&

   !first

  )return;

  lastPaint=visualTime;

  first=false;

  oldDraw(visualTime);

 };

 open("main");

})();
// FRAGMENTED SKY - MOVIMIENTO LIBRE Y CAIDAS

(() => {

 if(window.fsMovement)return;

 const p=window.fsPlayer;

 const bridges=window.fsBridges;

 if(!p||!bridges)return;

 const movement=window.fsMovement={

  falling:false

 };

 let fallTime=0;

 let shift=false;

 const say=s=>$("status").textContent=s;

 function guide(){

  say(
   "Camina por los puentes con WASD o flechas. Si caes, vuelves al refugio."
  );

 }

 // DESACTIVAR VIAJE AUTOMATICO

 window.addEventListener("keydown",e=>{

  if(e.key==="Shift")shift=true;

  if(e.key.toLowerCase()==="e"){

   e.preventDefault();

   e.stopImmediatePropagation();

   if(!window.fsMenu?.paused){

    guide();

   }
  }

  if(

   movement.falling&&

   ["f","b","g","t"].includes(
    e.key.toLowerCase()
   )

  ){

   e.preventDefault();

   e.stopImmediatePropagation();

  }

 },true);

 window.addEventListener("keyup",e=>{

  if(e.key==="Shift")shift=false;

 });

 window.addEventListener("blur",()=>{

  shift=false;

 });

 // ACTUALIZAR BOTONES

 for(const b of document.querySelectorAll(
  ".controls button"
 )){

  if(b.textContent.includes("Cruzar")){

   b.textContent="Puentes (E)";

   b.onclick=guide;

  }else if(b.textContent.includes("Conectar")){

   const oldClick=b.onclick;

   b.onclick=()=>{

    oldClick?.();

    if($("status").textContent.includes("Pulsa E")){

     guide();

    }
   };
  }
 }

 // DETECTAR SUPERFICIE DEL PUENTE

 function bridgeAt(x,y){

  for(const b of bridges){

   const dx=b.v.x-b.u.x;

   const dy=b.v.y-b.u.y;

   const length=dx*dx+dy*dy;

   const t=clamp(

    ((x-b.u.x)*dx+(y-b.u.y)*dy)/

    (length||1),

    0,1

   );

   const d=Math.hypot(

    x-b.u.x-t*dx,

    y-b.u.y-t*dy

   );

   if(d<=11&&length>0){

    return {

     b,t,dx,dy,

     length:Math.sqrt(length)

    };

   }
  }

  return null;

 }

 // CAMARA

 function follow(dt){

  const tx=p.x-W/(2*camera.zoom);

  const ty=p.y-H/(2*camera.zoom);

  camera.x+=(tx-camera.x)*Math.min(1,dt*9);

  camera.y+=(ty-camera.y)*Math.min(1,dt*9);

  boundCamera();

 }

 // REAPARECER EN LA ISLA INICIAL

 function restart(){

  p.island=home;

  selected=home;

  p.x=home.x;

  p.y=home.y+20;

  p.dir="down";

  p.moving=false;

  movement.falling=false;

  fallTime=0;

  camera.x=p.x-W/(2*camera.zoom);

  camera.y=p.y-H/(2*camera.zoom);

  boundCamera();

  keys.clear();

  say(
   "Regresaste al refugio. No perdiste recursos."
  );

 }

 // MOVIMIENTO LIBRE

 const oldUpdate=update;

 update=function(dt){

  if(window.fsMenu?.paused){

   oldUpdate(dt);

   return;

  }

  if(shift&&!movement.falling){

   oldUpdate(dt);

   return;

  }

  // Conservar los sistemas anteriores

  const saved=[...keys];

  keys.clear();

  try{

   oldUpdate(dt);

  }finally{

   for(const k of saved){

    keys.add(k);

   }
  }

  // ANIMACION DE LA CAIDA

  if(movement.falling){

   fallTime+=dt;

   p.y+=dt*(120+fallTime*360);

   p.moving=false;

   if(fallTime>=.85){

    restart();

   }

   return;

  }

  let dx=

   Number(keys.has("d")||keys.has("arrowright"))-

   Number(keys.has("a")||keys.has("arrowleft"));

  let dy=

   Number(keys.has("s")||keys.has("arrowdown"))-

   Number(keys.has("w")||keys.has("arrowup"));

  if(!dx&&!dy){

   p.moving=false;

   return;

  }

  if(dx&&dy){

   dx*=Math.SQRT1_2;

   dy*=Math.SQRT1_2;

  }

  p.dir=Math.abs(dx)>=Math.abs(dy)?

   (dx>0?"right":"left"):

   (dy>0?"down":"up");

  let x=p.x+dx*p.speed*dt;

  let y=p.y+dy*p.speed*dt;

  // CAMINAR SOBRE PUENTES

  const track=bridgeAt(p.x,p.y);

  if(track){

   const ux=track.dx/track.length;

   const uy=track.dy/track.length;

   const along=dx*ux+dy*uy;

   const t=

    track.t+

    along*p.speed*dt/track.length;

   if(

    Math.abs(along)>.55&&

    t>=0&&t<=1

   ){

    x=track.b.u.x+track.dx*t;

    y=track.b.u.y+track.dy*t;

   }
  }

  const i=islandAt(x,y);

  p.x=x;

  p.y=y;

  p.moving=true;

  // ENTRAR EN OTRA ISLA

  if(i){

   if(i!==p.island){

    p.island=i;

    selected=i;

    discovered.add(i.id);

    $("islands").textContent=discovered.size;

    say("Llegaste a "+i.name+".");

   }

  // CAER AL VACIO

  }else if(!bridgeAt(x,y)){

   movement.falling=true;

   fallTime=0;

   p.moving=false;

   say("¡Caida! Regresando al refugio...");

   return;

  }

  follow(dt);

 };

 guide();

})();
// FRAGMENTED SKY - MUSICA ORIGINAL Y SONIDOS

(() => {

 if(window.fsAudio)return;

 const settings=window.fsAudio={

  enabled:true,
  music:true,
  volume:.35

 };

 let ac=null;
 let master=null;
 let rainGain=null;
 let noise=null;

 let nextNote=0;
 let note=0;
 let stepTime=0;

 // MUSICA ORIGINAL

 const melody=[

  60,64,67,71,
  69,67,64,62,
  57,60,64,67,
  65,64,62,55

 ];

 const bass=[48,45,41,43];

 const $p=()=>window.fsPlayer;

 const musicLevel=.075;

 // SISTEMA DE AUDIO

 function start(){

  if(!settings.enabled)return;

  try{

   if(!ac){

    const Audio=

     window.AudioContext||

     window.webkitAudioContext;

    if(!Audio)return;

    ac=new Audio();

    master=ac.createGain();

    master.gain.value=settings.volume;

    master.connect(ac.destination);

    // SONIDO AMBIENTAL DE LLUVIA

    rainGain=ac.createGain();

    rainGain.gain.value=0;

    const filter=ac.createBiquadFilter();

    filter.type="lowpass";

    filter.frequency.value=750;

    rainGain.connect(filter);

    filter.connect(master);

    const buffer=ac.createBuffer(

     1,

     ac.sampleRate*2,

     ac.sampleRate

    );

    const data=buffer.getChannelData(0);

    let v=0;

    for(let n=0;n<data.length;n++){

     v=(v+Math.random()*.09-.045)*.94;

     data[n]=v*3;

    }

    noise=ac.createBufferSource();

    noise.buffer=buffer;

    noise.loop=true;

    noise.connect(rainGain);

    noise.start();

   }

   if(ac.state==="suspended"){

    ac.resume().catch(()=>{});

   }

  }catch(e){}

 }

 function volume(){

  if(master&&ac){

   master.gain.setTargetAtTime(

    settings.enabled?settings.volume:0,

    ac.currentTime,.05

   );

  }
 }

 document.addEventListener(
  "pointerdown",start,true
 );

 document.addEventListener(
  "click",start,true
 );

 window.addEventListener(
  "keydown",start,true
 );

 // GENERAR NOTAS MUSICALES

 function tone(

  midi,

  duration,

  gain,

  type="sine",

  delay=0,

  end=null

 ){

  if(

   !ac||

   ac.state!=="running"||

   !settings.enabled

  )return;

  const t=ac.currentTime+delay;

  const osc=ac.createOscillator();

  const env=ac.createGain();

  const f=440*Math.pow(2,(midi-69)/12);

  osc.type=type;

  osc.frequency.setValueAtTime(f,t);

  if(end!==null){

   osc.frequency.exponentialRampToValueAtTime(

    440*Math.pow(2,(end-69)/12),

    t+duration

   );

  }

  env.gain.setValueAtTime(.0001,t);

  env.gain.exponentialRampToValueAtTime(

   gain,t+.012

  );

  env.gain.exponentialRampToValueAtTime(

   .0001,t+duration

  );

  osc.connect(env);

  env.connect(master);

  osc.start(t);

  osc.stop(t+duration+.02);

 }

 // EFECTOS DE SONIDO

 function effect(type){

  if(type==="collect"){

   tone(76,.13,.14,"triangle");

   tone(83,.19,.11,"sine",.07);

  }else if(type==="build"){

   tone(48,.12,.13,"triangle");

   tone(55,.16,.12,"triangle",.10);

   tone(60,.25,.12,"sine",.20);

  }else if(type==="quest"){

   [67,71,74,79].forEach((n,i)=>

    tone(n,.28,.13,"triangle",i*.1)

   );

  }else if(type==="fall"){

   tone(63,.55,.13,"sine",0,34);

  }else if(type==="return"){

   tone(60,.18,.13,"sine");

   tone(72,.27,.12,"triangle",.10);

  }else if(type==="step"){

   tone(
    39+Math.random()*5,
    .065,.055,"triangle"
   );

  }
 }

 // PANEL DE AUDIO

 const bar=document.querySelector(".controls");

 const panel=document.createElement("div");

 panel.className="fs-group";

 const label=document.createElement("small");

 label.textContent="Audio";

 panel.appendChild(label);

 function button(label,fn){

  const b=document.createElement("button");

  b.type="button";

  b.textContent=label;

  b.onclick=fn;

  panel.appendChild(b);

  return b;

 }

 const sound=button("Sonido: SI",()=>{

  settings.enabled=!settings.enabled;

  start();

  volume();

  refresh();

 });

 const music=button("Musica: SI",()=>{

  settings.music=!settings.music;

  start();

  nextNote=0;

  refresh();

 });

 // CONTROL DE VOLUMEN

 const range=document.createElement("input");

 range.type="range";

 range.min=0;

 range.max=100;

 range.value=35;

 range.setAttribute("aria-label","Volumen");

 range.style.width="110px";

 range.oninput=()=>{

  settings.volume=Number(range.value)/100;

  start();

  volume();

 };

 panel.appendChild(range);

 bar.appendChild(panel);

 function refresh(){

  sound.textContent=

   "Sonido: "+(settings.enabled?"SI":"NO");

  music.textContent=

   "Musica: "+(settings.music?"SI":"NO");

  range.value=Math.round(settings.volume*100);

 }

 settings.refresh=()=>{

  refresh();

  volume();

 };

 // DETECTAR EVENTOS DEL JUEGO

 function snapshot(){

  const r=window.fsResources?.bag;

  return {

   wood:r?.wood||0,

   stone:r?.stone||0,

   crystals,

   axe:!!r?.axe,

   pick:!!r?.pick,

   built:(window.fsBuildings||[]).length,

   bridges:(window.fsBridges||[]).length,

   quest:window.fsQuest?.stage||0,

   seen:window.fsFauna?.seen.size||0,

   falling:!!window.fsMovement?.falling

  };
 }

 let before=snapshot();

 const oldUpdate=update;

 update=function(dt){

  oldUpdate(dt);

  const now=snapshot();

  const paused=!!window.fsMenu?.paused;

  if(

   !paused&&

   settings.enabled&&

   ac&&

   ac.state==="running"

  ){

   if(now.falling&&!before.falling){

    effect("fall");

   }else if(!now.falling&&before.falling){

    effect("return");

   }else if(

    now.quest>before.quest||

    now.seen>before.seen

   ){

    effect("quest");

   }else if(

    now.built>before.built||

    now.bridges>before.bridges||

    (now.axe&&!before.axe)||

    (now.pick&&!before.pick)

   ){

    effect("build");

   }else if(

    now.wood>before.wood||

    now.stone>before.stone||

    now.crystals>before.crystals

   ){

    effect("collect");

   }

   // PASOS

   stepTime-=dt;

   if(

    $p()?.moving&&

    !now.falling&&

    stepTime<=0

   ){

    effect("step");

    stepTime=.32;

   }

   // MUSICA DE FONDO

   if(

    settings.music&&

    ac.currentTime>=nextNote

   ){

    tone(

     melody[note%melody.length],

     .42,

     musicLevel,

     "triangle"

    );

    if(note%4===0){

     tone(

      bass[(Math.floor(note/4))%4],

      .85,.06,"sine"

     );

    }

    note=(note+1)%melody.length;

    nextNote=ac.currentTime+.38;

   }
  }

  // AMBIENTE DE LLUVIA

  if(rainGain&&ac){

   const w=window.fsWeather;

   const wet=w&&(

    w.kind==="Lluvia"||

    w.kind==="Tormenta"

   );

   rainGain.gain.setTargetAtTime(

    !paused&&settings.enabled&&wet?

     w.intensity*.18:

     0,

    ac.currentTime,.15

   );

  }

  before=now;

 };

 refresh();

})();// FRAGMENTED SKY - ISLA CORROMPIDA

(() => {

 if(window.fsCorrupted)return;

 const i={

  id:"corrupted",

  name:"Isla Corrompida",

  x:2270,y:460,

  w:310,h:180,

  biome:"violet"

 };

 window.fsCorrupted={island:i};

 const s=document.createElement("canvas");

 s.width=i.w+70;

 s.height=i.h+195;

 const c=s.getContext("2d");

 const mx=s.width/2;

 const my=i.h/2+38;

 const r=(x,y,w,h,col)=>

  R(c,mx+x,my+y,w,h,col);

 // ROCAS CORROMPIDAS

 for(let y=0;y<132;y+=4){

  const t=y/132;

  const half=Math.max(

   4,

   Math.round(i.w*.48*(1-t)**.85/4)*4

  );

  const shift=Math.round(Math.sin(t*7)*13);

  r(
   shift-half,i.h*.2+y,
   half*2,4,"#30263f"
  );

  r(
   shift-half+5,i.h*.2+y,
   Math.max(1,half*.9),4,"#51415f"
  );

  if(y%16===0){

   r(
    shift-half+5,i.h*.2+y,
    Math.max(1,half*.6),2,"#85598c"
   );

  }
 }

 // SUPERFICIE IRREGULAR

 i.surfaceRows=[];

 for(let y=-i.h/2;y<i.h/2;y+=4){

  const t=y/(i.h/2);

  const half=Math.max(

   4,

   Math.round(

    (i.w*.49*Math.sqrt(Math.max(0,1-t*t))+

     Math.sin(t*19)*5)/4

   )*4

  );

  const shift=Math.round(Math.sin(t*9)*5);

  const left=shift-half;

  const right=shift+half;

  i.surfaceRows.push({left,right,y});

  r(left,y,right-left,5,"#302839");

  r(
   left+4,y,
   Math.max(0,right-left-8),
   4,"#51445c"
  );

 }

 i.sprite=s;

 i.offsetX=mx;

 i.offsetY=my;

 // TEXTURAS OSCURAS

 for(let n=0;n<270;n++){

  const x=(rand(723,n*2)-.5)*i.w;

  const y=(rand(723,n*2+1)-.5)*i.h;

  if(inside(i,i.x+x,i.y+y)){

   r(
    x,y,3+n%4,2,
    n%3?"#685373":"#b17aba"
   );

  }
 }

 // ARBOLES SECOS

 for(let n=0;n<7;n++){

  const x=(n-3)*32;

  const y=-48+(n%3)*12;

  r(x,y,5,24,"#211f32");

  r(x-8,y+7,8,3,"#30243a");

  r(x+4,y+2,9,4,"#30243a");

  r(x-12,y+2,5,7,"#30243a");

  r(x+12,y-2,4,6,"#30243a");

 }

 // GRIETAS LUMINOSAS

 for(let n=0;n<5;n++){

  const x=-80+n*37;

  const y=40;

  r(x,y,18,3,"#b760c8");

  r(x+15,y-5,4,8,"#b760c8");

  r(x+15,y-7,14,3,"#d58af0");

 }

 // ARCO DEL PORTAL

 r(-27,5,54,8,"#30273f");

 r(-23,-38,9,44,"#8a719e");

 r(14,-38,9,44,"#8a719e");

 r(-17,-48,34,11,"#a58ab9");

 r(-14,-37,28,42,"#211b31");

 r(-5,-53,10,7,"#e1b0f4");

 islands.push(i);

 // CONSERVAR EL GUARDADO ANTERIOR

 try{

  const key="fragmented-sky-save-v1";

  const raw=localStorage.getItem(key);

  if(raw){

   const old=JSON.parse(raw);

   const ids=islands.filter(
    v=>v!==i
   ).map(v=>v.id);

   if(

    old.version===1&&

    Array.isArray(old.islands)&&

    old.islands.length===ids.length&&

    new Set(old.islands.map(v=>v.id)).size===ids.length&&

    ids.every(id=>

     old.islands.some(v=>v.id===id)

    )

   ){

    if(!localStorage.getItem(key+"-backup-9")){

     localStorage.setItem(
      key+"-backup-9",raw
     );

    }

    old.islands.push({

     id:i.id,

     x:i.x,

     y:i.y

    });

    localStorage.setItem(

     key,

     JSON.stringify(old)

    );

   }
  }

 }catch(e){}

 // IMPEDIR QUE LA ISLA SEA MOVIDA

 window.addEventListener("pointerdown",e=>{

  if(e.target!==canvas)return;

  const mode=[...

   document.querySelectorAll(".controls button")

  ].some(b=>

   b.textContent==="Terminar movimiento"

  );

  if(!mode)return;

  const q=local(e);

  if(inside(

   i,

   camera.x+q.x/camera.zoom,

   camera.y+q.y/camera.zoom

  )){

   e.preventDefault();

   e.stopImmediatePropagation();

   $("status").textContent=

    "La Isla Corrompida esta anclada al vacio. No puede moverse.";

  }

 },true);

})();// FRAGMENTED SKY - OBSERVATORIO ASTRAL

(() => {

 if(window.fsAstral)return;

 const i={

  id:"astral",

  name:"Observatorio Astral",

  x:-3000,y:-3000,

  w:295,h:165,

  biome:"ice"

 };

 window.fsAstral={

  island:i,

  x:2520,y:175

 };

 makeIsland(i,99);

 i.surfaceRows=[];

 for(let y=-i.h/2;y<i.h/2;y+=4){

  const t=y/(i.h/2);

  const half=Math.floor(

   i.w/2*Math.sqrt(Math.max(0,1-t*t))/4

  )*4;

  i.surfaceRows.push({

   left:-half,

   right:half,

   y

  });

 }

 const c=i.sprite.getContext("2d");

 const r=(x,y,w,h,col)=>

  R(c,i.offsetX+x,i.offsetY+y,w,h,col);

 // OBSERVATORIO Y PORTAL

 r(-27,2,54,10,"#56647d");

 r(-22,-36,10,41,"#8296b0");

 r(12,-36,10,41,"#8296b0");

 r(-18,-45,36,10,"#b6cce1");

 r(-14,-35,28,37,"#283354");

 r(-5,-52,10,7,"#ffe9ac");

 r(-38,11,76,3,"#a3b9cd");

 for(let n=0;n<10;n++){

  const x=-94+n*20;

  const y=43+(n%2)*5;

  if(inside(i,i.x+x,i.y+y)){

   r(x,y,4,4,"#e3ebff");

  }
 }

 islands.push(i);

 // CONSERVAR GUARDADOS ANTERIORES

 try{

  const key="fragmented-sky-save-v1";

  const raw=localStorage.getItem(key);

  if(raw){

   const s=JSON.parse(raw);

   const ids=islands.filter(
    v=>v!==i
   ).map(v=>v.id);

   if(

    s.version===1&&

    Array.isArray(s.islands)&&

    s.islands.length===ids.length&&

    new Set(s.islands.map(v=>v.id)).size===ids.length&&

    ids.every(id=>

     s.islands.some(v=>v.id===id)

    )

   ){

    if(!localStorage.getItem(key+"-backup-10")){

     localStorage.setItem(
      key+"-backup-10",raw
     );

    }

    s.islands.push({

     id:i.id,

     x:i.x,

     y:i.y

    });

    localStorage.setItem(

     key,

     JSON.stringify(s)

    );

   }
  }

 }catch(e){}

})();
// FRAGMENTED SKY - GUARDADO AUTOMATICO

(() => {

 if(window.fsSave)return;

 const p=window.fsPlayer;

 const r=window.fsResources;

 const q=window.fsQuest;

 const f=window.fsFauna;

 const w=window.fsWeather;

 const bridges=window.fsBridges;

 const buildings=window.fsBuildings;

 const menu=window.fsMenu;

 const audio=window.fsAudio;

 if(!p||!r||!q||!bridges||!buildings)return;

 const KEY="fragmented-sky-save-v1";

 const find=id=>islands.find(i=>i.id===id);

 const finite=Number.isFinite;

 const counter=n=>Math.max(
  0,Math.floor(finite(n)?n:0)
 );

 const say=s=>$("status").textContent=s;

 // BOTON DE GUARDADO

 const bar=document.querySelector(".controls");

 const indicator=document.createElement("span");

 indicator.textContent="Sin guardar";

 indicator.style.cssText=
  "padding:8px 12px;color:#b7e2d9;font-size:13px";

 bar.appendChild(indicator);

 const btn=document.createElement("button");

 btn.type="button";

 btn.textContent="Guardar ahora";

 bar.appendChild(btn);

 let blocked=false;

 let held=false;

 let timer=0;

 const state=window.fsSave={};

 canvas.addEventListener(
  "pointerdown",()=>held=true,true
 );

 window.addEventListener(
  "pointerup",()=>held=false,true
 );

 window.addEventListener(
  "pointercancel",()=>held=false,true
 );

 window.addEventListener(
  "blur",()=>held=false
 );

 // DATOS DE LA PARTIDA

 function data(){

  const safe=inside(p.island,p.x,p.y);

  return {

   version:1,

   date:Date.now(),

   player:{

    island:p.island.id,

    x:safe?p.x:p.island.x,

    y:safe?p.y:p.island.y,

    dir:p.dir

   },

   islands:islands.map(i=>({

    id:i.id,

    x:i.x,

    y:i.y

   })),

   selected:selected?.id||p.island.id,

   discovered:[...discovered],

   crystals,

   energy,

   bag:{...r.bag},

   nodes:r.nodes.map(n=>n.wait),

   bridges:bridges.map(b=>({

    a:b.a.id,

    b:b.b.id,

    u:b.u,

    v:b.v

   })),

   buildings:buildings.map(b=>({

    id:b.i.id,

    type:b.type,

    x:b.x,

    y:b.y,

    timer:b.timer

   })),

   quest:{

    stage:q.stage,

    visited:[...q.visited],

    found:[...q.found],

    treasures:[...q.treasures],

    restored:q.restored,

    faunaReward:q.faunaReward,

    done:q.done

   },

   fauna:f?[...f.seen]:[],

   weather:w?{

    minutes:w.minutes,

    elapsed:w.elapsed,

    kind:w.kind,

    intensity:w.intensity

   }:null,

   camera:{zoom:camera.zoom},

   low:!!menu?.low,

   audio:audio?{

    enabled:audio.enabled,

    music:audio.music,

    volume:audio.volume

   }:null

  };
 }

 // GUARDAR LA PARTIDA

 function save(manual=false){

  if(blocked){

   if(manual){

    say("El guardado no esta disponible.");

   }

   return false;

  }

  if(held||window.fsMovement?.falling){

   if(manual){

    say(
     "Espera a estar en un lugar seguro para guardar."
    );

   }

   return false;

  }

  if(menu&&!menu.started)return false;

  try{

   localStorage.setItem(

    KEY,

    JSON.stringify(data())

   );

   indicator.textContent="Guardado ✓";

   if(manual){

    say("Partida guardada correctamente.");

   }

   return true;

  }catch(e){

   indicator.textContent="No se pudo guardar";

   if(manual){

    say(
     "El navegador no permite guardar la partida."
    );

   }

   return false;

  }
 }

 state.save=save;

 btn.onclick=()=>save(true);

 // COMPROBAR DATOS GUARDADOS

 function validate(s){

  const point=o=>o&&finite(o.x)&&finite(o.y);

  const array=a=>Array.isArray(a);

  return s&&s.version===1&&

   s.player&&find(s.player.island)&&

   point(s.player)&&

   array(s.islands)&&

   s.islands.length===islands.length&&

   new Set(s.islands.map(i=>i.id)).size===islands.length&&

   s.islands.every(i=>find(i.id)&&point(i))&&

   s.bag&&

   array(s.discovered)&&

   array(s.nodes)&&

   s.nodes.length===r.nodes.length&&

   array(s.bridges)&&

   s.bridges.every(b=>

    find(b.a)&&find(b.b)&&

    point(b.u)&&point(b.v)

   )&&

   array(s.buildings)&&

   s.buildings.every(b=>

    find(b.id)&&point(b)&&

    ["house","workshop","storage","generator"].includes(b.type)

   )&&

   s.quest&&

   array(s.quest.visited)&&

   array(s.quest.found)&&

   array(s.quest.treasures)&&

   array(s.fauna);

 }

 function fill(set,values,allowed){

  set.clear();

  for(const v of values){

   if(allowed(v))set.add(v);

  }
 }

 // RECUPERAR LA PARTIDA

 function load(){

  let raw;

  try{

   raw=localStorage.getItem(KEY);

  }catch(e){

   blocked=true;

   indicator.textContent="Guardado bloqueado";

   return;

  }

  if(!raw)return;

  try{

   const s=JSON.parse(raw);

   if(!validate(s))throw Error("save");

   // ISLAS

   for(const v of s.islands){

    const i=find(v.id);

    i.x=clamp(

     v.x,i.w/2,WORLD_W-i.w/2

    );

    i.y=clamp(

     v.y,i.h/2,WORLD_H-i.h/2-130

    );

   }

   // RECURSOS

   crystals=counter(s.crystals);

   energy=clamp(

    finite(s.energy)?s.energy:100,

    0,100

   );

   r.bag.wood=counter(s.bag.wood);

   r.bag.stone=counter(s.bag.stone);

   r.bag.axe=!!s.bag.axe;

   r.bag.pick=!!s.bag.pick;

   r.nodes.forEach((n,j)=>

    n.wait=clamp(

     finite(s.nodes[j])?s.nodes[j]:0,

     0,35

    )

   );

   // PUENTES

   bridges.length=0;

   for(const b of s.bridges){

    bridges.push({

     a:find(b.a),

     b:find(b.b),

     u:b.u,

     v:b.v

    });

   }

   // CONSTRUCCIONES

   buildings.length=0;

   for(const b of s.buildings){

    buildings.push({

     i:find(b.id),

     type:b.type,

     x:b.x,

     y:b.y,

     timer:clamp(

      finite(b.timer)?b.timer:0,

      0,25

     )

    });

   }

   // EXPLORADOR

   p.island=find(s.player.island);

   p.x=s.player.x;

   p.y=s.player.y;

   if(!inside(p.island,p.x,p.y)){

    p.x=p.island.x;

    p.y=p.island.y;

   }

   p.dir=

    ["up","down","left","right"].includes(s.player.dir)?

    s.player.dir:"down";

   p.moving=false;

   selected=find(s.selected)||p.island;

   fill(

    discovered,

    s.discovered,

    id=>!!find(id)

   );

   discovered.add("home");

   // MISIONES Y TESOROS

   q.stage=clamp(

    counter(s.quest.stage),0,5

   );

   q.restored=!!s.quest.restored;

   q.done=q.stage===5;

   q.faunaReward=!!s.quest.faunaReward;

   fill(

    q.visited,

    s.quest.visited,

    id=>!!find(id)

   );

   fill(

    q.found,

    s.quest.found,

    id=>["luna","hielo","viento"].includes(id)

   );

   fill(

    q.treasures,

    s.quest.treasures,

    id=>["ambar","cascada","horizonte"].includes(id)

   );

   // DIARIO DE CRIATURAS

   if(f){

    fill(

     f.seen,

     s.fauna,

     id=>[

      "green","violet","water",

      "gold","ice","bird","moth"

     ].includes(id)

    );

   }

   // CLIMA

   if(w&&s.weather){

    w.minutes=clamp(

     finite(s.weather.minutes)?

      s.weather.minutes:480,

     0,1439.99

    );

    w.elapsed=counter(s.weather.elapsed);

    w.kind=[

     "Despejado","Lluvia","Tormenta",

     "Nieve","Polvo dorado","Bruma astral"

    ].includes(s.weather.kind)?

     s.weather.kind:"Despejado";

    w.intensity=clamp(

     finite(s.weather.intensity)?

      s.weather.intensity:0,

     0,1

    );

   }

   // CAMARA Y CONFIGURACION

   camera.zoom=clamp(

    finite(s.camera?.zoom)?

     s.camera.zoom:1,

    .55,2.2

   );

   camera.x=p.x-W/(2*camera.zoom);

   camera.y=p.y-H/(2*camera.zoom);

   boundCamera();

   if(menu){

    menu.low=!!s.low;

    menu.started=true;

   }

   if(audio&&s.audio){

    audio.enabled=!!s.audio.enabled;

    audio.music=!!s.audio.music;

    audio.volume=clamp(

     finite(s.audio.volume)?

      s.audio.volume:.35,

     0,1

    );

    audio.refresh?.();

   }

   // ACTUALIZAR INTERFAZ

   $("crystals").textContent=crystals;

   $("energy").textContent=Math.floor(energy);

   $("islands").textContent=discovered.size;

   const panel=bar.nextElementSibling;

   const info=panel?.querySelector("strong");

   if(info){

    info.textContent=

     "Madera: "+r.bag.wood+

     " | Piedra: "+r.bag.stone;

   }

   for(const b of

    panel?.querySelectorAll("button")||[]

   ){

    if(

     b.textContent.startsWith("Hacha")&&

     r.bag.axe

    ){

     b.disabled=true;

     b.textContent="Hacha equipada";

    }

    if(

     b.textContent.startsWith("Pico")&&

     r.bag.pick

    ){

     b.disabled=true;

     b.textContent="Pico equipado";

    }

   }

   if(f){

    for(const b of bar.querySelectorAll("button")){

     if(b.textContent.startsWith("Diario:")){

      b.textContent=

       "Diario: "+f.seen.size+"/7";

     }
    }
   }

   const main=document.querySelector(

    "#fs-menu .fs-primary"

   );

   if(main){

    main.textContent="Continuar partida";

   }

   indicator.textContent="Partida recuperada ✓";

   say("Partida recuperada correctamente.");

  }catch(e){

   blocked=true;

   indicator.textContent="Guardado incompatible";

   say(
    "No se pudo leer el guardado. No se sobrescribira."
   );

  }
 }

 // CARGAR AL INICIAR

 load();

 // GUARDADO AUTOMATICO CADA 8 SEGUNDOS

 const oldUpdate=update;

 update=function(dt){

  oldUpdate(dt);

  if(!menu?.paused){

   timer+=dt;

   if(timer>=8){

    if(save()){

     timer=0;

    }else{

     timer=7;

    }
   }
  }
 };

 // GUARDAR AL SALIR

 document.addEventListener(

  "visibilitychange",()=>{

   if(document.hidden)save();

  }

 );

 window.addEventListener(

  "pagehide",()=>save()

 );

})();
// FRAGMENTED SKY - MOVIL Y DIMENSION DEL ECO

(() => {

 if(window.fsMobile)return;

 const menu=window.fsMenu;
 const bar=document.querySelector(".controls");
 const frame=canvas.parentElement;

 if(!bar||!frame)return;

 const mobile=window.fsMobile={

  enabled:matchMedia("(pointer: coarse)").matches

 };

 try{

  const saved=localStorage.getItem("fs-touch-v1");

  if(saved!==null)
   mobile.enabled=saved==="1";

 }catch(e){}

 const realm=window.fsRealm={

  active:false,
  echoes:new Set(),
  done:false

 };

 // GUARDADO DE LA DIMENSION

 try{

  const saved=JSON.parse(
   localStorage.getItem("fs-echo-v1")||"null"
  );

  if(saved){

   for(const n of saved.echoes||[]){

    if([0,1,2].includes(n))
     realm.echoes.add(n);

   }

   realm.done=!!saved.done&&realm.echoes.size===3;

  }

 }catch(e){}

 function storeRealm(){

  try{

   localStorage.setItem(
    "fs-echo-v1",
    JSON.stringify({

     echoes:[...realm.echoes],

     done:realm.done

    })
   );

  }catch(e){}

 }

 // ESTILOS PARA CELULAR

 const style=document.createElement("style");

 style.textContent=[

  "#game{touch-action:none;max-width:100%;height:auto}",

  "#fs-touch,#fs-realm-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;padding:10px;margin:8px 0;border:1px solid #526a89;border-radius:12px;background:#18283e;color:white}",

  "#fs-touch[hidden],#fs-realm-bar[hidden],#fs-pad[hidden],#fs-actions[hidden]{display:none!important}",

  "#fs-touch button,#fs-realm-bar button{min-height:44px;padding:9px 13px;background:#314d6c;border:1px solid #7795b5;color:white;border-radius:9px;font-weight:bold;touch-action:manipulation}",

  "#fs-pad{display:grid;grid-template-columns:repeat(3,52px);grid-template-rows:repeat(2,44px);gap:4px;touch-action:none;user-select:none;-webkit-user-select:none}",

  "#fs-pad button{padding:0;touch-action:none;font-size:20px}",

  "#fs-pad button:active{background:#76abc5;color:#17243b}",

  "#fs-actions{display:flex;flex-wrap:wrap;gap:6px;max-width:300px;justify-content:center}",

  "body.fs-echo .fs-hide-in-echo{display:none!important}",

  "body.fs-echo .fs-main-action{display:none!important}",

  "@media(max-width:600px){.controls{gap:5px!important}.controls button{font-size:13px;padding:8px!important}#fs-touch{padding:7px;gap:7px}#fs-actions{max-width:155px}#fs-actions button{padding:7px;font-size:12px}}"

 ].join("\n");

 document.head.appendChild(style);

 const hide=[

  bar,

  bar.previousElementSibling,

  bar.nextElementSibling,

  bar.nextElementSibling?.nextElementSibling

 ];

 for(const el of hide){

  if(el&&el!==frame)
   el.classList.add("fs-hide-in-echo");

 }

 // BOTONES

 function button(parent,label,fn){

  const b=document.createElement("button");

  b.type="button";

  b.textContent=label;

  b.onclick=fn;

  parent.appendChild(b);

  return b;

 }

 function send(k){

  window.dispatchEvent(
   new KeyboardEvent("keydown",{

    key:k,
    bubbles:true,
    cancelable:true

   })
  );

  window.dispatchEvent(
   new KeyboardEvent("keyup",{

    key:k,
    bubbles:true

   })
  );

 }

 const touch=document.createElement("div");

 touch.id="fs-touch";

 frame.after(touch);

 const toggle=button(touch,"Celular",()=>{

  mobile.enabled=!mobile.enabled;

  try{

   localStorage.setItem(
    "fs-touch-v1",
    mobile.enabled?"1":"0"
   );

  }catch(e){}

  refreshTouch();

 });

 const pad=document.createElement("div");

 pad.id="fs-pad";

 touch.appendChild(pad);

 const actions=document.createElement("div");

 actions.id="fs-actions";

 touch.appendChild(actions);

 // MOVIMIENTO TACTIL

 const fingers=new Map();

 const dirs=[

  ["↑","arrowup",2,1],

  ["←","arrowleft",1,2],

  ["↓","arrowdown",2,2],

  ["→","arrowright",3,2]

 ];

 function release(id){

  const key=fingers.get(id);

  fingers.delete(id);

  if(key&&![...fingers.values()].includes(key))
   keys.delete(key);

 }

 function clearTouch(){

  for(const key of fingers.values())
   keys.delete(key);

  fingers.clear();

 }

 for(const [label,key,col,row] of dirs){

  const b=button(pad,label,()=>{});

  b.style.gridColumn=col;

  b.style.gridRow=row;

  b.setAttribute("aria-label",key);

  b.addEventListener("pointerdown",e=>{

   if(menu?.paused)return;

   e.preventDefault();

   b.setPointerCapture(e.pointerId);

   fingers.set(e.pointerId,key);

   keys.add(key);

  });

  for(const ev of [

   "pointerup",

   "pointercancel",

   "lostpointercapture"

  ]){

   b.addEventListener(
    ev,e=>release(e.pointerId)
   );

  }
 }

 // ACCIONES TACTILES

 for(const [label,k] of [

  ["Recoger","f"],

  ["Construir","b"],

  ["Estudiar","g"],

  ["Investigar","t"],

  ["Pausa","Escape"]

 ]){

  const b=button(
   actions,label,()=>send(k)
  );

  if(["f","b","g"].includes(k))
   b.classList.add("fs-main-action");

 }

 function original(query){

  const b=[...bar.querySelectorAll("button")]

   .find(b=>query(b.textContent));

  if(b)b.click();

 }

 button(actions,"Mover isla",()=>{

  original(t=>

   t.includes("Mover isla")||

   t.includes("Terminar movimiento")

  );

 }).classList.add("fs-main-action");

 button(actions,"Conectar",()=>{

  original(t=>t.includes("Conectar"));

 }).classList.add("fs-main-action");

 window.addEventListener("blur",clearTouch);

 document.addEventListener(
  "visibilitychange",()=>{

   if(document.hidden)clearTouch();

  }
 );

 function refreshTouch(){

  toggle.textContent=

   "Modo celular: "+(mobile.enabled?"SI":"NO");

  toggle.setAttribute(

   "aria-pressed",

   String(mobile.enabled)

  );

  pad.hidden=!mobile.enabled;

  actions.hidden=!mobile.enabled;

  if(!mobile.enabled)clearTouch();

 }

 refreshTouch();

 // ===================================
 // DIMENSION DEL ECO
 // ===================================

 const zones=[

  {
   x:155,y:285,
   w:235,h:155,
   biome:"violet"
  },

  {
   x:480,y:190,
   w:245,h:165,
   biome:"ice"
  },

  {
   x:805,y:285,
   w:235,h:155,
   biome:"violet"
  }

 ];

 zones.forEach((i,n)=>makeIsland(i,n+70));
realm.zones = zones;

 const avatar=realm.avatar={

  x:155,y:285,

  dir:1,

  moving:false

 };

 const echoes=zones.map((i,n)=>({

  x:i.x+36,

  y:i.y-18,

  id:n

 }));

 const altar={

  x:zones[2].x-42,

  y:zones[2].y+16

 };

 function insideZone(i,x,y){

  return (

   ((x-i.x)/(i.w/2-7))**2+

   ((y-i.y)/(i.h/2-7))**2

  )<=1;

 }

 function edge(a,b){

  const dx=b.x-a.x;

  const dy=b.y-a.y;

  const t=.98/Math.sqrt(

   (dx/(a.w/2-7))**2+

   (dy/(a.h/2-7))**2

  );

  return {

   x:a.x+dx*t,

   y:a.y+dy*t

  };

 }

 // PUENTES DE CRISTAL

 const links=zones.slice(0,2).map((a,n)=>({

  u:edge(a,zones[n+1]),

  v:edge(zones[n+1],a)

 }));

 function track(x,y){

  for(const b of links){

   const dx=b.v.x-b.u.x;

   const dy=b.v.y-b.u.y;

   const len=Math.hypot(dx,dy);

   const t=clamp(

    ((x-b.u.x)*dx+(y-b.u.y)*dy)/(len*len),

    0,1

   );

   if(Math.hypot(

    x-b.u.x-t*dx,

    y-b.u.y-t*dy

   )<=12){

    return {b,dx,dy,len,t};

   }
  }

  return null;

 }

 // INTERFAZ DE LA DIMENSION

 const realmBar=document.createElement("div");

 realmBar.id="fs-realm-bar";

 realmBar.hidden=true;

 touch.after(realmBar);

 const message=document.createElement("strong");

 realmBar.appendChild(message);

 // ENTRAR EN LA DIMENSION

 const realmEntry=button(

  touch,"Dimension del Eco",()=>{

   if(!window.fsQuest?.done){

    $("status").textContent=

     "Restaura el Corazon del Cielo para desbloquear la dimension.";

    realmEntry.textContent="Completa la historia primero";

    return;

   }

   if(window.fsMovement?.falling)return;

   window.fsSave?.save();

   realm.active=true;

   document.body.classList.add("fs-echo");

   realmBar.hidden=false;

   realmEntry.hidden=true;

   avatar.x=zones[0].x;

   avatar.y=zones[0].y;

   fall=0;

   keys.clear();

   clearTouch();

   info();

   if(menu){

    const paused=menu.paused;

    menu.paused=true;

    oldUpdate(0);

    menu.paused=paused;

   }
  }
 );

 realmEntry.classList.add("fs-main-action");

 // REGRESAR AL MUNDO ORIGINAL

 function exit(){

  realm.active=false;

  document.body.classList.remove("fs-echo");

  realmBar.hidden=true;

  realmEntry.hidden=false;

  keys.clear();

  clearTouch();

  storeRealm();

  $("status").textContent=

   "Volviste al mundo flotante.";

 }

 button(
  realmBar,"Investigar (T)",()=>inspect()
 );

 button(
  realmBar,"Pausa",()=>send("Escape")
 );

 button(
  realmBar,"Volver al mundo",exit
 );

 function info(extra=""){

  message.textContent=

   "Dimension del Eco · "+

   realm.echoes.size+"/3 ecos"+

   (realm.done?

    " · Guardian del Eco":

    extra?" · "+extra:""

   );

 }

 // RECUPERAR LOS ECOS

 function inspect(){

  if(!realm.active||menu?.paused||fall>0)
   return;

  for(const e of echoes){

   if(

    !realm.echoes.has(e.id)&&

    Math.hypot(
     avatar.x-e.x,
     avatar.y-e.y
    )<35

   ){

    realm.echoes.add(e.id);

    storeRealm();

    info("Eco recuperado");

    return;

   }
  }

  if(Math.hypot(

   avatar.x-altar.x,

   avatar.y-altar.y

  )<40){

   if(realm.echoes.size<3)
    return info("Faltan ecos");

   realm.done=true;

   storeRealm();

   info();

   return;

  }

  info("Acercate a un eco o al altar");

 }

 window.addEventListener("keydown",e=>{

  if(!realm.active)return;

  const k=e.key.toLowerCase();

  if(["f","b","g","t","e"].includes(k)){

   e.preventDefault();

   e.stopImmediatePropagation();

   if(k==="t"&&!e.repeat)inspect();

  }

 },true);

 // MOVIMIENTO EN LA DIMENSION

 let fall=0;

 let clock=0;

 const oldUpdate=update;

 update=function(dt){

  if(!realm.active){

   oldUpdate(dt);

   return;

  }

  if(menu?.paused){

   clearTouch();

   return;

  }

  clock+=dt;

  // CAIDA

  if(fall>0){

   fall+=dt;

   avatar.y+=dt*220;

   if(fall>.85){

    avatar.x=zones[0].x;

    avatar.y=zones[0].y;

    fall=0;

    keys.clear();

    clearTouch();

    info("Regresaste al inicio");

   }

   return;

  }

  let dx=

   Number(keys.has("d")||keys.has("arrowright"))-

   Number(keys.has("a")||keys.has("arrowleft"));

  let dy=

   Number(keys.has("s")||keys.has("arrowdown"))-

   Number(keys.has("w")||keys.has("arrowup"));

  avatar.moving=!!(dx||dy);

  if(!avatar.moving)return;

  if(dx&&dy){

   dx*=Math.SQRT1_2;

   dy*=Math.SQRT1_2;

  }

  if(dx)avatar.dir=dx>0?1:-1;

  let x=avatar.x+dx*110*dt;

  let y=avatar.y+dy*110*dt;

  const b=track(avatar.x,avatar.y);

  if(b){

   const along=(dx*b.dx+dy*b.dy)/b.len;

   const t=b.t+along*110*dt/b.len;

   if(Math.abs(along)>.55&&t>=0&&t<=1){

    x=b.b.u.x+b.dx*t;

    y=b.b.u.y+b.dy*t;

   }
  }

  avatar.x=x;

  avatar.y=y;

  if(

   !zones.some(i=>insideZone(i,x,y))&&

   !track(x,y)

  ){

   fall=.001;

   avatar.moving=false;

   info("Cayendo...");

  }
 };

 // CIELO DE LA DIMENSION

 const bg=document.createElement("canvas");

 bg.width=W;

 bg.height=H;

 const c=bg.getContext("2d");

 const g=c.createLinearGradient(0,0,0,H);

 g.addColorStop(0,"#16132e");

 g.addColorStop(1,"#4c3e76");

 c.fillStyle=g;

 c.fillRect(0,0,W,H);

 for(let n=0;n<100;n++){

  R(

   c,

   rand(301,n)*W,

   rand(302,n)*H,

   n%9===0?3:2,

   2,

   "#adaddd"

  );

 }

 // DIBUJAR LA DIMENSION

 const oldDraw=draw;

 draw=function(time){

  if(!realm.active){

   oldDraw(time);

   return;

  }

  ctx.save();

  ctx.setTransform(1,0,0,1,0,0);

  ctx.globalAlpha=1;

  ctx.imageSmoothingEnabled=false;

  ctx.drawImage(bg,0,0);

  // ISLAS

  for(const i of zones){

   ctx.drawImage(

    i.sprite,

    i.x-i.offsetX,

    i.y-i.offsetY

   );

  }

  // PUENTES

  for(const b of links){

   ctx.beginPath();

   ctx.moveTo(b.u.x,b.u.y);

   ctx.lineTo(b.v.x,b.v.y);

   ctx.strokeStyle="#42385f";

   ctx.lineWidth=27;

   ctx.stroke();

   ctx.strokeStyle="#8d7ec8";

   ctx.lineWidth=22;

   ctx.setLineDash([6,3]);

   ctx.stroke();

   ctx.setLineDash([]);

   ctx.strokeStyle="#c5bcff";

   ctx.lineWidth=2;

   ctx.stroke();

  }

  // ECOS MAGICOS

  for(const e of echoes){

   if(realm.echoes.has(e.id))continue;

   const y=e.y+Math.sin(clock*3+e.id)*4;

   R(ctx,e.x-5,y-17,10,17,"#9c8aff");

   R(ctx,e.x-3,y-23,6,6,"#e8e3ff");

  }

  // ALTAR

  R(ctx,altar.x-19,altar.y,38,7,"#6d78a8");

  R(

   ctx,

   altar.x-9,

   altar.y-20,

   18,20,

   realm.done?"#a0f4df":"#7868a8"

  );

  R(ctx,altar.x-4,altar.y-25,8,8,"#ece2ff");

  // EXPLORADOR

  const x=avatar.x,y=avatar.y;

  const step=

   avatar.moving&&Math.floor(clock*9)%2?2:0;

  R(ctx,x-9,y-2,18,3,"#201b3e70");

  R(ctx,x-6,y-30,12,5,"#496994");

  R(ctx,x-5,y-25,10,10,"#ecc4a2");

  R(ctx,x+avatar.dir*2,y-22,2,2,"#202d49");

  R(ctx,x-7,y-15,14,12,"#7299c4");

  R(ctx,x-7,y-15,14,3,"#89f0e9");

  R(ctx,x-6,y-4-step,5,5,"#31456a");

  R(ctx,x+1,y-4+step,5,5,"#31456a");

  ctx.fillStyle="#e6dcff";

  ctx.font="bold 23px Arial";

  ctx.textAlign="center";

  ctx.fillText("DIMENSION DEL ECO",W/2,36);

  ctx.font="14px Arial";

  ctx.fillText(

   "Recupera los tres ecos y activa el altar con T",

   W/2,59

  );

  ctx.restore();

 };

})();
// FRAGMENTED SKY - PORTAL CORROMPIDO

(() => {

 const data=window.fsCorrupted;

 const realm=window.fsRealm;

 const p=window.fsPlayer;

 const q=window.fsQuest;

 if(!data||!realm||!p||!q||data.portalReady)
  return;

 const i=data.island;

 data.portalReady=true;

 i.x=2270;

 i.y=460;

 // INVENTARIO LEGENDARIO

 const item=document.createElement("span");

 item.style.cssText=

  "padding:10px;color:#dfc2ff;font-weight:bold;font-size:13px";

 const touch=document.getElementById("fs-touch");

 if(!touch)return;

 touch.appendChild(item);

 const entry=[...touch.querySelectorAll("button")]

 .find(b=>

  b.textContent.includes("Dimension del Eco")||

  b.textContent.includes("Completa la historia primero")

 );

 if(!entry)return;

 const enter=entry.onclick;

 const near=()=>

  p.island===i&&

  Math.hypot(p.x-i.x,p.y-i.y)<48;

 function unlocked(){

  return q.done;

 }

 function refresh(){

  data.key=unlocked();

  data.relic=realm.done;

  item.textContent=data.key?

   "Llave del Corazon"+

   (data.relic?" · Nucleo del Eco":""):

   "Llave del Corazon: bloqueada";

  if(!realm.active){

   entry.textContent=unlocked()?

    "Portal Corrompido (T)":

    "Portal sellado";

  }
 }

 // ACTIVAR EL PORTAL

 function portal(){

  if(!unlocked()){

   $("status").textContent=

    "El portal necesita la Llave del Corazon. Termina la historia.";

   return;

  }

  if(!near()){

   $("status").textContent=

    "Viaja a la Isla Corrompida y acercate al portal.";

   return;

  }

  enter?.();

 }

 entry.onclick=portal;

 window.addEventListener("keydown",e=>{

  if(

   !realm.active&&

   !window.fsMenu?.paused&&

   !window.fsMovement?.falling&&

   e.key.toLowerCase()==="t"&&

   near()

  ){

   e.preventDefault();

   e.stopImmediatePropagation();

   if(!e.repeat)portal();

  }

 },true);

 // CONEXION ESPECIAL

 function edge(a,b){

  const d=Math.hypot(

   b.x-a.x,b.y-a.y

  )||1;

  const dx=(b.x-a.x)/d;

  const dy=(b.y-a.y)/d;

  let r=0;

  while(

   r<Math.max(a.w,a.h)&&

   inside(a,a.x+dx*(r+2),a.y+dy*(r+2))

  ){

   r+=2;

  }

  r=Math.max(0,r-5);

  return {

   x:a.x+dx*r,

   y:a.y+dy*r

  };

 }

 function openPath(){

  const skyIsland=islands.find(a=>a.id==="sky");

  const list=window.fsBridges;

  if(!unlocked()||!skyIsland||!list)return;

  if(list.some(b=>b.a===i||b.b===i))return;

  list.push({

   a:skyIsland,

   b:i,

   u:edge(skyIsland,i),

   v:edge(i,skyIsland)

  });

  $("status").textContent=

   "Llave del Corazon obtenida. Un puente lleva a la Isla Corrompida.";

 }

 // COMPROBAR OBJETOS DESBLOQUEADOS

 const oldUpdate=update;

 let lastKey=false;

 let lastRelic=false;

 let rendered=false;

 update=function(dt){

  oldUpdate(dt);

  if(realm.active&&!realm.done)return;

  openPath();

  if(

   !rendered||

   lastKey!==unlocked()||

   lastRelic!==realm.done

  ){

   rendered=true;

   lastKey=unlocked();

   lastRelic=realm.done;

   refresh();

   if(realm.done&&realm.active){

    item.textContent=

     "Objeto legendario obtenido: Nucleo del Eco";

   }
  }

  if(!realm.active){

   const counter=

    document.querySelector(".controls")

    ?.previousElementSibling

    ?.querySelector("small");

   if(counter&&counter.textContent.includes("/9 |")){

    counter.textContent=

     counter.textContent.replace("/9 |","/10 |");

   }
  }

 };

 // ANIMACION DEL PORTAL

 const oldDraw=draw;

 draw=function(time){

  oldDraw(time);

  if(realm.active)return;

  if(

   i.x<camera.x-70||

   i.x>camera.x+W/camera.zoom+70||

   i.y<camera.y-70||

   i.y>camera.y+H/camera.zoom+70

  )return;

  ctx.save();

  ctx.setTransform(

   camera.zoom,0,0,camera.zoom,

   -Math.round(camera.x*camera.zoom),

   -Math.round(camera.y*camera.zoom)

  );

  const x=i.x;

  const y=i.y;

  if(unlocked()){

   // PORTAL ACTIVO

   R(ctx,x-13,y-36,26,39,"#593481");

   for(let n=0;n<12;n++){

    R(

     ctx,

     x-12+((n*7)%24),

     y-35+((time*26+n*11)%34),

     3,5,

     n%2?"#b886ff":"#dfc6ff"

    );

   }

  }else{

   // PORTAL SELLADO

   R(ctx,x-13,y-36,26,39,"#221b32");

   R(ctx,x-5,y-18,10,9,"#c69e65");

   R(ctx,x-3,y-22,6,5,"#c69e65");

   R(ctx,x-1,y-15,3,4,"#352d45");

  }

  ctx.textAlign="center";

  ctx.font="bold 13px Arial";

  ctx.fillStyle="#f0d9ff";

  ctx.fillText(

   "ISLA CORROMPIDA",

   x,y-64

  );

  if(near()){

   ctx.font="bold 12px Arial";

   ctx.fillText(

    unlocked()?"T · Entrar":"Portal sellado",

    x,y+29

   );

  }

  ctx.restore();

 };

 refresh();

 openPath();

})();
// FRAGMENTED SKY - PORTAL DE REGRESO

(() => {

 if(window.fsReturnPortal)return;

 const realm=window.fsRealm;

 const bar=document.getElementById("fs-realm-bar");

 if(!realm||!bar)return;

 const exit=[...bar.querySelectorAll("button")]

 .find(b=>

  b.textContent==="Volver al mundo"

 );

 if(!exit)return;

 // POSICION DEL PORTAL

 const portal=window.fsReturnPortal={

  x:870,

  y:305

 };

 // DETECTAR AL JUGADOR

 const oldUpdate=update;

 update=function(dt){

  oldUpdate(dt);

  if(!realm.active||window.fsMenu?.paused)
   return;

  const p=realm.avatar;

  if(

   p?.moving&&

   Math.hypot(

    p.x-portal.x,

    p.y-portal.y

   )<15

  ){

   exit.click();

   $("status").textContent=

    "Regresaste por el portal. Tus ecos estan guardados.";

  }

 };

 // DIBUJAR EL PORTAL

 const oldDraw=draw;

 draw=function(time){

  oldDraw(time);

  if(!realm.active)return;

  const x=portal.x;

  const y=portal.y;

  ctx.save();

  ctx.setTransform(1,0,0,1,0,0);

  ctx.globalAlpha=1;

  // BASE Y ARCO DE CRISTAL

  R(ctx,x-23,y+3,46,7,"#34465e");

  R(ctx,x-19,y-34,7,37,"#6d98b2");

  R(ctx,x+12,y-34,7,37,"#6d98b2");

  R(ctx,x-15,y-42,30,9,"#a6d8df");

  R(ctx,x-12,y-33,24,35,"#226b7b");

  // PARTICULAS ANIMADAS

  for(let n=0;n<12;n++){

   const dx=(n*7)%21-10;

   const dy=(time*28+n*11)%31;

   R(

    ctx,

    x+dx,

    y-31+dy,

    3,5,

    n%2?"#91ffee":"#61d6c9"

   );

  }

  // CRISTAL SUPERIOR

  R(ctx,x-4,y-47,8,6,"#d8fff7");

  // TEXTOS

  ctx.fillStyle="#d2fff8";

  ctx.textAlign="center";

  ctx.font="bold 12px Arial";

  ctx.fillText(

   "PORTAL DE REGRESO",

   x,y-55

  );

  ctx.font="11px Arial";

  ctx.fillText(

   "Camina para volver",

   x,y+24

  );

  ctx.restore();

 };

})();
// FRAGMENTED SKY - PRUEBA DE LAS CONSTELACIONES

(() => {

 const a=window.fsAstral;

 const realm=window.fsRealm;

 const p=window.fsPlayer;

 const menu=window.fsMenu;

 const corrupt=window.fsCorrupted?.island;

 if(!a||!realm||!p||!corrupt||a.trial)return;

 const i=a.island;

 const links=window.fsBridges;

 const patterns=[

  [0,2,1],

  [3,0,2,1],

  [2,1,3,0,2]

 ];

 const symbols=["◆","✦","●","▲"];

 const colors=[

  "#6cd9ef",

  "#f4db95",

  "#b79aff",

  "#91e9bd"

 ];

 const names=[

  "Diamante",

  "Estrella",

  "Luna",

  "Piramide"

 ];

 const trial=a.trial={

  active:false,

  round:0,

  phase:"show",

  elapsed:0,

  input:0

 };

 // GUARDAR PROGRESO ASTRAL

 try{

  const saved=JSON.parse(

   localStorage.getItem("fs-astral-v1")||"null"

  );

  if(saved&&Number.isInteger(saved.round)){

   trial.round=clamp(saved.round,0,3);

  }

 }catch(e){}

 function store(){

  try{

   localStorage.setItem(

    "fs-astral-v1",

    JSON.stringify({round:trial.round})

   );

  }catch(e){}

 }

 // CONEXION ENTRE ISLAS

 function edge(a,b){

  const d=Math.hypot(

   b.x-a.x,b.y-a.y

  )||1;

  const dx=(b.x-a.x)/d;

  const dy=(b.y-a.y)/d;

  let r=0;

  while(

   r<Math.max(a.w,a.h)&&

   inside(a,a.x+dx*(r+2),a.y+dy*(r+2))

  ){

   r+=2;

  }

  r=Math.max(0,r-5);

  return {

   x:a.x+dx*r,

   y:a.y+dy*r

  };

 }

 // INTERFAZ DEL DESAFIO

 const touch=document.getElementById("fs-touch");

 if(!touch)return;

 const panel=document.createElement("div");

 panel.id="fs-astral-panel";

 panel.style.cssText=

  "padding:12px;margin:8px auto;border:1px solid #8497c1;border-radius:12px;background:#18283e;color:white;text-align:center";

 panel.style.display="none";

 touch.after(panel);

 const status=document.createElement("strong");

 panel.appendChild(status);

 function button(parent,label,fn){

  const b=document.createElement("button");

  b.type="button";

  b.textContent=label;

  b.style.cssText=

   "padding:10px;margin:4px;border:1px solid #8497c1;border-radius:7px;background:#314c72;color:white;cursor:pointer";

  b.onclick=fn;

  parent.appendChild(b);

  return b;

 }

 const buttons=symbols.map((s,n)=>

  button(

   panel,

   (n+1)+" "+s+" "+names[n],

   ()=>choose(n)

  )

 );

 button(panel,"Pausa",()=>

  window.dispatchEvent(
   new KeyboardEvent("keydown",{

    key:"Escape",

    cancelable:true,

    bubbles:true

   })
  )

 );

 button(panel,"Volver al observatorio",exit);

 const entry=button(

  touch,

  "Observatorio bloqueado",

  enter

 );

 entry.classList.add("fs-main-action");

 const item=document.createElement("span");

 item.style.cssText=

  "padding:8px;color:#ffe4a3;font-weight:bold";

 touch.appendChild(item);

 const say=s=>$("status").textContent=s;

 const near=()=>

  p.island===i&&

  Math.hypot(p.x-i.x,p.y-i.y)<45;

 // MATERIALIZAR NUEVA ISLA

 let appeared=false;

 function materialize(){

  if(!realm.done){

   i.x=-3000;

   i.y=-3000;

   return;

  }

  if(!appeared){

   appeared=true;

   i.x=a.x;

   i.y=a.y;

   if(!links.some(b=>b.a===i||b.b===i)){

    links.push({

     a:corrupt,

     b:i,

     u:edge(corrupt,i),

     v:edge(i,corrupt)

    });

   }

   entry.textContent="Portal Astral (T)";

   say(

    "El Nucleo del Eco ha materializado el Observatorio Astral."

   );

  }

  const text=trial.round===3?

   "Brujula de las Constelaciones obtenida":

   "Observatorio Astral desbloqueado";

  if(item.textContent!==text){

   item.textContent=text;

  }

 }

 // INICIAR PRUEBA

 function beginRound(){

  trial.phase=trial.round>=3?

   "done":"show";

  trial.elapsed=0;

  trial.input=0;

  refresh();

 }

 function refresh(){

  const done=trial.round>=3;

  status.textContent=done?

   "¡Prueba completada! Brujula de las Constelaciones":

   "Prueba "+(trial.round+1)+"/3 · "+

   (

    trial.phase==="show"?

     "Memoriza la secuencia":

    trial.phase==="retry"?

     "Intentalo otra vez":

     "Repite la secuencia "+

     trial.input+"/"+patterns[trial.round].length

   );

  for(const b of buttons){

   b.disabled=trial.phase!=="input";

  }

 }

 // ENTRAR EN EL PORTAL

 function enter(){

  if(!realm.done){

   return say(

    "Completa la Dimension del Eco y consigue el Nucleo."

   );

  }

  if(!near()){

   return say(

    "Ve al Observatorio Astral y acercate al portal."

   );

  }

  if(window.fsMovement?.falling||menu?.paused)
   return;

  window.fsSave?.save();

  trial.active=true;

  realm.active=false;

  keys.clear();

  document.body.classList.add("fs-echo");

  panel.style.display="block";

  beginRound();

  if(menu){

   const paused=menu.paused;

   menu.paused=true;

   oldUpdate(0);

   menu.paused=paused;

  }

 }

 // SALIR DEL DESAFIO

 function exit(){

  trial.active=false;

  keys.clear();

  document.body.classList.remove("fs-echo");

  panel.style.display="none";

  store();

  say("Regresaste al Observatorio Astral.");

 }

 // COMPROBAR RESPUESTA

 function choose(n){

  if(

   !trial.active||

   menu?.paused||

   trial.phase!=="input"

  )return;

  if(n!==patterns[trial.round][trial.input]){

   trial.phase="retry";

   trial.elapsed=0;

   refresh();

   return;

  }

  trial.input++;

  if(trial.input===patterns[trial.round].length){

   trial.round++;

   store();

   materialize();

   beginRound();

  }else{

   refresh();

  }

 }

 // CONTROLES DE TECLADO

 window.addEventListener("keydown",e=>{

  const k=e.key.toLowerCase();

  if(trial.active){

   if(

    /^[1-4]$/.test(k)||

    ["f","g","b","t","e"].includes(k)

   ){

    e.preventDefault();

    e.stopImmediatePropagation();

    if(!e.repeat&&/^[1-4]$/.test(k)){

     choose(Number(k)-1);

    }

   }

  }else if(

   !realm.active&&

   k==="t"&&

   near()&&

   !menu?.paused

  ){

   e.preventDefault();

   e.stopImmediatePropagation();

   if(!e.repeat)enter();

  }

 },true);

 // TEMPORIZADOR

 const oldUpdate=update;

 update=function(dt){

  if(!trial.active){

   oldUpdate(dt);

   materialize();

   if(appeared&&!realm.active){

    const counter=

     document.querySelector(".controls")

     ?.previousElementSibling

     ?.querySelector("small");

    if(counter){

     counter.textContent=

      counter.textContent.replace(

       /\/(9|10) \|/,

       "/11 |"

      );

    }

   }

   return;

  }

  if(menu?.paused)return;

  trial.elapsed+=dt;

  if(

   trial.phase==="show"&&

   trial.elapsed>=patterns[trial.round].length*1.1

  ){

   trial.phase="input";

   trial.elapsed=0;

   refresh();

  }else if(

   trial.phase==="retry"&&

   trial.elapsed>=1.2

  ){

   beginRound();

  }

 };

 // DIBUJAR PORTAL Y DESAFIO

 const oldDraw=draw;

 draw=function(time){

  if(!trial.active){

   oldDraw(time);

   if(!appeared||realm.active)return;

   ctx.save();

   ctx.setTransform(

    camera.zoom,0,0,camera.zoom,

    -Math.round(camera.x*camera.zoom),

    -Math.round(camera.y*camera.zoom)

   );

   R(

    ctx,i.x-13,i.y-34,

    26,35,"#40558c"

   );

   for(let n=0;n<10;n++){

    R(

     ctx,

     i.x-11+n*2,

     i.y-32+(time*22+n*7)%30,

     3,4,

     n%2?"#aee7ff":"#ffe8a8"

    );

   }

   ctx.textAlign="center";

   ctx.font="bold 13px Arial";

   ctx.fillStyle="#ecf3ff";

   ctx.fillText(

    "OBSERVATORIO ASTRAL",

    i.x,i.y-63

   );

   if(near()){

    ctx.fillText("T · Entrar",i.x,i.y+25);

   }

   ctx.restore();

   return;

  }

  ctx.save();

  ctx.setTransform(1,0,0,1,0,0);

  ctx.globalAlpha=1;

  ctx.fillStyle="#141a35";

  ctx.fillRect(0,0,W,H);

  // FONDO ESTRELLADO

  for(let n=0;n<80;n++){

   R(ctx,rand(715,n)*W,rand(716,n)*H,2,2,"#8b9ac7");

  }

  ctx.textAlign="center";

  ctx.textBaseline="middle";

  ctx.fillStyle="#e8efff";

  ctx.font="bold 29px Arial";

  ctx.fillText(

   "PRUEBA DE LAS CONSTELACIONES",

   W/2,65

  );

  // RECOMPENSA FINAL

  if(trial.phase==="done"){

   ctx.fillStyle="#ffe5a0";

   ctx.font="bold 92px Arial";

   ctx.fillText("✦",W/2,H/2-35);

   ctx.font="bold 25px Arial";

   ctx.fillText(

    "BRUJULA DE LAS CONSTELACIONES",

    W/2,H/2+55

   );

   ctx.font="16px Arial";

   ctx.fillText(

    "Has superado las tres pruebas.",

    W/2,H/2+90

   );

  }else{

   const pat=patterns[trial.round];

   let highlighted=-1;

   if(

    trial.phase==="show"&&

    trial.elapsed%1.1<.8

   ){

    highlighted=

     pat[Math.floor(trial.elapsed/1.1)]??-1;

   }

   ctx.font="20px Arial";

   ctx.fillText(

    "Prueba "+(trial.round+1)+"/3",

    W/2,110

   );

   // SIMBOLOS LUMINOSOS

   for(let n=0;n<4;n++){

    const x=W/2-195+n*130;

    const y=H/2;

    R(

     ctx,x-54,y-62,108,124,

     highlighted===n?"#526993":"#273553"

    );

    R(ctx,x-50,y-58,100,116,"#1b2544");

    ctx.globalAlpha=highlighted===n?1:.6;

    ctx.fillStyle=colors[n];

    ctx.font="bold 64px Arial";

    ctx.fillText(symbols[n],x,y-5);

    ctx.globalAlpha=1;

    ctx.fillStyle="#dbe7ff";

    ctx.font="16px Arial";

    ctx.fillText(String(n+1),x,y+40);

   }

   ctx.fillStyle="#e8efff";

   ctx.font="20px Arial";

   ctx.fillText(

    trial.phase==="show"?

     "Memoriza las luces":

    trial.phase==="retry"?

     "Secuencia incorrecta. Puedes repetirla.":

     "Pulsa 1, 2, 3 o 4 en el orden correcto",

    W/2,H/2+105

   );

   ctx.font="16px Arial";

   ctx.fillText(

    "Sin limite de intentos",

    W/2,H/2+145

   );

  }

  ctx.restore();

 };

 materialize();

})();

// FRAGMENTED SKY - TEXTURAS PIXEL ART AVANZADAS
(() => {
 if(window.fsTextureHD)return;
 window.fsTextureHD=true;
 const palettes={
  green:{grass:["#477e56","#559761","#66a86c","#78b67a","#8fc58a"],edge:"#365947",light:"#c0db93",rock:["#2d3e50","#43576a","#586d7e","#71828a"],leaf:["#285e50","#3d865f","#5ca66c","#8bc786"],bark:"#6b5141",path:"#c5ad80"},
  violet:{grass:["#65528b","#7968a7","#9181bd","#a292d0","#b4a3d8"],edge:"#45365e",light:"#dbbbf3",rock:["#343149","#4b4668","#625c82","#837799"],leaf:["#594679","#7960aa","#ac80c9","#d0a5e9"],bark:"#5a416c",path:"#c4afca"},
  water:{grass:["#398878","#4eab92","#62bc9e","#79c9b1","#99d6bf"],edge:"#286b68",light:"#c8efd5",rock:["#2b455b","#41677c","#5b8290","#7c9caa"],leaf:["#306f70","#40968b","#65b8a5","#97d6be"],bark:"#526d60",path:"#b6d3b5"},
  gold:{grass:["#92713e","#ac904e","#c4a459","#d4b76e","#e6cb87"],edge:"#6a5238",light:"#f5dfaa",rock:["#453743","#66545a","#8a7270","#b39683"],leaf:["#875035","#b57136","#dfab54","#f1cf76"],bark:"#78513a",path:"#e2cc9f"},
  ice:{grass:["#779eaf","#97c0d0","#b5d8e1","#cae7ed","#e3f3f5"],edge:"#54748d",light:"#f1ffff",rock:["#344763","#536c89","#7598b0","#a1bfd1"],leaf:["#3d798b","#619eac","#99c6d2","#e0f4f5"],bark:"#607984",path:"#d9e7e9"},
  corrupted:{grass:["#342d42","#44354e","#55415e","#654b72","#805e88"],edge:"#241e30",light:"#c587dc",rock:["#241e36","#3a2c4c","#533b63","#79517e"],leaf:["#2a2038","#3b2a4a","#6a4871","#a164a2"],bark:"#302239",path:"#785b83"},
  astral:{grass:["#58738e","#7495ac","#a0baca","#b9d5e0","#d4e9ee"],edge:"#424e71",light:"#fff1bc",rock:["#28324e","#485a7c","#667da0","#98acca"],leaf:["#465f85","#728faf","#a5c4d3","#e2edf2"],bark:"#536986",path:"#d9cda5"}
 };

 function rebuild(i,index){

  const p=palettes[i.id]||palettes[i.biome]||palettes.green;

  const rows=i.surfaceRows||Array.from({length:Math.ceil(i.h/4)},(_,n)=>{
   const y=-i.h/2+n*4,t=y/(i.h/2);
   const half=Math.floor(i.w/2*Math.sqrt(Math.max(0,1-t*t))/4)*4;
   return {y,left:-half,right:half};
  });

  const s=document.createElement("canvas");
  s.width=i.w+100;
  s.height=i.h+230;

  const c=s.getContext("2d"),mx=s.width/2,my=i.h/2+53;
  const r=(x,y,w,h,col)=>{if(w>0&&h>0)R(c,mx+x,my+y,w,h,col);};
  const rnd=n=>rand(409+index,n);

  const on=(x,y,m=5)=>{
   const row=rows[Math.floor((y+i.h/2)/4)];
   return row&&x>row.left+m&&x<row.right-m&&y>-i.h/2+m&&y<i.h/2-m;
  };

  // ACANTILADOS

  const rockTop=i.h*.20;

  for(let k=0;k<152;k+=4){
   const t=k/152;
   const half=Math.max(4,Math.round(i.w*.49*(1-t)**.76/4)*4);
   const mid=Math.round(Math.sin(t*7+index)*13/2)*2;
   const y=rockTop+k;

   r(mid-half,y,half*2,4,p.rock[0]);
   r(mid-half+4,y,half*.67,4,p.rock[2]);
   r(mid-half*.32,y,half*.69,4,p.rock[1]);
   r(mid+half*.39,y,half*.53,4,p.rock[0]);

   if(k%16===0){
    r(mid-half+5,y,half*.52,2,p.rock[3]);
    r(mid-half*.10,y,half*.70,2,p.rock[2]);
   }

   if(k%20===8)r(mid+half*.36,y,7,4,p.rock[2]);

   for(let n=0;n<4;n++){
    const x=mid-half+5+rnd(k*7+n)*Math.max(1,half*2-10);
    r(x,y,3+n%3,2,n%2?p.rock[1]:p.rock[3]);
   }
  }

  // VEGETACION COLGANTE

  for(let n=0;n<12;n++){
   const x=(n-5.5)*i.w*.07;
   const y=i.h*.28+Math.sin(n*.8)*7;
   const h=14+rnd(n+190)*22;
   const color=i.id==="corrupted"?"#9562b1":p.leaf[0];

   r(x,y,5,h,color);
   r(x+5,y+7,4,11,p.leaf[1]);
   r(x-4,y+12,4,7,p.leaf[2]);
  }

  // TERRENO DETALLADO

  for(const row of rows){
   const y=row.y,l=row.left,rr=row.right;

   r(l,y,rr-l,5,p.edge);

   for(let x=l+4;x<rr-4;x+=4){
    const v=Math.sin(x*.045+index)*.8+Math.cos(y*.069-x*.027)+rnd(Math.round((x+500)*31+y+500))*.65;
    const k=clamp(Math.round(2+v),0,4);
    r(x,y,Math.min(4,rr-4-x),4,p.grass[k]);
   }

   r(l+4,y,Math.min(4,rr-l-8),2,p.grass[4]);
   r(rr-8,y,4,3,p.grass[0]);
  }

  // CAMINOS

  for(let y=-i.h*.29;y<i.h*.33;y+=4){
   const x=Math.round(Math.sin(y*.04+index)*10);

   if(!on(x,y,14))continue;

   r(x-10,y,20,4,p.path);
   r(x-10,y,3,4,p.grass[1]);

   if(y%12<4)r(x+1,y,8,1,p.light);
  }

  // FLORES, PIEDRAS Y HIERBA

  for(let n=0;n<250;n++){
   const x=(rnd(n*3+700)-.5)*i.w;
   const y=(rnd(n*3+701)-.5)*i.h;

   if(!on(x,y,9)||Math.abs(x)<16)continue;

   if(n%11===0){
    r(x-3,y,7,2,p.edge);
    r(x-1,y-5,2,5,p.leaf[1]);
    r(x-3,y-6,6,3,n%2?p.light:"#e8c5df");
   }else if(n%7===0){
    r(x-3,y,9,3,p.rock[1]);
    r(x-2,y-3,6,4,p.rock[3]);
   }else{
    r(x,y,4,1,p.grass[n%2?0:4]);

    if(n%3===0)r(x+2,y-3,1,3,p.grass[0]);
   }
  }

  // ARBOLES HD

  function tree(x,y,scale,n){

   const z=(dx,dy,w,h,col)=>r(x+dx*scale,y+dy*scale,w*scale,h*scale,col);

   z(-13,3,26,5,"#20304038");
   z(-3,-17,6,25,p.bark);
   z(-1,0,2,7,p.light);

   if(i.id==="corrupted"){
    z(-11,-17,9,4,p.leaf[0]);
    z(-14,-24,4,11,p.leaf[0]);
    z(3,-25,10,4,p.leaf[1]);
    z(12,-30,3,9,p.leaf[1]);
    z(-3,-30,6,14,p.leaf[1]);
    z(1,-34,4,3,p.light);

   }else if(i.biome==="ice"){

    for(let j=0;j<7;j++){
     const w=8+j*4;
     z(-w/2,-36+j*4,w,7,p.leaf[0]);
     z(-w/2+2,-36+j*4,w-4,4,j%2?p.leaf[2]:p.leaf[3]);
    }

    z(-9,-14,18,3,p.leaf[3]);

   }else if(i.biome==="violet"){

    z(-17,-20,34,9,p.leaf[0]);
    z(-15,-27,30,10,p.leaf[1]);
    z(-10,-33,20,9,p.leaf[2]);
    z(-7,-34,13,3,p.leaf[3]);
    z(-11,-25,4,4,p.light);
    z(7,-20,5,3,p.leaf[3]);

   }else{

    z(-17,-19,34,12,p.leaf[0]);
    z(-15,-28,28,14,p.leaf[1]);
    z(-8,-35,20,12,p.leaf[2]);
    z(-17,-24,12,13,p.leaf[1]);
    z(7,-25,12,12,p.leaf[0]);
    z(-10,-32,10,6,p.leaf[3]);
    z(-13,-23,7,5,p.leaf[2]);
    z(3,-27,7,5,p.leaf[2]);
   }
  }

  // BOSQUES

  for(let n=0;n<15;n++){
   const angle=Math.PI+(n/14)*Math.PI;
   const x=Math.cos(angle)*i.w*.41;
   const y=Math.sin(angle)*i.h*.39;

   if(on(x,y,13))tree(x,y,.65+rnd(1200+n)*.42,n);
  }

  for(const side of [-1,1]){
   const x=side*i.w*.37,y=i.h*.15;

   if(on(x,y,12))tree(x,y,.75,0);
  }

  // CRISTALES

  function gem(x,y,k){
   r(x-9*k,y-2,18*k,5*k,p.rock[1]);
   r(x-5*k,y-17*k,10*k,17*k,"#4484a7");
   r(x-3*k,y-22*k,6*k,5*k,"#baf3ff");
   r(x-2*k,y-16*k,3*k,13*k,"#e5ffff");
   r(x+2*k,y-14*k,3*k,10*k,"#7ecfea");
   r(x+6*k,y-10*k,5*k,11*k,"#a28acd");
   r(x+7*k,y-13*k,3*k,4*k,"#e2ceff");
  }

  for(let n=0;n<5;n++){
   const x=i.w*(.12+n*.045);
   const y=i.h*(.10+(n%2)*.12);

   if(on(x,y,12))gem(x,y,.54+rnd(1300+n)*.4);
  }

  // CAMPAMENTO

  if(i.id==="home"){
   const x=-i.w*.24,y=i.h*.02;

   r(x-18,y+7,36,5,"#283d4150");
   r(x-14,y-6,28,15,"#48678c");

   for(let k=0;k<7;k++){
    r(x-2-k*2,y-20+k*2,4+k*4,3,"#80acc9");
   }

   r(x-5,y-1,10,10,"#293b59");
   r(x+20,y-24,3,33,p.bark);
   r(x+23,y-24,15,9,"#7de5db");
   r(x+24,y-20,12,2,"#daf7e7");
  }

  // LAGOS Y CASCADAS

  if(i.biome==="water"){
   const x=i.w*.18,y=i.h*.14;

   for(let j=-19;j<=19;j+=3){
    const width=Math.sqrt(Math.max(0,1-(j/20)**2))*40;

    r(x-width,y+j,width*2,4,"#397f91");
    r(x-width+3,y+j,Math.max(0,width*2-6),3,"#63bfd2");

    if(j%6===-1||j%6===2)r(x-width*.6,y+j,width,1,"#b0eef1");
   }

   r(x,y+11,14,i.h*.25,"#4799b6");
   r(x+3,y+11,6,i.h*.25,"#a3e2ee");
   r(x-27,y-11,13,4,"#417f6f");
   r(x-25,y-12,5,3,"#e8add1");
  }

  // RUINAS ANTIGUAS

  if(i.id==="ruins"||i.id==="sky"){
   const x=-i.w*.22,y=i.h*.04;

   r(x-27,y+6,58,5,p.rock[0]);
   r(x-24,y+2,52,5,"#b7b4aa");

   for(let n=0;n<3;n++){
    const a=x-18+n*17;
    r(a,y-35,10,37,"#879aa7");
    r(a+2,y-32,3,32,"#d6d8c9");
    r(a-3,y-39,16,5,"#d2ccba");
    r(a+7,y-22,2,13,"#697d8d");
   }

   r(x-22,y-43,45,5,"#b9c1bd");
   r(x-6,y-48,13,5,p.light);
  }

  if(i.id==="moon"||i.id==="frost"){
   gem(-i.w*.18,7,1.7);
  }

  // PORTALES

  if(i.id==="corrupted"||i.id==="astral"){

   const dark=i.id==="corrupted";

   r(-29,6,58,9,p.rock[0]);
   r(-25,2,50,6,p.rock[2]);
   r(-24,-39,11,42,p.rock[2]);
   r(13,-39,11,42,p.rock[2]);
   r(-21,-36,4,36,p.rock[3]);
   r(17,-36,4,36,p.rock[3]);
   r(-20,-49,40,11,p.rock[3]);
   r(-13,-37,26,40,dark?"#211a32":"#283354");
   r(-6,-56,12,7,p.light);

   for(let n=0;n<5;n++){
    const x=-88+n*40;
    r(x,41,15,3,p.light);
    r(x+13,35,3,8,p.light);
   }
  }

  i.sprite=s;
  i.offsetX=mx;
  i.offsetY=my;
 }

 // ACTUALIZAR TODAS LAS ISLAS

 islands.forEach(rebuild);

 if(window.fsRealm?.zones){
  window.fsRealm.zones.forEach((i,n)=>rebuild(i,30+n));
 }

 // NUBES HD

 const c=cloud.getContext("2d");

 c.clearRect(0,0,cloud.width,cloud.height);

 const r=(x,y,w,h,color)=>R(c,x,y,w,h,color);

 r(4,29,116,12,"#97bacd");
 r(11,25,103,10,"#bcd8e3");
 r(16,17,93,13,"#d7e9ef");
 r(28,10,67,14,"#edf6f8");
 r(43,3,33,12,"#f9fcff");
 r(22,15,31,5,"#f4fafb");
 r(76,19,28,7,"#edf7fa");
 r(22,33,82,5,"#b0cedb");

 // MINIATURA DEL MENU

 const cover=document.querySelector("#fs-cover canvas");

 if(cover){
  const g=cover.getContext("2d");
  g.clearRect(0,0,cover.width,cover.height);
  g.imageSmoothingEnabled=false;
  g.drawImage(home.sprite,0,0,home.sprite.width,home.sprite.height,21,4,138,92);
 }

})();

// FRAGMENTED SKY - ARTE FINAL
(()=>{
 if(window.fsArt)return;
 const art=window.fsArt={player:{},fauna:{}};
 function sprite(w,h,paint){
  const s=document.createElement("canvas");
  s.width=w;s.height=h;
  const c=s.getContext("2d");
  paint((x,y,w,h,color)=>R(c,x,y,w,h,color));
  return s;
 }

 // EXPLORADOR: 4 direcciones y 4 fotogramas.
 for(const dir of ["down","up","left","right"]){
  art.player[dir]=[0,1,2,3].map(f=>sprite(24,30,r=>{
   const k=[0,2,0,-2][f];
   r(6,22,5,5+k,"#25364e");r(13,22,5,5-k,"#25364e");
   r(5,26+k,7,3,"#1c283a");r(12,26-k,7,3,"#1c283a");
   r(6,26+k,4,1,"#718796");r(13,26-k,4,1,"#718796");
   r(5,13,14,10,"#293c58");r(7,13,10,9,"#6687b2");
   r(7,14,3,6,"#9bbad7");r(15,14,2,8,"#476487");
   r(3,14,4,7,"#476487");r(17,14,4,7,"#476487");
   r(4,20,3,2,"#e7ac84");r(17,20,3,2,"#e7ac84");
   r(7,21,10,2,"#674e46");r(11,21,3,2,"#f4d491");
   r(7,5,10,8,"#deab86");r(8,6,8,5,"#f5ceaa");
   r(6,2,12,5,"#344a70");r(8,0,8,3,"#7a99be");
   r(7,3,10,2,"#abcce5");r(5,6,14,2,"#273d62");
   r(6,12,12,3,"#53c9c8");r(7,12,9,1,"#c2fff0");
   r(18,13,4,4+(f%2)*2,"#3f9aa9");r(19,13,2,3,"#8be4dd");
   if(dir==="up"){
    r(7,8,10,5,"#536e95");r(7,15,10,7,"#8a704f");
    r(8,15,8,3,"#d6b57e");r(10,18,4,3,"#bc985f");
    r(11,18,2,1,"#ffe5ac");
   }else{
    if(dir!=="right")r(9,9,2,2,"#172a3d");
    if(dir!=="left")r(14,9,2,2,"#172a3d");
    if(dir==="down")r(11,11,3,1,"#b37d62");
    if(dir==="left"||dir==="right")r(dir==="left"?17:3,15,4,7,"#b29467");
   }
  }));
 }

 // SIETE CRIATURAS: formas y colores propios.
 const colors={
  green:["#385d4c","#76ac65","#cbe6a0"],
  violet:["#503e78","#a084c7","#f4d0f5"],
  water:["#286779","#57babc","#b3fff1"],
  gold:["#765136","#ce9747","#ffe09a"],
  ice:["#658ca4","#a9d7e9","#f1ffff"],
  bird:["#384b78","#789ed1","#e3f3ff"],
  moth:["#97744a","#d9b86b","#fff0c0"]
 };
 for(const [type,[d,m,l]] of Object.entries(colors)){
  art.fauna[type]=[0,1].map(f=>sprite(28,24,r=>{
   if(type==="bird"){
    r(3,12,8,4,d);r(8,10,15,8,m);r(18,7,7,9,l);
    r(21,9,2,2,"#24314a");r(25,11,3,3,"#f5c16a");
    r(9,f?14:2,12,10,d);r(11,f?15:3,8,6,m);
    r(13,f?16:4,4,3,l);return;
   }
   if(type==="moth"){
    const q=f?3:0;
    r(11,5,6,16,d);r(3+q,4,10-q,10,m);r(15,4,10-q,10,m);
    r(5+q,6,5,5,l);r(17,6,5,5,l);
    r(6,14,6,6,m);r(16,14,6,6,m);
    r(12,2,1,4,l);r(16,2,1,4,l);return;
   }
   r(4,11,19,9,d);r(6,9,15,9,m);r(8,10,8,3,l);
   r(18,8,9,10,m);r(22,11,2,2,"#26344b");r(24,15,3,2,l);
   r(7,19-f*2,5,4,d);r(17,18+f*2,5,4,d);
   if(type==="green"){
    r(1,12,6,5,l);r(17,4,10,4,d);r(19,1,6,4,m);
    r(20,2,2,2,l);r(24,5,2,2,l);
   }else if(type==="violet"){
    r(0,5,7,11,m);r(0,5,4,4,l);
    r(18,2,4,7,d);r(24,2,3,7,d);r(19,4,2,3,l);
   }else if(type==="water"){
    r(16,4,3,7,"#e69cbb");r(25,4,3,7,"#e69cbb");
    r(1,9,6,4,l);r(6,16,15,3,l);
   }else if(type==="gold"){
    r(5,8,17,11,l);r(7,9,13,8,m);r(13,8,2,11,d);
    r(8,10,3,3,l);r(17,10,3,3,l);
    r(19,4,2,5,d);r(25,4,2,5,d);
   }else{
    r(18,0,4,10,l);r(24,1,3,9,m);r(19,2,1,6,"#e9becd");
    r(1,12,6,5,l);
   }
  }));
 }

 // EDIFICIOS DE MADERA, PIEDRA Y CRISTAL.
 const buildings={};
 for(const type of ["house","workshop","storage","generator"]){
  buildings[type]=sprite(52,60,(paint)=>{
   const r=(x,y,w,h,c)=>paint(x+26,y+44,w,h,c);
   r(-21,9,42,5,"#22374950");
   r(-18,7,36,6,"#465b68");r(-16,8,32,3,"#a8b6b4");
   if(type==="generator"){
    r(-17,2,34,8,"#425871");r(-14,-13,28,17,"#7691ac");
    r(-12,-11,5,12,"#b5ceda");r(9,-11,3,12,"#475f83");
    r(-10,-22,20,17,"#345b90");r(-6,-29,12,23,"#58c2df");
    r(-3,-26,5,18,"#e5ffff");r(5,-19,3,9,"#8ce7f2");
    r(-13,0,5,3,"#ffdc87");r(8,0,5,3,"#ffdc87");return;
   }
   r(-17,-16,34,25,type==="workshop"?"#847e79":"#ceaa79");
   for(let y=-13;y<9;y+=5){
    r(-17,y,34,1,"#806349");
    for(let x=-13;x<17;x+=11)r(x+(y%2?2:0),y,1,4,"#a98766");
   }
   r(-17,-16,3,25,"#715745");r(14,-16,3,25,"#715745");
   if(type==="house"){
    for(let j=0;j<7;j++){
     const w=6+j*5,y=-37+j*3;
     r(-w/2,y,w,4,"#8f4f48");r(-w/2+2,y,w-4,2,"#cd8061");
    }
    r(-20,-17,40,4,"#684640");
    r(-5,-3,10,12,"#554638");r(-3,-1,6,10,"#987251");r(1,3,2,2,"#e6cd89");
    for(const x of [-13,7]){
     r(x,-11,7,8,"#4c5d71");r(x+1,-10,5,6,"#ffdfa0");r(x+3,-10,1,6,"#9d876b");
    }
   }else if(type==="workshop"){
    r(8,-40,8,23,"#635552");r(6,-41,12,4,"#b0a294");
    r(-20,-23,40,7,"#3b566b");r(-18,-23,36,2,"#82a3b7");
    r(-12,-8,24,17,"#3e3f48");r(-8,-4,16,9,"#f1a253");
    r(-5,-1,10,5,"#fff0b8");
   }else{
    r(-20,-22,40,7,"#7f6049");r(-18,-22,36,3,"#e0bf8e");
    for(const x of [-15,1]){
     r(x,-12,14,20,"#8a6546");r(x+2,-10,10,16,"#c9a374");
     r(x+2,-10,2,16,"#e4c395");r(x+10,-10,2,16,"#a37a50");
     r(x+2,-3,10,2,"#795d49");
    }
   }
  });
 }
 art.building=(b,x,y,time)=>{
  const img=buildings[b.type];if(!img)return;
  ctx.drawImage(img,x-26,y-44);
  if(b.type==="workshop"){
   for(let n=0;n<3;n++){
    const t=(time*8+n*6)%18;
    R(ctx,x+9+Math.sin(t)*3,y-43-t,3+t/5,3+t/5,"#d5e3ea70");
   }
  }
  if(b.type==="generator")
   R(ctx,x-2,y-25,4,4,Math.floor(time*4)%2?"#fff5bd":"#c1ffff");
 };

 // PUENTES CON TABLONES Y LISTONES, MISMA ANCHURA JUGABLE.
 let painted=false;
 window.fsDrawBridges=()=>{
  painted=true;
  ctx.save();
  for(const b of window.fsBridges||[]){
   const dx=b.v.x-b.u.x,dy=b.v.y-b.u.y,len=Math.hypot(dx,dy);
   if(len<1)continue;
   ctx.save();ctx.translate(b.u.x,b.u.y);ctx.rotate(Math.atan2(dy,dx));
   R(ctx,0,-12,len,24,"#3a3744");
   R(ctx,0,-10,len,20,"#a07550");
   for(let x=0;x<len;x+=8){
    const width=Math.min(7,len-x);
    R(ctx,x,-9,width,18,"#d2ac7d");R(ctx,x,-9,width,2,"#f3d5a3");
    R(ctx,x,7,width,2,"#916746");
    if(x%16===0){R(ctx,x+2,-7,2,2,"#6e5141");R(ctx,x+2,5,2,2,"#6e5141");}
   }
   R(ctx,0,-11,len,2,"#eccea0");R(ctx,0,9,len,2,"#674a36");
   ctx.restore();
  }
  ctx.restore();
 };

 // PARTICULAS Y LUCES: SIN MODIFICAR LA HISTORIA.
 const oldDraw=draw;
 draw=function(time){
  painted=false;oldDraw(time);
  if(window.fsMenu?.paused||window.fsAstral?.trial?.active)return;
  const realm=window.fsRealm;
  if(!painted&&!realm?.active)return;
  ctx.save();
  if(realm?.active)ctx.setTransform(1,0,0,1,0,0);
  else ctx.setTransform(camera.zoom,0,0,camera.zoom,-Math.round(camera.x*camera.zoom),-Math.round(camera.y*camera.zoom));
  function portal(x,y,color){
   for(let n=0;n<(window.fsMenu?.low?5:13);n++){
    const a=time*.9+n*6.283/13;
    const t=(time*9+n*7)%27;
    ctx.globalAlpha=.35+.35*Math.sin(a)**2;
    R(ctx,x+Math.cos(a)*32,y-20+Math.sin(a)*38,2,2,color);
    R(ctx,x+Math.sin(a*2)*19,y-t,2,2,color);
   }
   ctx.globalAlpha=1;
  }
  if(realm?.active){
   const p=window.fsReturnPortal;if(p)portal(p.x,p.y,"#a6fff0");
  }else{
   const is=window.fsCorrupted?.island;
   if(is&&window.fsQuest?.done)portal(is.x,is.y,"#e0a8ff");
   const a=window.fsAstral?.island;
   if(a&&realm?.done)portal(a.x,a.y,"#ffe6a4");
   const p=window.fsPlayer;
   if(p&&!window.fsMovement?.falling&&!window.fsMenu?.low){
    const h=(window.fsWeather?.minutes??720)/60;
    for(let n=0;n<18;n++){
     const x=p.island.x+(rand(420,n)-.5)*p.island.w;
     const y=p.island.y+(rand(421,n)-.5)*p.island.h;
     if(!inside(p.island,x,y))continue;
     ctx.globalAlpha=.2+.45*Math.sin(time*1.6+n)**2;
     R(ctx,x+Math.sin(time+n)*7,y-12+Math.cos(time*.7+n)*5,2,2,h<6||h>18?"#fff1a0":"#e3fff0");
    }
   }
  }
  ctx.restore();
 };
})();
