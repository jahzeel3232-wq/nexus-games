
"use strict";

const canvas=document.getElementById("game");
const ctx=canvas.getContext("2d");

const W=canvas.width;
const H=canvas.height;

const TILE=32;
const COLS=80;
const ROWS=60;

const WORLD_W=COLS*TILE;
const WORLD_H=ROWS*TILE;

const map=[];

const camera={
 x:0,
 y:0,
 zoom:1
};

const keys=new Set();

const $=id=>document.getElementById(id);

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));

// GENERADOR DE TERRENO

function rand(x,y,s=0){

 let n=
  Math.imul(x+17,374761393)^
  Math.imul(y+51,668265263)^
  Math.imul(s+3,1274126177);

 n=Math.imul(
  n^(n>>>13),
  1274126177
 );

 return ((n^(n>>>16))>>>0)/4294967296;
}

function noise(x,y){

 return Math.sin(x*.22)+
 Math.cos(y*.25)+
 Math.sin((x+y)*.15);

}

function river(y){

 return 47+
 Math.sin(y*.18)*5+
 Math.sin(y*.067)*5;

}

// CREAR MAPA MEDIEVAL

for(let y=0;y<ROWS;y++){

 const row=[];

 for(let x=0;x<COLS;x++){

  const dist=Math.abs(x-river(y));

  const mountains=Math.max(

   1-Math.hypot(
    (x-14)/14,
    (y-9)/13
   ),

   1-Math.hypot(
    (x-68)/12,
    (y-12)/14
   )

  );

  const clearing=
   x>27&&x<43&&y>23&&y<39;

  let kind="grass";

  if(dist<2.1){

   kind="water";

  }else if(dist<3.5){

   kind="sand";

  }else if(
   mountains>.22&&
   rand(x,y,4)>.19
  ){

   kind="mountain";

  }else if(
   !clearing&&
   noise(x,y)>.25&&
   rand(x,y,2)>.20
  ){

   kind="forest";

  }

  row.push({
   kind,
   variant:rand(x,y,8)
  });

 }

 map.push(row);

}

// HERRAMIENTA GRÁFICA

function R(g,x,y,w,h,c){

 g.fillStyle=c;

 g.fillRect(x,y,w,h);

}

// OPTIMIZACIÓN DEL TERRENO

const ground=document.createElement("canvas");

ground.width=WORLD_W;
ground.height=WORLD_H;

const g=ground.getContext("2d");

// PALETA DE TEXTURAS

const terrain={

 grass:[
  "#78984e","#83a357","#5d8144"
 ],

 forest:[
  "#557a43","#64864a","#3e6540"
 ],

 sand:[
  "#c7b585","#b9a274","#d6c295"
 ],

 mountain:[
  "#7c8572","#90988a","#646e63"
 ],

 water:[
  "#397c8d","#40899a","#306c80"
 ]

};

// DIBUJAR TEXTURAS DEL SUELO

for(let y=0;y<ROWS;y++){

 for(let x=0;x<COLS;x++){

  const t=map[y][x];

  const p=terrain[t.kind];

  const a=x*TILE;
  const b=y*TILE;

  R(g,a,b,TILE,TILE,p[0]);

  for(let i=0;i<15;i++){

   const u=Math.floor(
    rand(x,y,i+20)*16
   )*2;

   const v=Math.floor(
    rand(x,y,i+40)*16
   )*2;

   R(
    g,
    a+u,b+v,
    2+2*(i%3),2,
    p[1+i%2]
   );

  }

  // FLORES EN LA PRADERA

  if(t.kind==="grass"&&t.variant>.88){

   R(g,a+12,b+16,2,4,"#50733a");
   R(g,a+10,b+14,6,2,"#ebd18c");
   R(g,a+12,b+12,2,5,"#f3e1ad");

  }

 }

}

// TEXTURA ORIGINAL DE ÁRBOLES

const tree=[

 "......hh......",
 "....hhllhh....",
 "...hllllllh...",
 "..hllmlmlllh..",
 ".hllmmmmlllH..",
 ".hllmmmmmmHH..",
 "hllmmmmmmmmHH.",
 "hmmmmmmmmmHHH.",
 ".hmmmmmmHHHH..",
 "..HHmmHHHHH...",
 "....HHHHH.....",
 "......tt......",
 "......tt......",
 ".....ttt......"

];

const treeColors={

 h:"#3d7545",
 l:"#84a85a",
 m:"#54874b",
 H:"#285738",
 t:"#785841"

};

// TEXTURA ORIGINAL DE MONTAÑAS

const peak=[

 ".......s.......",
 "......sss......",
 ".....sssdd.....",
 "....slsdddr....",
 "...sllldddrr...",
 "...lllllddrr...",
 "..llllllldrrr..",
 ".llllllllrrrrr.",
 ".llmllmllrrrrr.",
 "llllmllmmrrrrrr",
 "llmmmllmmmmrrrr",
 ".mmmmmmmmmmrrr."

];

const rockColors={

 s:"#e4e5d4",
 l:"#a9b1ad",
 m:"#818d89",
 d:"#b9c5c4",
 r:"#5b6b6a"

};

// GENERADOR DE SPRITES

function sprite(rows,colors,x,y,scale){

 rows.forEach((row,j)=>{

  for(let i=0;i<row.length;i++){

   const color=colors[row[i]];

   if(color){

    R(
     ctx,
     x+i*scale,
     y+j*scale,
     scale,scale,
     color
    );

   }

  }

 });

}

// ÁRBOLES ANIMADOS

function treeAt(x,y,time){

 const a=x*TILE;
 const b=y*TILE;

 const offset=
 Math.floor(rand(x,y,91)*8)-4;

 // SOMBRA

 R(
  ctx,
  a+7+offset,
  b+23,
  23,7,
  "#3d5c38"
 );

 // MOVIMIENTO DEL VIENTO

 const sway=Math.round(

  Math.sin(time*1.6+x*.75+y*.3)

 );

 sprite(
  tree,
  treeColors,
  a+2+offset+sway,
  b-7,
  2
 );

}

// MONTAÑAS

function rockAt(x,y){

 const a=x*TILE;
 const b=y*TILE;

 R(ctx,a+3,b+24,29,7,"#5a6b58");

 sprite(
  peak,
  rockColors,
  a+1,b-2,
  2
 );

}

// LÍMITES DE LA CÁMARA

function boundCamera(){

 camera.x=clamp(

  camera.x,

  0,

  Math.max(
   0,WORLD_W-W/camera.zoom
  )

 );

 camera.y=clamp(

  camera.y,

  0,

  Math.max(
   0,WORLD_H-H/camera.zoom
  )

 );

}

// CENTRAR EN EL TERRENO INICIAL

function center(){

 camera.x=36*TILE-W/(2*camera.zoom);

 camera.y=31*TILE-H/(2*camera.zoom);

 boundCamera();

}

// SISTEMA DE ZOOM

function zoomAt(value,sx=W/2,sy=H/2){

 const wx=camera.x+sx/camera.zoom;

 const wy=camera.y+sy/camera.zoom;

 camera.zoom=clamp(value,.65,2.5);

 camera.x=wx-sx/camera.zoom;

 camera.y=wy-sy/camera.zoom;

 boundCamera();

 $("zoom").textContent=

 Math.round(camera.zoom*100)+"%";

}

// ARRASTRAR MAPA CON RATÓN O DEDO

let drag=null;

function localPoint(e){

 const r=canvas.getBoundingClientRect();

 return {

  x:(e.clientX-r.left)*W/r.width,

  y:(e.clientY-r.top)*H/r.height

 };

}

canvas.addEventListener("pointerdown",e=>{

 const p=localPoint(e);

 drag={
  id:e.pointerId,
  x:p.x,
  y:p.y
 };

 canvas.setPointerCapture(e.pointerId);

 canvas.classList.add("dragging");

});

canvas.addEventListener("pointermove",e=>{

 if(!drag||drag.id!==e.pointerId)return;

 const p=localPoint(e);

 camera.x-=(p.x-drag.x)/camera.zoom;

 camera.y-=(p.y-drag.y)/camera.zoom;

 drag.x=p.x;
 drag.y=p.y;

 boundCamera();

});

function endDrag(e){

 if(drag&&drag.id===e.pointerId){

  drag=null;

  canvas.classList.remove("dragging");

 }

}

for(const ev of [

 "pointerup",

 "pointercancel",

 "lostpointercapture"

]){

 canvas.addEventListener(ev,endDrag);

}

// ZOOM CON LA RUEDA DEL RATÓN

canvas.addEventListener("wheel",e=>{

 e.preventDefault();

 const p=localPoint(e);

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

  "arrowup","arrowdown",

  "arrowleft","arrowright"

 ].includes(k)){

  e.preventDefault();

  keys.add(k);

 }

});

window.addEventListener("keyup",e=>{

 keys.delete(e.key.toLowerCase());

});

window.addEventListener("blur",()=>keys.clear());

// BOTONES DE ZOOM

$("plus").onclick=()=>zoomAt(camera.zoom*1.2);

$("minus").onclick=()=>zoomAt(camera.zoom/1.2);

$("center").onclick=center;

// MOVIMIENTO DE LA CÁMARA

function update(dt){

 const speed=265/camera.zoom;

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

 camera.x+=dx*speed*dt;

 camera.y+=dy*speed*dt;

 boundCamera();

}

// DIBUJAR MAPA

function draw(time){

 ctx.imageSmoothingEnabled=false;

 ctx.setTransform(1,0,0,1,0,0);

 ctx.clearRect(0,0,W,H);

 ctx.setTransform(

  camera.zoom,0,

  0,camera.zoom,

  -Math.round(camera.x*camera.zoom),

  -Math.round(camera.y*camera.zoom)

 );

 ctx.drawImage(ground,0,0);

 // DIBUJAR SOLO LA ZONA VISIBLE

 const left=clamp(

  Math.floor(camera.x/TILE)-1,

  0,COLS-1

 );

 const right=clamp(

  Math.ceil(
   (camera.x+W/camera.zoom)/TILE
  )+1,

  0,COLS-1

 );

 const top=clamp(

  Math.floor(camera.y/TILE)-1,

  0,ROWS-1

 );

 const bottom=clamp(

  Math.ceil(
   (camera.y+H/camera.zoom)/TILE
  )+1,

  0,ROWS-1

 );

 // AGUA EN MOVIMIENTO

 for(let y=top;y<=bottom;y++){

  for(let x=left;x<=right;x++){

   if(map[y][x].kind!=="water")continue;

   const a=x*TILE;
   const b=y*TILE;

   for(let i=0;i<3;i++){

    const off=Math.floor(

     (time*12+x*7+y*3+i*11)%24

    );

    R(

     ctx,

     a+3,b+off,

     7+i*4,2,

     i===0?"#82bbbf":"#529ba8"

    );

   }

  }

 }

 // BOSQUES Y MONTAÑAS

 for(let y=top;y<=bottom;y++){

  for(let x=left;x<=right;x++){

   const t=map[y][x];

   if(t.kind==="forest"){

    treeAt(x,y,time);

   }

   if(t.kind==="mountain"){

    rockAt(x,y);

   }

  }

 }

 ctx.setTransform(1,0,0,1,0,0);

 // MOSTRAR COORDENADAS

 const tx=Math.floor(

  (camera.x+W/(2*camera.zoom))/TILE

 );

 const ty=Math.floor(

  (camera.y+H/(2*camera.zoom))/TILE

 );

 $("position").textContent=

 "Territorio: "+COLS+" × "+ROWS+

 " · Coordenadas "+tx+", "+ty;

}

// BUCLE PRINCIPAL

let last=0;

let elapsed=0;

function loop(now){

 const dt=last?

 Math.min((now-last)/1000,.05):0;

 last=now;

 if(!document.hidden){

  elapsed+=dt;

  update(dt);

  draw(elapsed);

 }

 requestAnimationFrame(loop);

}

center();

requestAnimationFrame(loop);

// KINGDOM RISE - OPTIMIZACIÓN DEL MAPA

(() => {

 if(window.krOptimized)return;

 window.krOptimized=true;

 // PREPARAR TEXTURAS UNA SOLA VEZ

 function buffer(w,h){

  const c=document.createElement("canvas");

  c.width=w;
  c.height=h;

  return c;

 }

 function pixels(target,rows,colors,x,y){

  const g=target.getContext("2d");

  rows.forEach((row,j)=>{

   for(let i=0;i<row.length;i++){

    if(colors[row[i]]){

     R(
      g,
      x+i*2,
      y+j*2,
      2,2,
      colors[row[i]]
     );

    }

   }

  });

 }

 // TEXTURAS DE ÁRBOLES OPTIMIZADAS

 const trees=[-1,0,1].map(sway=>{

  const c=buffer(38,40);

  const g=c.getContext("2d");

  R(g,9,30,23,7,"#3d5c38");

  pixels(
   c,
   tree,
   treeColors,
   4+sway,
   0
  );

  return c;

 });

 // TEXTURAS DE MONTAÑAS

 const mountain=buffer(34,36);

 R(
  mountain.getContext("2d"),
  3,26,29,7,
  "#5a6b58"
 );

 pixels(
  mountain,
  peak,
  rockColors,
  1,0
 );

 // OPTIMIZAR ANIMACIÓN DEL AGUA

 const waterFrames=Array.from(

  {length:24},

  (_,phase)=>{

   const c=buffer(32,32);

   const g=c.getContext("2d");

   for(let i=0;i<3;i++){

    const off=(phase+i*11)%24;

    R(

     g,

     3,off,

     7+i*4,2,

     i===0?"#82bbbf":"#529ba8"

    );

   }

   return c;

  }

 );

 // CONFIGURACIÓN GRÁFICA

 let light=true;

 try{

  light=

   localStorage.getItem("kr.quality")!=="high";

 }catch(e){}

 let lastRender=-1;

 let lastPosition="";

 const quality=document.createElement("button");

 quality.type="button";

 document.querySelector(".tools").append(quality);

 function showQuality(){

  quality.textContent=

   light?

   "Gráficos: ligero":

   "Gráficos: alto";

 }

 quality.addEventListener("click",()=>{

  light=!light;

  lastRender=-1;

  showQuality();

  try{

   localStorage.setItem(

    "kr.quality",

    light?"low":"high"

   );

  }catch(e){}

 });

 showQuality();

 // NUEVO SISTEMA DE DIBUJO

 draw=function(time){

  const interval=light?1/24:1/40;

  if(

   lastRender>=0&&

   time-lastRender<interval

  )return;

  lastRender=time;

  ctx.imageSmoothingEnabled=false;

  ctx.setTransform(1,0,0,1,0,0);

  ctx.clearRect(0,0,W,H);

  ctx.setTransform(

   camera.zoom,0,

   0,camera.zoom,

   -Math.round(camera.x*camera.zoom),

   -Math.round(camera.y*camera.zoom)

  );

  // RECORTAR EL MAPA PARA AHORRAR RECURSOS

  const sx=Math.max(

   0,

   Math.floor(camera.x)-2

  );

  const sy=Math.max(

   0,

   Math.floor(camera.y)-2

  );

  const ex=Math.min(

   WORLD_W,

   Math.ceil(camera.x+W/camera.zoom)+2

  );

  const ey=Math.min(

   WORLD_H,

   Math.ceil(camera.y+H/camera.zoom)+2

  );

  ctx.drawImage(

   ground,

   sx,sy,

   ex-sx,ey-sy,

   sx,sy,

   ex-sx,ey-sy

  );

  // CALCULAR ZONA VISIBLE

  const left=clamp(

   Math.floor(camera.x/TILE)-1,

   0,COLS-1

  );

  const right=clamp(

   Math.ceil(
    (camera.x+W/camera.zoom)/TILE
   )+1,

   0,COLS-1

  );

  const top=clamp(

   Math.floor(camera.y/TILE)-1,

   0,ROWS-1

  );

  const bottom=clamp(

   Math.ceil(
    (camera.y+H/camera.zoom)/TILE
   )+1,

   0,ROWS-1

  );

  // AGUA ANIMADA OPTIMIZADA

  const phase=Math.floor(

   time*(light?6:12)

  );

  for(let y=top;y<=bottom;y++){

   for(let x=left;x<=right;x++){

    if(map[y][x].kind==="water"){

     const index=

      (phase+x*7+y*3)%24;

     ctx.drawImage(

      waterFrames[index],

      x*TILE,

      y*TILE

     );

    }

   }

  }

  // VEGETACIÓN OPTIMIZADA

  const wind=

   light?Math.floor(time*5)/5:time;

  for(let y=top;y<=bottom;y++){

   for(let x=left;x<=right;x++){

    const t=map[y][x];

    const a=x*TILE;

    const b=y*TILE;

    if(t.kind==="forest"){

     const offset=

      Math.floor(rand(x,y,91)*8)-4;

     const frame=

      Math.round(

       Math.sin(wind*1.6+x*.75+y*.3)

      )+1;

     ctx.drawImage(

      trees[frame],

      a+offset-2,

      b-7

     );

    }else if(t.kind==="mountain"){

     ctx.drawImage(

      mountain,

      a,

      b-2

     );

    }

   }

  }

  ctx.setTransform(1,0,0,1,0,0);

  // ACTUALIZAR COORDENADAS SOLO CUANDO CAMBIAN

  const tx=Math.floor(

   (camera.x+W/(2*camera.zoom))/TILE

  );

  const ty=Math.floor(

   (camera.y+H/(2*camera.zoom))/TILE

  );

  const pos=

   "Territorio: "+COLS+" × "+ROWS+

   " · Coordenadas "+tx+", "+ty;

  if(pos!==lastPosition){

   $("position").textContent=pos;

   lastPosition=pos;

  }

 };

})();

// KINGDOM RISE - AMBIENTE Y CLIMA

(() => {

 if(window.krAmbiente)return;

 window.krAmbiente=true;

 // MEJORAR TEXTURAS DEL TERRENO

 for(let y=0;y<ROWS;y++){

  for(let x=0;x<COLS;x++){

   const t=map[y][x];

   const a=x*TILE;

   const b=y*TILE;

   const n=rand(x,y,115);

   // HIERBA

   if(t.kind==="grass"&&n>.35){

    const u=4+Math.floor(
     rand(x,y,116)*20
    );

    const v=5+Math.floor(
     rand(x,y,117)*20
    );

    R(g,a+u,b+v,2,5,"#567a3b");

    R(g,a+u-2,b+v+2,6,2,"#668e40");

    R(g,a+u+2,b+v-2,2,3,"#a2b76a");

   }

   // DETALLES DEL BOSQUE

   if(t.kind==="forest"&&n>.65){

    R(g,a+3,b+24,6,3,"#a58b56");

    R(g,a+5,b+22,3,2,"#c2a56b");

   }

   // PIEDRAS EN LAS ORILLAS

   if(t.kind==="sand"){

    R(g,a+6,b+7,4,2,"#a89876");

    R(g,a+20,b+22,3,2,"#e2d0a2");

   }

   // DETALLES DEL RÍO

   if(t.kind==="water"){

    if(
     x>0&&
     map[y][x-1].kind!=="water"
    ){

     R(g,a,b,2,32,"#78aba1");

    }

    if(
     x<COLS-1&&
     map[y][x+1].kind!=="water"
    ){

     R(g,a+30,b,2,32,"#78aba1");

    }

    // RÁPIDOS DEL RÍO

    if(y===17){

     R(g,a+2,b+14,28,4,"#74b8bc");

     R(g,a+4,b+20,17,2,"#b0d9d0");

    }

   }

  }

 }

 // CAPA DE EFECTOS VISUALES OPTIMIZADA

 const frame=document.querySelector(".map-frame");

 const layer=document.createElement("canvas");

 layer.width=480;

 layer.height=288;

 layer.id="kr-weather";

 layer.setAttribute("aria-hidden","true");

 layer.style.cssText=

  "position:absolute;inset:0;width:100%;height:100%;"+

  "pointer-events:none;z-index:1;image-rendering:pixelated";

 frame.append(layer);

 const fx=layer.getContext("2d");

 const mapLabel=frame.querySelector(".map-label");

 if(mapLabel){

  mapLabel.style.zIndex="2";

 }

 // INTERFAZ DEL CLIMA

 const status=document.createElement("div");

 status.style.cssText=

  "display:flex;flex-wrap:wrap;gap:10px;align-items:center;"+

  "padding:8px 0;color:#e5c68d;font-weight:700;font-size:13px";

 const clock=document.createElement("span");

 const weather=document.createElement("span");

 const button=document.createElement("button");

 button.type="button";

 status.append(clock,weather,button);

 frame.before(status);

 // TIPOS DE CLIMA

 const options=[

  "auto",

  "clear",

  "rain",

  "fog"

 ];

 const names={

  auto:"Automático",

  clear:"Despejado",

  rain:"Lluvia",

  fog:"Niebla"

 };

 let weatherMode="auto";

 let time=0;

 let refresh=0;

 // GUARDAR PREFERENCIA DEL CLIMA

 try{

  const saved=

   localStorage.getItem("kr.weather");

  if(options.includes(saved)){

   weatherMode=saved;

  }

 }catch(e){}

 button.addEventListener("click",()=>{

  weatherMode=options[

   (options.indexOf(weatherMode)+1)%

   options.length

  ];

  try{

   localStorage.setItem(

    "kr.weather",

    weatherMode

   );

  }catch(e){}

  refresh=0;

  renderEffects();

 });

 // CLIMA AUTOMÁTICO

 function activeWeather(){

  if(weatherMode!=="auto"){

   return weatherMode;

  }

  return [

   "clear",

   "clear",

   "rain",

   "fog"

  ][Math.floor(time/45)%4];

 }

 // RELOJ E ILUMINACIÓN

 function renderEffects(){

  const hour=(8+time*24/180)%24;

  const minutes=Math.floor(hour*60);

  const hh=String(

   Math.floor(minutes/60)

  ).padStart(2,"0");

  const mm=String(

   minutes%60

  ).padStart(2,"0");

  const daylight=clamp(

   (
    Math.sin((hour-6)*Math.PI/12)+.15
   )/.65,

   0,1

  );

  const twilight=Math.max(

   0,

   1-Math.min(

    Math.abs(hour-6),

    Math.abs(hour-18)

   )/2.3

  );

  const climate=activeWeather();

  const label=

   hour<6||hour>=20?"Noche":

   hour<9?"Amanecer":

   hour<17?"Día":"Atardecer";

  clock.textContent=

   label+" · "+hh+":"+mm;

  weather.textContent=

   "Clima: "+names[climate];

  button.textContent=

   "Cambiar clima: "+names[weatherMode];

  fx.clearRect(0,0,480,288);

  // ILUMINACIÓN NOCTURNA

  fx.fillStyle=

   "rgba(13,25,63,"+

   (.48*(1-daylight))+

   ")";

  fx.fillRect(0,0,480,288);

  // AMANECER Y ATARDECER

  if(twilight>0){

   fx.fillStyle=

    "rgba(242,135,62,"+

    (.12*twilight)+

    ")";

   fx.fillRect(0,0,480,288);

  }

  // LLUVIA ANIMADA

  if(climate==="rain"){

   fx.fillStyle="rgba(49,65,78,.13)";

   fx.fillRect(0,0,480,288);

   fx.fillStyle="rgba(183,220,232,.60)";

   for(let i=0;i<55;i++){

    const x=

     ((i*73-time*38)%480+480)%480;

    const y=

     (i*127+time*155)%288;

    fx.fillRect(

     Math.floor(x),

     Math.floor(y),

     1,7

    );

    fx.fillRect(

     Math.floor(x)+1,

     Math.floor(y)-3,

     1,4

    );

   }

  }

  // NIEBLA ANIMADA

  if(climate==="fog"){

   fx.fillStyle="rgba(192,210,207,.12)";

   fx.fillRect(0,0,480,288);

   for(let i=0;i<6;i++){

    const x=

     ((i*123+time*7)%650)-170;

    const y=(i*47)%288;

    fx.fillStyle="rgba(208,224,217,.10)";

    fx.fillRect(x,y,200,21);

    fx.fillRect(x+30,y+8,170,15);

   }

  }

 }

 // ACTUALIZAR EFECTOS SIN SOBRECARGAR EL JUEGO

 const previousUpdate=update;

 update=function(dt){

  previousUpdate(dt);

  time+=dt;

  refresh-=dt;

  if(refresh<=0){

   refresh=.10;

   renderEffects();

  }

 };

 renderEffects();

})();


// KINGDOM RISE - CONSTRUCCIÓN Y RECURSOS
(() => {

 if(window.krKingdom)return;

 const catalog={
 market:{
  name:"Mercado",
  w:2,
  h:2,
  cost:{wood:35,stone:20,gold:8},
  time:5
 },
  house:{name:"Casa",cost:{wood:25,stone:10},time:3},
  farm:{name:"Granja",cost:{wood:20,gold:5},time:3,produce:{food:5}},
  lumber:{name:"Aserradero",cost:{wood:25,stone:15},time:4,produce:{wood:5}},
  mine:{name:"Mina",cost:{wood:30,gold:10},time:4,produce:{stone:4,gold:1}},
  road:{name:"Camino",cost:{stone:2},time:0},
  bridge:{name:"Puente",cost:{wood:8},time:0},
  wall:{name:"Muralla",cost:{stone:8},time:1},
  tower:{name:"Torre",cost:{wood:15,stone:40},time:4},
  gate:{name:"Puerta",w:2,h:1,cost:{wood:20,stone:35},time:4},
  castle:{name:"Castillo",w:3,h:3,cost:{wood:120,stone:135,gold:55},time:10},
  cathedral:{name:"Catedral",w:2,h:3,cost:{wood:90,stone:100,gold:40},time:9},
  arena:{name:"Coliseo",w:3,h:3,cost:{wood:100,stone:120,gold:45},time:9},
  fountain:{name:"Fuente",cost:{stone:20,gold:10},time:3}
 };

 const names={
  wood:"Madera",
  stone:"Piedra",
  gold:"Oro",
  food:"Alimentos"
 };

 const resources={
  wood:200,
  stone:140,
  gold:70,
  food:60
 };

 const buildings=new Map();
 const occupied=new Map();

 const width=t=>catalog[t].w||1;
 const height=t=>catalog[t].h||1;
 const key=(x,y)=>x+","+y;

 let selected="none",hover=null;
 let tick=0,dirty=true;

 // OCUPAR VARIAS CASILLAS

 function reserve(b){

  buildings.set(key(b.x,b.y),b);

  for(let j=0;j<height(b.type);j++){

   for(let i=0;i<width(b.type);i++){

    occupied.set(key(b.x+i,b.y+j),b);

   }

  }

 }

 function removeBuilding(b){

  buildings.delete(key(b.x,b.y));

  for(let j=0;j<height(b.type);j++){

   for(let i=0;i<width(b.type);i++){

    occupied.delete(key(b.x+i,b.y+j));

   }

  }

 }

 // GUARDAR

 function save(){

  try{
   localStorage.setItem("kr.kingdom.v1",JSON.stringify({
    resources,
    buildings:[...buildings.values()]
   }));
  }catch(e){}

 }

 try{

  const saved=JSON.parse(localStorage.getItem("kr.kingdom.v1"));

  if(saved){

   for(const k of Object.keys(resources)){

    const n=saved.resources?.[k];

    if(Number.isFinite(n)&&n>=0){

     resources[k]=Math.floor(n);

    }

   }

   for(const b of Array.isArray(saved.buildings)?saved.buildings:[]){

    if(catalog[b.type]&&Number.isInteger(b.x)&&Number.isInteger(b.y)&&
     b.x>=0&&b.x<COLS&&b.y>=0&&b.y<ROWS&&allowed(b.type,b.x,b.y)){

     reserve({
      type:b.type,
      x:b.x,
      y:b.y,
      left:clamp(Number(b.left)||0,0,catalog[b.type].time)
     });

    }

   }

  }

 }catch(e){}

 // INTERFAZ

 const frame=document.querySelector(".map-frame");

 const panel=document.createElement("section");
 panel.className="kr-build";

 const stock=document.createElement("div");
 stock.className="kr-stock";

 const buttons=document.createElement("div");
 buttons.className="kr-buttons";

 const message=document.createElement("p");
 message.className="kr-message";
 message.textContent="Elige un edificio y toca una casilla libre.";

 panel.append(stock,buttons,message);
 frame.before(panel);

 const style=document.createElement("style");

 style.textContent=
 ".kr-build{background:#203027;border:1px solid #596d4c;border-radius:9px;margin:10px 0;padding:10px}"+
 ".kr-stock{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;color:#f4ddb0;font-weight:700;margin-bottom:10px}"+
 ".kr-buttons{display:flex;flex-wrap:wrap;gap:6px}"+
 ".kr-buttons button{font-size:12px;padding:7px 10px;min-height:42px}"+
 ".kr-buttons button[aria-pressed=true]{background:#d9bc80;color:#25301e;border-color:#f4deb0}"+
 ".kr-buttons button small{display:block;font-size:10px;font-weight:400}"+
 ".kr-message{margin:8px 0 0;font-size:12px;color:#c9d5ba}";

 document.head.append(style);

 const elements={};

 function refresh(){

  let homes=0;

  for(const b of buildings.values()){
   if(b.type==="house"&&b.left<=0)homes++;
  }

  stock.textContent=

   Object.keys(resources).map(k=>names[k]+": "+resources[k]).join("  ·  ")+

   "  ·  Capacidad: "+homes*4;

  for(const [type,b] of Object.entries(elements)){

   b.setAttribute("aria-pressed",String(type===selected));

   b.disabled=!!catalog[type]&&!affordable(catalog[type]);

  }

 }

 function affordable(def){

  return Object.entries(def.cost).every(([k,v])=>resources[k]>=v);

 }

 function select(type){

  selected=type;

  dirty=true;

  message.textContent=

   type==="none"?"Arrastra el mapa para explorar.":

   type==="demolish"?"Toca una construcción para demolerla.":

   "Coloca: "+catalog[type].name;

  refresh();

 }

 function createButton(type,name,detail){

  const b=document.createElement("button");

  b.type="button";
  b.textContent=name;

  if(detail){

   const s=document.createElement("small");

   s.textContent=detail;

   b.append(s);

  }

  b.addEventListener("click",()=>select(type));

  elements[type]=b;
  buttons.append(b);

 }

 createButton("none","Explorar","");

 for(const [type,d] of Object.entries(catalog)){

  createButton(

   type,

   d.name+(width(type)>1||height(type)>1?" "+width(type)+"×"+height(type):""),

   Object.entries(d.cost).map(([k,v])=>v+" "+names[k]).join(" · ")

  );

 }

 createButton("demolish","Demoler","50% reembolso");

 // VALIDAR TERRENO COMPLETO

 function allowed(type,x,y){

 if(window.krTerritory &&
 !window.krTerritory.canBuild(type,x,y))
 return false;

  if(!catalog[type]||x<0||y<0||x+width(type)>COLS||y+height(type)>ROWS){

   return false;

  }

  for(let j=0;j<height(type);j++){

   for(let i=0;i<width(type);i++){

    const a=x+i,b=y+j;

    if(occupied.has(key(a,b)))return false;

    const t=map[b][a].kind;

    const ok=type==="bridge"?t==="water":

     type==="road"?(t==="grass"||t==="sand"):t==="grass";

    if(!ok)return false;

   }

  }

  return true;

 }

 // CONSTRUIR Y DEMOLER

 function place(type,x,y){

  if(type==="demolish"){

   const b=occupied.get(key(x,y));

   if(!b){

    message.textContent="No hay construcción aquí.";

    return false;

   }

   for(const [k,v] of Object.entries(catalog[b.type].cost)){

    resources[k]+=Math.floor(v/2);

   }

   removeBuilding(b);

   message.textContent="Construcción retirada.";

  }else{

   const def=catalog[type];

   if(!def)return false;

   if(!allowed(type,x,y)){

    message.textContent="Terreno no válido u ocupado.";

    return false;

   }

   if(!affordable(def)){

    message.textContent="Recursos insuficientes.";

    return false;

   }

   for(const [k,v] of Object.entries(def.cost)){

    resources[k]-=v;

   }

   reserve({type,x,y,left:def.time});

   message.textContent=def.name+(def.time?" en construcción.":" construido.");

  }

  dirty=true;

  refresh();
  save();

  return true;

 }

 // CONTROLES

 let pressed=null;

 function tileUnder(e){

  const p=localPoint(e);

  return {
   x:Math.floor((camera.x+p.x/camera.zoom)/TILE),
   y:Math.floor((camera.y+p.y/camera.zoom)/TILE)
  };

 }

 canvas.addEventListener("pointerdown",e=>{

  if(e.button!==undefined&&e.button!==0)return;

  pressed={
   id:e.pointerId,
   x:e.clientX,
   y:e.clientY,
   moved:false
  };

 });

 canvas.addEventListener("pointermove",e=>{

  if(pressed&&pressed.id===e.pointerId&&
   Math.hypot(e.clientX-pressed.x,e.clientY-pressed.y)>6){

   pressed.moved=true;

  }

  hover=tileUnder(e);

  dirty=true;

 });

 canvas.addEventListener("pointerup",e=>{

  if(pressed&&pressed.id===e.pointerId&&!pressed.moved&&
   Math.hypot(e.clientX-pressed.x,e.clientY-pressed.y)<=6&&selected!=="none"){

   const p=tileUnder(e);

   place(selected,p.x,p.y);

  }

  pressed=null;

 });

 canvas.addEventListener("pointercancel",()=>pressed=null);

 canvas.addEventListener("pointerleave",()=>{

  hover=null;

  dirty=true;

 });

 window.addEventListener("keydown",e=>{

  if(e.key==="Escape")select("none");

 });

 // CREAR TEXTURAS OPTIMIZADAS

 const sprites={};

 function make(type,fn){

  const c=document.createElement("canvas");

  c.width=(catalog[type]?width(type):1)*32;

  c.height=(catalog[type]?height(type):1)*32+8;

  const g=c.getContext("2d");

  const r=(x,y,w,h,color)=>R(g,x,y,w,h,color);

  fn(r);

  sprites[type]=c;

 }

 // CASA MEDIEVAL

 function cottage(r,roof,wall){

  r(2,32,29,6,"#405b34");
  r(5,17,23,19,wall);
  r(5,17,3,19,"#79553d");
  r(25,17,3,19,"#79553d");
  r(12,25,8,11,"#503b2b");
  r(8,21,4,5,"#f8d98a");
  r(22,21,4,5,"#f8d98a");

  for(let i=0;i<7;i++){

   r(15-i*2,3+i*2,4+i*4,3,roof);

  }

  r(3,17,27,3,"#633e39");
  r(11,8,11,2,"#ffffff24");
  r(22,4,5,8,"#827268");
  r(21,3,7,2,"#b4a797");

 }

 make("house",r=>cottage(r,"#a9543b","#d4b486"));

 make("lumber",r=>{

  cottage(r,"#896741","#bda079");

  for(let i=0;i<3;i++){

   r(0,26+i*4,10,3,"#805b36");
   r(0,26+i*4,3,3,"#d2aa72");

  }

 });

 make("farm",r=>{

  r(1,10,30,28,"#77533d");
  r(2,11,28,2,"#c39b6c");

  for(let j=0;j<4;j++){

   r(4,15+j*6,24,2,"#503b2b");

   for(let i=0;i<5;i++){

    r(5+i*5,13+j*6,2,5,"#719b3c");
    r(4+i*5,12+j*6,4,2,"#d9bc55");

   }

  }

 });

 make("mine",r=>{

  r(2,32,28,6,"#465a42");
  r(4,15,24,20,"#777f7c");
  r(8,10,16,8,"#aeb5a8");
  r(11,14,11,21,"#333c36");
  r(8,14,3,21,"#976742");
  r(22,14,3,21,"#976742");
  r(8,13,17,3,"#bd8955");
  r(12,29,8,6,"#514837");
  r(9,34,14,2,"#919896");

 });

 make("road",r=>{

  r(0,8,32,32,"#a48a62");

  for(let i=0;i<9;i++){

   r((i*13)%29,11+(i*17)%27,3,2,"#c9b287");

  }

 });

 make("bridge",r=>{

  r(1,8,30,32,"#795b3b");

  for(let j=0;j<8;j++){

   r(3,8+j*4,26,3,"#c39862");

  }

  r(0,8,3,32,"#5d4431");
  r(29,8,3,32,"#5d4431");

 });

 make("scaffold",r=>{

  r(2,29,28,9,"#8e7850");
  r(4,16,3,22,"#c79a61");
  r(25,16,3,22,"#c79a61");
  r(4,17,24,3,"#a87c49");
  r(7,27,18,3,"#e5bf80");

 });

 // TEXTURAS DE PIEDRA Y MAMPOSTERÍA

 function stonework(r,x,y,w,h,color="#969c91"){

  r(x,y,w,h,color);

  for(let j=4;j<h;j+=5){

   r(x,y+j,w,1,"#6a746c");

   for(let i=(j%2?5:0);i<w;i+=9){

    r(x+i,y+j-4,1,4,"#7e887e");

   }

  }

 }

 function battlements(r,x,y,w){

  r(x,y+4,w,4,"#aeb7a8");

  for(let i=0;i<w;i+=8){

   r(x+i,y,5,6,"#c1c7b7");

  }

 }

 function tower(r,x,y,w=24,h=31){

  r(x+3,y+h-1,w,5,"#4a5a42");

  stonework(r,x+2,y+6,w-4,h-6);

  battlements(r,x,y,w);

  r(x+w/2-2,y+13,4,8,"#3d4942");

  r(x+2,y+h-4,w-4,5,"#78847a");

 }

 // MURALLAS

 make("wall",r=>{

  r(0,31,32,7,"#465b3c");

  stonework(r,0,17,32,19);

  battlements(r,0,12,32);

 });

 // TORRE

 make("tower",r=>tower(r,4,2,24,34));

 // PUERTA MEDIEVAL

 make("gate",r=>{

  tower(r,2,8,19,30);
  tower(r,43,8,19,30);

  stonework(r,19,16,26,21);

  battlements(r,19,10,26);

  r(25,23,14,14,"#514233");
  r(28,20,8,4,"#514233");

  for(let i=0;i<5;i++){

   r(26+i*3,25,1,12,"#b18559");

  }

 });

 // CASTILLO

 make("castle",r=>{

  r(6,87,88,10,"#42583a");
  r(9,25,78,68,"#778c55");

  for(let i=12;i<83;i+=8){

   r(i,79,6,6,"#c1b38c");

  }

  stonework(r,8,42,10,43);
  stonework(r,78,42,10,43);
  stonework(r,17,76,61,12);

  battlements(r,17,72,61);

  tower(r,3,15,24,36);
  tower(r,69,15,24,36);
  tower(r,3,58,24,36);
  tower(r,69,58,24,36);

  stonework(r,31,27,34,40);

  battlements(r,29,21,38);

  stonework(r,40,12,16,16,"#aeb8b0");

  battlements(r,38,7,20);

  r(44,46,8,21,"#504539");
  r(39,35,4,6,"#4e605e");
  r(53,35,4,6,"#4e605e");
  r(42,79,12,9,"#634a35");

  // BANDERA

  r(47,0,2,14,"#dbcda1");
  r(49,0,13,7,"#aa5742");

 });

 // CATEDRAL

 make("cathedral",r=>{

  r(5,88,56,9,"#42593c");

  stonework(r,9,28,46,64,"#b9b4a1");

  r(4,32,56,10,"#526b78");

  for(let i=0;i<7;i++){

   r(29-i*3,16+i*3,6+i*6,4,"#61808e");

  }

  r(11,8,13,29,"#b4b3a0");
  r(40,8,13,29,"#b4b3a0");

  for(let i=0;i<6;i++){

   r(17-i,2+i,2+i*2,2,"#476372");
   r(46-i,2+i,2+i*2,2,"#476372");

  }

  // VITRALES

  for(let i=0;i<3;i++){

   r(15+i*15,49,8,16,"#465b6d");
   r(17+i*15,51,4,5,"#ddb95e");
   r(17+i*15,57,4,5,"#9f5b92");

  }

  r(26,74,12,18,"#554a3a");
  r(30,70,4,5,"#554a3a");
  r(30,37,6,6,"#d7b963");

 });

 // COLISEO

 make("arena",r=>{

  for(let j=-40;j<=40;j++){

   const n=Math.floor(43*Math.sqrt(Math.max(0,1-j*j/1600)));

   r(48-n,48+j,n*2,1,"#918d78");

  }

  for(let j=-33;j<=33;j++){

   const n=Math.floor(35*Math.sqrt(Math.max(0,1-j*j/1089)));

   r(48-n,48+j,n*2,1,"#c2b391");

  }

  for(let j=-25;j<=25;j++){

   const n=Math.floor(27*Math.sqrt(Math.max(0,1-j*j/625)));

   r(48-n,48+j,n*2,1,"#9d8965");

  }

  for(let j=-20;j<=20;j++){

   const n=Math.floor(21*Math.sqrt(Math.max(0,1-j*j/400)));

   r(48-n,48+j,n*2,1,"#d5bb83");

  }

  for(let i=0;i<14;i++){

   const a=i*Math.PI*2/14;

   const x=Math.round(48+38*Math.cos(a));

   const y=Math.round(48+35*Math.sin(a));

   r(x-2,y-4,5,8,"#ddd1ae");
   r(x-3,y-5,7,2,"#f1e1b9");

  }

  r(43,76,10,14,"#64513a");

 });

 // FUENTE

 make("fountain",r=>{

  r(3,18,26,19,"#71877f");
  r(6,15,20,22,"#b5c2b8");
  r(8,19,16,14,"#4f9dae");
  r(12,23,8,8,"#86d0cd");
  r(14,12,4,15,"#a9d8d7");
  r(10,10,12,4,"#d1eeee");

 });

 // CAPA DE EDIFICIOS

 const layer=document.createElement("canvas");

 layer.width=W;
 layer.height=H;

 layer.style.cssText=

 "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;image-rendering:pixelated";

 layer.setAttribute("aria-hidden","true");

 frame.append(layer);

 const bctx=layer.getContext("2d");

 // PRODUCCIÓN DE RECURSOS

 const previousUpdate=update;

 update=function(dt){

  previousUpdate(dt);

  let completed=false;

  for(const b of buildings.values()){

   if(b.left>0){

    b.left=Math.max(0,b.left-dt);

    dirty=true;

    if(b.left===0)completed=true;

   }

  }

  tick+=dt;

  if(tick>=5){

   tick-=5;

   for(const b of buildings.values()){

    if(b.left>0)continue;

    for(const [k,v] of Object.entries(catalog[b.type].produce||{})){

     resources[k]+=v;

    }

   }

   refresh();
   save();

  }

  if(completed){

   refresh();
   save();

  }

 };

 // RENDERIZADO OPTIMIZADO

 const previousDraw=draw;

 let lastCamera="",last=-1;

 draw=function(time){

  previousDraw(time);

  const view=camera.x+","+camera.y+","+camera.zoom;

  if(!dirty&&view===lastCamera)return;

  let light=true;

  try{

   light=localStorage.getItem("kr.quality")!=="high";

  }catch(e){}

  if(last>=0&&time-last<(light?1/24:1/40))return;

  last=time;
  lastCamera=view;
  dirty=false;

  bctx.imageSmoothingEnabled=false;

  bctx.setTransform(1,0,0,1,0,0);

  bctx.clearRect(0,0,W,H);

  bctx.setTransform(camera.zoom,0,0,camera.zoom,

   -Math.round(camera.x*camera.zoom),

   -Math.round(camera.y*camera.zoom)

  );

  const visible=[...buildings.values()].filter(b=>

   (b.x+width(b.type))*TILE>=camera.x&&

   b.x*TILE<=camera.x+W/camera.zoom&&

   (b.y+height(b.type))*TILE>=camera.y&&

   b.y*TILE-8<=camera.y+H/camera.zoom

  ).sort((a,b)=>a.y+height(a.type)-b.y-height(b.type));

  for(const b of visible){

   const x=b.x*TILE,y=b.y*TILE;

   if(b.left>0){

    for(let j=0;j<height(b.type);j++){

     for(let i=0;i<width(b.type);i++){

      bctx.drawImage(sprites.scaffold,x+i*TILE,y+j*TILE-8);

     }

    }

    const bw=width(b.type)*TILE-4;

    const by=y+height(b.type)*TILE-5;

    R(bctx,x+2,by,bw,3,"#403b2c");

    R(bctx,x+2,by,bw*(1-b.left/catalog[b.type].time),3,"#e5c68d");

   }else{

    bctx.drawImage(sprites[b.type],x,y-8);

   }

  }

  // PREVISUALIZAR TAMAÑO DEL EDIFICIO

  if(hover&&selected!=="none"){

   const target=selected==="demolish"?

    occupied.get(key(hover.x,hover.y)):null;

   const ok=selected==="demolish"?

    !!target:

    allowed(selected,hover.x,hover.y)&&affordable(catalog[selected]);

   const type=target?.type||(catalog[selected]?selected:"road");

   bctx.strokeStyle=ok?"#f3e39c":"#ed786e";

   bctx.lineWidth=2;

   bctx.strokeRect(

    (target?.x??hover.x)*TILE+1,

    (target?.y??hover.y)*TILE+1,

    width(type)*TILE-2,

    height(type)*TILE-2

   );

  }

 };

 // DATOS PARA FUTURAS EXPANSIONES

 window.krKingdom={

  catalog,

  resources,

  buildings,

  occupied,

  place,

  select,

  save,

  refresh,

  make,

  sprites,

  invalidate:()=>dirty=true

 };

 refresh();

})();

// KINGDOM RISE - POBLACIÓN Y TRABAJADORES

(() => {

 const K=window.krKingdom;

 if(!K||window.krPeople)return;

 window.krPeople=true;

 // EVITAR PRODUCCIÓN DUPLICADA

 const production={};

 for(const [type,d] of Object.entries(K.catalog)){

  if(d.produce){

   production[type]={...d.produce};

   d.produce={};

  }

 }

 // PROFESIONES

 const roles={

  farm:"Granjero",

  lumber:"Leñador",

  mine:"Minero",

  none:"Colono"

 };

 const colors={

  farm:"#c4a957",

  lumber:"#547b42",

  mine:"#8493aa",

  none:"#b26650"

 };

 const villagers=[];

 let population=4;

 const MAX_POP=80;

 // CARGAR POBLACIÓN

 try{

  const n=Number(localStorage.getItem("kr.population"));

  if(Number.isInteger(n)&&n>=4){

   population=clamp(n,4,MAX_POP);

  }

 }catch(e){}

 // INTERFAZ DE POBLACIÓN

 const panel=document.querySelector(".kr-build");

 const people=document.createElement("p");

 people.style.cssText=

 "font-size:13px;color:#e5d9ac;font-weight:700;margin:0 0 8px";

 panel.prepend(people);

 function homes(){

  return [...K.buildings.values()].filter(

   b=>b.type==="house"&&b.left<=0

  );

 }

 function capacity(){

  return Math.min(MAX_POP,4+homes().length*4);

 }

 function savePeople(){

  K.save();

  try{

   localStorage.setItem(

    "kr.population",

    String(population)

   );

  }catch(e){}

 }

 // TERRENOS TRANSITABLES

 function walkable(x,y){

  if(x<0||y<0||x>=COLS||y>=ROWS)return false;

  const b=

   K.occupied?.get(x+","+y)||

   K.buildings.get(x+","+y);

  if(b){

   return b.left<=0&&

    ["road","bridge","gate"].includes(b.type);

  }

  return ["grass","sand"].includes(map[y][x].kind);

 }

 const dirs=[

  [1,0],

  [-1,0],

  [0,1],

  [0,-1]

 ];

 // BUSCAR ESPACIOS ALREDEDOR DE LOS EDIFICIOS

 function nearby(b){

  const w=K.catalog[b.type].w||1;

  const h=K.catalog[b.type].h||1;

  const out=[];

  for(let i=0;i<w;i++){

   out.push(

    [b.x+i,b.y-1],

    [b.x+i,b.y+h]

   );

  }

  for(let j=0;j<h;j++){

   out.push(

    [b.x-1,b.y+j],

    [b.x+w,b.y+j]

   );

  }

  return out.filter(([x,y])=>walkable(x,y));

 }

 // BUSCAR LUGAR PARA NUEVOS ALDEANOS

 function spawnTile(){

  for(let r=0;r<20;r++){

   for(let y=31-r;y<=31+r;y++){

    for(let x=36-r;x<=36+r;x++){

     if(Math.abs(x-36)!==r&&Math.abs(y-31)!==r)continue;

     if(walkable(x,y))return [x,y];

    }

   }

  }

  for(let y=0;y<ROWS;y++){

   for(let x=0;x<COLS;x++){

    if(walkable(x,y))return [x,y];

   }

  }

  return null;

 }

 // CREAR HABITANTES

 function makeVillager(i){

  const home=homes()[i%Math.max(1,homes().length)];

  const spots=home?nearby(home):[];

  const tile=

   spots[i%Math.max(1,spots.length)]||spawnTile();

  if(!tile)return null;

  return {

   id:i,

   x:tile[0]*TILE+16,

   y:tile[1]*TILE+16,

   job:null,

   role:"none",

   route:[],

   wait:i*.12,

   goingWork:true,

   reachable:false,

   moving:false

  };

 }

 function syncPopulation(){

  while(villagers.length<population){

   const v=makeVillager(villagers.length);

   if(!v)break;

   villagers.push(v);

  }

 }

 // SISTEMA DE BÚSQUEDA DE CAMINOS

 const count=COLS*ROWS;

 const prev=new Int32Array(count);

 const queue=new Int32Array(count);

 function findPath(v,goals){

  if(!goals.length)return null;

  let sx=Math.floor(v.x/TILE);

  let sy=Math.floor(v.y/TILE);

  if(!walkable(sx,sy)){

   const p=spawnTile();

   if(!p)return null;

   [sx,sy]=p;

   v.x=sx*TILE+16;

   v.y=sy*TILE+16;

  }

  const start=sy*COLS+sx;

  const targets=new Set(

   goals.map(([x,y])=>y*COLS+x)

  );

  prev.fill(-1);

  prev[start]=start;

  let a=0,b=1,found=-1;

  queue[0]=start;

  while(a<b){

   const id=queue[a++];

   if(targets.has(id)){

    found=id;

    break;

   }

   const x=id%COLS;

   const y=Math.floor(id/COLS);

   for(const [dx,dy] of dirs){

    const nx=x+dx;

    const ny=y+dy;

    if(!walkable(nx,ny))continue;

    const next=ny*COLS+nx;

    if(prev[next]!==-1)continue;

    prev[next]=id;

    queue[b++]=next;

   }

  }

  if(found<0)return null;

  const path=[];

  for(let id=found;id!==start;id=prev[id]){

   path.push({

    x:(id%COLS)*TILE+16,

    y:Math.floor(id/COLS)*TILE+16

   });

  }

  return path.reverse();

 }

 // ASIGNAR EMPLEOS

 function assign(){

  const priority={

   farm:0,

   lumber:1,

   mine:2

  };

  const jobs=[...K.buildings.values()]

   .filter(b=>b.left<=0&&production[b.type])

   .sort((a,b)=>(priority[a.type]??9)-(priority[b.type]??9));

  villagers.forEach((v,i)=>{

   const job=jobs[i]||null;

   if(v.job!==job){

    v.job=job;

    v.role=job?job.type:"none";

    v.route=[];

    v.goingWork=true;

    v.reachable=false;

    v.wait=i%8*.18;

   }

  });

 }

 // ALDEANOS EXPLORANDO

 function wander(v){

  const x=Math.floor(v.x/TILE);

  const y=Math.floor(v.y/TILE);

  const candidates=[];

  for(let j=-3;j<=3;j++){

   for(let i=-3;i<=3;i++){

    if((i||j)&&walkable(x+i,y+j)){

     candidates.push([x+i,y+j]);

    }

   }

  }

  const p=candidates[

   Math.floor(Math.random()*candidates.length)

  ];

  return p?findPath(v,[p]):null;

 }

 // VIAJAR ENTRE CASA Y TRABAJO

 function nextJob(v){

  let route=null;

  if(v.job&&v.goingWork){

   route=findPath(v,nearby(v.job));

   v.reachable=route!==null;

  }else if(v.job){

   const hs=homes();

   const home=hs[v.id%Math.max(1,hs.length)];

   route=home?

    findPath(v,nearby(home)):

    wander(v);

  }else{

   route=wander(v);

  }

  v.route=route||[];

  v.goingWork=!v.goingWork;

  if(!v.route.length){

   v.wait=2+Math.random()*2;

  }

 }

 // LIMITAR CÁLCULOS PARA EVITAR LAG

 let pathBudget=0;

 function move(v,dt){

  v.moving=false;

  if(v.wait>0){

   v.wait-=dt;

   return;

  }

  if(!v.route.length){

   if(pathBudget>0){

    pathBudget--;

    nextJob(v);

   }

   return;

  }

  const p=v.route[0];

  if(!walkable(Math.floor(p.x/TILE),Math.floor(p.y/TILE))){

   v.route=[];

   v.wait=.25;

   v.goingWork=true;

   v.reachable=false;

   return;

  }

  const dx=p.x-v.x;

  const dy=p.y-v.y;

  const d=Math.hypot(dx,dy);

  const step=28*dt;

  if(d<=step){

   v.x=p.x;

   v.y=p.y;

   v.route.shift();

   if(!v.route.length){

    v.wait=3+v.id%5*.3;

   }

  }else{

   v.x+=dx/d*step;

   v.y+=dy/d*step;

   v.moving=true;

  }

 }

 // ESTADÍSTICAS DE POBLACIÓN

 let assignTimer=0;

 let workTimer=0;

 let growthTimer=0;

 let foodTimer=0;

 let uiTimer=0;

 let lastStatus="";

 function refreshPeople(){

  const working=villagers.filter(

   v=>v.job&&v.reachable

  ).length;

  const text=

   "Población: "+population+"/"+capacity()+

   " · Trabajadores: "+working+

   " · Sin trabajo / en camino: "+(population-working)+

   (K.resources.food===0?" · Falta comida":"");

  if(text!==lastStatus){

   people.textContent=text;

   lastStatus=text;

  }

  const stock=document.querySelector(".kr-stock");

  if(stock&&stock.textContent.includes("Capacidad:")){

   stock.textContent=stock.textContent.replace(

    /\s*·\s*Capacidad: \d+$/,

    ""

   );

  }

 }

 syncPopulation();

 assign();

 refreshPeople();

 // SISTEMA ECONÓMICO

 const oldUpdate=update;

 update=function(dt){

  oldUpdate(dt);

  assignTimer+=dt;

  workTimer+=dt;

  growthTimer+=dt;

  foodTimer+=dt;

  uiTimer+=dt;

  if(assignTimer>=1){

   assignTimer=0;

   syncPopulation();

   assign();

  }

  pathBudget=2;

  for(const v of villagers){

   move(v,dt);

  }

  // PRODUCCIÓN SEGÚN EMPLEOS

  if(workTimer>=5){

   workTimer-=5;

   for(const v of villagers){

    if(

     v.job&&

     v.job.left<=0&&

     v.reachable&&

     K.buildings.get(v.job.x+","+v.job.y)===v.job

    ){

     for(const [k,n] of Object.entries(production[v.role]||{})){

      K.resources[k]+=n;

     }

    }

   }

   K.refresh();

   savePeople();

  }

  // CONSUMO DE COMIDA

  if(foodTimer>=10){

   foodTimer-=10;

   K.resources.food=Math.max(

    0,

    K.resources.food-Math.ceil(population/4)

   );

   K.refresh();

   savePeople();

  }

  // CRECIMIENTO DE POBLACIÓN

  if(growthTimer>=12){

   growthTimer-=12;

   if(population<capacity()&&K.resources.food>=2){

    population++;

    K.resources.food-=2;

    syncPopulation();

    assign();

    K.refresh();

    savePeople();

   }

  }

  if(uiTimer>=.5){

   uiTimer=0;

   refreshPeople();

  }

 };

 // TEXTURAS DE LOS ALDEANOS

 const sprites={};

 for(const [role,color] of Object.entries(colors)){

  sprites[role]=[0,1].map(step=>{

   const c=document.createElement("canvas");

   c.width=14;

   c.height=18;

   const p=c.getContext("2d");

   R(p,3,15,9,2,"#42523a");

   // CABEZA

   R(p,5,1,5,5,"#e5b78b");

   R(p,4,0,7,2,role==="mine"?"#a9b3ba":"#694b32");

   // ROPA SEGÚN PROFESIÓN

   R(p,4,6,7,7,color);

   R(p,3,7,2,5,"#dda87d");

   R(p,11,7,2,5,"#dda87d");

   // ANIMACIÓN DE PIERNAS

   R(p,5,13,2,step?4:2,"#51443b");

   R(p,9,13,2,step?2:4,"#51443b");

   return c;

  });

 }

 // CAPA DE HABITANTES

 const layer=document.createElement("canvas");

 layer.width=W;

 layer.height=H;

 layer.style.cssText=

 "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;image-rendering:pixelated";

 layer.setAttribute("aria-hidden","true");

 document.querySelector(".map-frame").append(layer);

 const vctx=layer.getContext("2d");

 const oldDraw=draw;

 let rendered=-1;

 draw=function(time){

  oldDraw(time);

  if(rendered>=0&&time-rendered<1/24)return;

  rendered=time;

  vctx.imageSmoothingEnabled=false;

  vctx.setTransform(1,0,0,1,0,0);

  vctx.clearRect(0,0,W,H);

  vctx.setTransform(

   camera.zoom,0,0,camera.zoom,

   -Math.round(camera.x*camera.zoom),

   -Math.round(camera.y*camera.zoom)

  );

  // DIBUJAR SOLO LOS ALDEANOS VISIBLES

  for(const v of villagers){

   if(

    v.x<camera.x-20||

    v.x>camera.x+W/camera.zoom+20||

    v.y<camera.y-20||

    v.y>camera.y+H/camera.zoom+20

   )continue;

   const step=

    v.moving?Math.floor(time*7+v.id)%2:0;

   vctx.drawImage(

    sprites[v.role][step],

    Math.round(v.x)-7,

    Math.round(v.y)-15

   );

  }

  // HUMO ANIMADO DE LAS CHIMENEAS

  for(const b of K.buildings.values()){

   if(b.left>0||!["house","lumber"].includes(b.type))continue;

   const x=b.x*TILE+24;

   const y=b.y*TILE-5;

   if(

    x<camera.x-20||

    x>camera.x+W/camera.zoom+20||

    y<camera.y-20||

    y>camera.y+H/camera.zoom+20

   )continue;

   for(let i=0;i<3;i++){

    const t=(time*6+i*5)%15;

    vctx.globalAlpha=.30*(1-t/15);

    R(

     vctx,

     x+t*.45,

     y-t,

     3+t*.18,

     3+t*.18,

     "#e6e2d2"

    );

   }

   vctx.globalAlpha=1;

  }

 };

 window.krVillagers={

  villagers,

  capacity,

  get population(){return population;},

  roles

 };

})();
// KINGDOM RISE - TRABAJO VISIBLE
(() => {
 const K=window.krKingdom,P=window.krVillagers;
 if(!K||!P||window.krVisibleWork)return;
 window.krVisibleWork=true;

 const types={
  farm:"Granjero",
  lumber:"Leñador",
  mine:"Minero"
 };

 const colors={
  farm:"#f4d66d",
  lumber:"#a1e08a",
  mine:"#a8e1ff"
 };

 const near=v=>{
  const b=v.job;
  if(!b)return false;

  const x=Math.floor(v.x/TILE);
  const y=Math.floor(v.y/TILE);
  const o=K.occupied.get(x+","+y);

  if(Math.abs(x-b.x)+Math.abs(y-b.y)!==1)
   return false;

  return o?
   o.left<=0&&["road","bridge","gate"].includes(o.type):
   ["grass","sand"].includes(map[y][x].kind);
 };

 let routes=true;

 const button=document.createElement("button");

 button.textContent="Rutas: sí";

 button.onclick=()=>{
  routes=!routes;
  button.textContent=routes?"Rutas: sí":"Rutas: no";
 };

 document.querySelector(".tools").append(button);

 const previousUpdate=update;

 update=function(dt){

  previousUpdate(dt);

  for(const v of P.villagers){

   const b=v.job;

   if(!b||!types[b.type]||
      K.buildings.get(b.x+","+b.y)!==b){

    v.working=false;
    v.reachable=false;
    continue;

   }

   if(near(v)&&v.route.length===0){

    v.working=true;
    v.reachable=true;
    v.moving=false;
    v.wait=1;

   }else{

    v.working=false;
    v.reachable=false;

    if(!v.route.length)v.goingWork=true;

   }
  }
 };

 const layers=document.querySelectorAll(".map-frame canvas");
 const c=layers[layers.length-1].getContext("2d");

 const previousDraw=draw;

 let last=-1;

 draw=function(time){

  previousDraw(time);

  if(last>=0&&time-last<1/24)return;
  last=time;

  c.setTransform(
   camera.zoom,0,0,camera.zoom,
   -Math.round(camera.x*camera.zoom),
   -Math.round(camera.y*camera.zoom)
  );

  for(const v of P.villagers){

   if(!v.job)continue;

   const x=Math.round(v.x);
   const y=Math.round(v.y);

   if(x<camera.x-40||
      x>camera.x+W/camera.zoom+40||
      y<camera.y-40||
      y>camera.y+H/camera.zoom+40)
      continue;

   const color=colors[v.role];

   // RUTAS ANIMADAS

   if(routes&&v.route.length){

    c.beginPath();
    c.moveTo(x,y);

    for(const p of v.route)
     c.lineTo(p.x,p.y);

    c.setLineDash([4,4]);
    c.lineDashOffset=-time*12;
    c.strokeStyle=color;
    c.lineWidth=1.5;
    c.stroke();
    c.setLineDash([]);

   }

   // ANIMACIONES DE TRABAJO

   if(v.working){

    const swing=Math.floor(time*5+v.id)%2;
    const dx=swing?5:0;

    R(c,x+4,y-9+dx,3,5,"#e5b78b");
    R(c,x+8,y-12+dx,2,11,"#805b39");

    if(v.role==="farm"){

     R(c,x+5,y-3+dx,8,2,"#dbc087");

    }else if(v.role==="lumber"){

     R(c,x+6,y-13+dx,6,5,"#c8d4d8");

    }else{

     R(c,x+4,y-13+dx,10,3,"#bbc6c9");

    }

    // PARTÍCULAS DE TRABAJO

    const phase=(time*10+v.id)%10;

    R(
     c,
     x+12+phase*.5,
     y-5-phase,
     3,3,color
    );

   }

   // NOMBRE Y ESTADO DEL TRABAJADOR

   c.font="bold 10px Arial";
   c.textAlign="center";

   const label=types[v.role]+
    (v.working?" ✓":
     v.route.length?" · →":" · Sin ruta");

   const width=c.measureText(label).width+8;

   R(c,x-width/2,y-30,width,13,"#24362bea");

   c.fillStyle=color;
   c.fillText(label,x,y-20);

  }
 };

})();
// KINGDOM RISE - MERCADO Y FELICIDAD

(() => {

 const K=window.krKingdom;
 const P=window.krVillagers;

 if(!K||!P||!K.catalog.market||window.krMarket)return;

 window.krMarket=true;

 // TEXTURA DEL MERCADO

 K.make("market",r=>{

  r(2,9,60,61,"#b39a70");
  r(4,11,56,57,"#cbb489");

  for(let i=0;i<4;i++)
   r(5,14+i*14,54,1,"#a59070");

  for(let i=0;i<2;i++){

   const x=5+i*29;

   r(x,26,3,20,"#69472c");
   r(x+21,26,3,20,"#69472c");
   r(x,35,24,11,"#95663e");
   r(x,35,24,3,"#e1bc83");

   r(x,16,24,13,i?"#467e82":"#a84f39");

   for(let j=0;j<3;j++)
    r(x+4+j*8,16,4,13,"#e6d5a0");

   r(x,28,24,3,"#674833");
   r(x+4,32,5,4,"#79a74f");
   r(x+13,32,6,4,"#d9a248");

  }

  r(14,53,14,9,"#815837");
  r(15,54,12,2,"#d1a875");
  r(37,53,9,12,"#956e47");
  r(38,56,7,2,"#c59c69");

 });

 K.invalidate();

 // INTERFAZ

 const panel=document.querySelector(".kr-build");

 const status=document.createElement("p");

 status.style.cssText=
 "color:#f0dca7;font-size:13px;margin:8px 0";

 const market=document.createElement("details");
 const title=document.createElement("summary");

 title.textContent="Mercado y comercio";

 title.style.cssText=
 "cursor:pointer;font-weight:bold;padding:8px 0";

 const note=document.createElement("p");
 const controls=document.createElement("div");

 controls.style.cssText=
 "display:flex;flex-wrap:wrap;gap:6px;align-items:center";

 const feedback=document.createElement("p");

 feedback.style.cssText=
 "font-size:12px;color:#c9d5ba;margin:6px 0";

 market.append(title,note,controls,feedback);
 panel.append(status,market);

 // PRECIOS

 const prices={

  wood:{name:"Madera",buy:8,sell:5},
  stone:{name:"Piedra",buy:10,sell:6},
  food:{name:"Alimentos",buy:6,sell:3}

 };

 const buttons=[];

 function completed(type){

  return [...K.buildings.values()]
   .filter(b=>b.type===type&&b.left<=0).length;

 }

 // COMPRAR Y VENDER

 function trade(type,buy){

  if(!completed("market"))return;

  const p=prices[type];
  const s=K.resources;

  if(buy&&s.gold>=p.buy){

   s.gold-=p.buy;
   s[type]+=10;

   feedback.textContent=
    "Compraste 10 de "+p.name+".";

  }else if(!buy&&s[type]>=10){

   s[type]-=10;
   s.gold+=p.sell;

   feedback.textContent=
    "Vendiste 10 de "+p.name+".";

  }else return;

  K.refresh();
  K.save();
  refresh();

 }

 for(const [type,p] of Object.entries(prices)){

  for(const buy of [true,false]){

   const b=document.createElement("button");

   b.type="button";

   b.textContent=
    (buy?"Comprar":"Vender")+" 10 "+p.name+
    " · "+(buy?p.buy:p.sell)+" oro";

   b.onclick=()=>trade(type,buy);

   controls.append(b);

   buttons.push({b,type,buy});

  }

 }

 // FELICIDAD DE LOS HABITANTES

 function happiness(){

  const pop=Math.max(1,P.population);

  const workers=P.villagers
   .filter(v=>v.working).length;

  const food=Math.min(
   25,25*K.resources.food/(pop*4)
  );

  const housing=20*Math.min(
   1,completed("house")*4/pop
  );

  const jobs=15*Math.min(1,workers/pop);

  const services=Math.min(
   10,
   completed("market")*4+
   completed("fountain")*3+
   completed("cathedral")*6+
   completed("arena")*6
  );

  return Math.round(
   30+food+housing+jobs+services
  );

 }

 // ACTUALIZAR INTERFAZ

 function refresh(){

  const h=happiness();

  const mood=h>=80?"Felices":
   h>=55?"Estables":"Descontentos";

  status.textContent=
   "Felicidad: "+h+"% · "+mood+
   (h>=80?" · Bono de producción activo":"");

  const available=completed("market")>0;

  note.textContent=available?
   "Intercambia lotes de 10 recursos por oro.":
   "Construye un mercado para desbloquear el comercio.";

  for(const {b,type,buy} of buttons){

   b.disabled=!available||(buy?
    K.resources.gold<prices[type].buy:
    K.resources[type]<10);

  }

 }

 // BONIFICACIÓN DE PRODUCCIÓN

 let uiTime=0;
 let bonusTime=0;

 const oldUpdate=update;

 update=function(dt){

  oldUpdate(dt);

  uiTime+=dt;
  bonusTime+=dt;

  if(bonusTime>=10){

   bonusTime-=10;

   if(happiness()>=80){

    for(const v of P.villagers){

     if(!v.working)continue;

     if(v.role==="farm")
      K.resources.food++;

     if(v.role==="lumber")
      K.resources.wood++;

     if(v.role==="mine")
      K.resources.stone++;

    }

    K.refresh();
    K.save();

   }

  }

  if(uiTime>=1){

   uiTime=0;
   refresh();

  }

 };

 window.krMarketSystem={happiness,trade};

 refresh();

})();
// KINGDOM RISE - TERRITORIOS Y TECNOLOGÍAS

(() => {

 const K=window.krKingdom;
 const P=window.krVillagers;

 if(!K||!P||window.krTerritory)return;

 const size=20;
 const cols=Math.ceil(COLS/size);
 const rows=Math.ceil(ROWS/size);
 const total=cols*rows;

 const owned=new Set([cols+1,cols+2]);
 const learned=new Set();

 // TECNOLOGÍAS

 const techs={

  farm:{
   name:"Riego",
   cost:{wood:20,gold:15},
   desc:"+2 alimentos por granjero"
  },

  lumber:{
   name:"Carpintería",
   cost:{stone:20,gold:15},
   desc:"+2 madera por leñador"
  },

  mine:{
   name:"Minería avanzada",
   cost:{wood:25,gold:20},
   desc:"+2 piedra y +1 oro por minero"
  }

 };

 function sector(x,y){

  return Math.floor(y/size)*cols+
         Math.floor(x/size);

 }

 // CARGAR PROGRESO

 try{

  const saved=JSON.parse(
   localStorage.getItem("kr.expansion")
  );

  for(const n of saved?.owned||[]){

   if(Number.isInteger(n)&&n>=0&&n<total)
    owned.add(n);

  }

  for(const t of saved?.learned||[]){

   if(techs[t])learned.add(t);

  }

 }catch(e){}

 // CONSERVAR EDIFICIOS EXISTENTES

 for(const b of K.buildings.values()){

  const d=K.catalog[b.type];

  for(let j=0;j<(d.h||1);j++){

   for(let i=0;i<(d.w||1);i++){

    owned.add(sector(b.x+i,b.y+j));

   }

  }

 }

 function save(){

  try{

   localStorage.setItem(
    "kr.expansion",
    JSON.stringify({
     owned:[...owned],
     learned:[...learned]
    })
   );

  }catch(e){}

 }

 function canBuild(type,x,y){

  const d=K.catalog[type];

  if(!d)return false;

  for(let j=0;j<(d.h||1);j++){

   for(let i=0;i<(d.w||1);i++){

    if(x+i<0||y+j<0||
       x+i>=COLS||y+j>=ROWS||
       !owned.has(sector(x+i,y+j)))
       return false;

   }

  }

  return true;

 }

 function adjacent(n){

  return [...owned].some(m=>

   Math.abs(n%cols-m%cols)+
   Math.abs(
    Math.floor(n/cols)-Math.floor(m/cols)
   )===1

  );

 }

 const cost={wood:30,gold:15};

 function affordable(c){

  return Object.entries(c)
   .every(([k,v])=>K.resources[k]>=v);

 }

 function pay(c){

  for(const [k,v] of Object.entries(c))
   K.resources[k]-=v;

 }

 // COMPRAR TERRITORIO

 function buy(n){

  if(!Number.isInteger(n)||
     n<0||n>=total||
     owned.has(n)||
     !adjacent(n)||
     !affordable(cost))return false;

  pay(cost);
  owned.add(n);

  K.save();
  save();
  K.refresh();
  K.invalidate();
  refresh();

  return true;

 }

 // INVESTIGAR TECNOLOGÍA

 function research(t){

  const d=techs[t];

  if(!d||learned.has(t)||
     !affordable(d.cost))return false;

  pay(d.cost);
  learned.add(t);

  K.save();
  save();
  K.refresh();
  refresh();

  return true;

 }

 window.krTerritory={
  canBuild,owned,learned,buy,research
 };

 // MENÚ DE EXPANSIÓN

 const panel=document.querySelector(".kr-build");

 const details=document.createElement("details");

 const summary=document.createElement("summary");

 summary.style.cssText=
 "cursor:pointer;font-weight:bold;padding:8px 0";

 const text=document.createElement("p");

 text.textContent=
 "Compra una región vecina: 30 madera + 15 oro. Las zonas oscuras no permiten construir.";

 const grid=document.createElement("div");

 grid.style.cssText=
 "display:grid;grid-template-columns:repeat(4,1fr);gap:5px";

 const title=document.createElement("h4");

 title.textContent="Tecnologías permanentes";

 const techBox=document.createElement("div");

 techBox.style.cssText=
 "display:flex;flex-wrap:wrap;gap:6px";

 details.append(summary,text,grid,title,techBox);

 panel.append(details);

 const buttons=[];
 const techButtons={};

 for(let n=0;n<total;n++){

  const b=document.createElement("button");

  b.onclick=()=>{

   if(!owned.has(n)&&!buy(n))return;

   camera.x=
    (n%cols+.5)*size*TILE-W/(2*camera.zoom);

   camera.y=
    (Math.floor(n/cols)+.5)*size*TILE-H/(2*camera.zoom);

   boundCamera();

  };

  grid.append(b);
  buttons.push(b);

 }

 for(const [t,d] of Object.entries(techs)){

  const b=document.createElement("button");

  b.onclick=()=>research(t);

  techBox.append(b);

  techButtons[t]=b;

 }

 function refresh(){

  summary.textContent=
   "Territorio: "+owned.size+"/"+total+
   " · Tecnologías: "+learned.size+"/3";

  buttons.forEach((b,n)=>{

   const name=
    String.fromCharCode(65+n%cols)+
    (Math.floor(n/cols)+1);

   b.textContent=name+
    (owned.has(n)?" · Propio":
    adjacent(n)?" · Comprar":" · Bloqueado");

   b.disabled=!owned.has(n)&&
    (!adjacent(n)||!affordable(cost));

   b.style.background=
    owned.has(n)?"#45673d":"";

  });

  for(const [t,d] of Object.entries(techs)){

   const b=techButtons[t];

   b.textContent=d.name+
    (learned.has(t)?" ✓":" · "+
    Object.entries(d.cost)
     .map(([k,v])=>v+" "+({
      wood:"madera",
      stone:"piedra",
      gold:"oro"
     }[k])).join(" + "))+
    " · "+d.desc+"/10s";

   b.disabled=
    learned.has(t)||!affordable(d.cost);

  }

 }

 // DIBUJAR FRONTERAS

 const layer=document.createElement("canvas");

 layer.width=W;
 layer.height=H;

 layer.style.cssText=
 "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0";

 document.querySelector(".map-frame").append(layer);

 const c=layer.getContext("2d");

 const oldDraw=draw;

 let last="";

 draw=function(time){

  oldDraw(time);

  const key=[
   camera.x,camera.y,camera.zoom,owned.size
  ].join(",");

  if(key===last)return;

  last=key;

  c.setTransform(1,0,0,1,0,0);
  c.clearRect(0,0,W,H);

  c.setTransform(
   camera.zoom,0,0,camera.zoom,
   -Math.round(camera.x*camera.zoom),
   -Math.round(camera.y*camera.zoom)
  );

  for(let n=0;n<total;n++){

   const x=n%cols*size*TILE;

   const y=Math.floor(n/cols)*size*TILE;

   const s=size*TILE;

   if(!owned.has(n))
    R(c,x,y,s,s,"rgba(14,24,24,.28)");

   c.strokeStyle=
    owned.has(n)?"#d9d594":"#a8aaa0";

   c.lineWidth=2;

   c.strokeRect(x+1,y+1,s-2,s-2);

   c.fillStyle="#fff1c5";
   c.font="bold 14px Arial";
   c.textAlign="left";

   c.fillText(
    String.fromCharCode(65+n%cols)+
    (Math.floor(n/cols)+1),
    x+8,y+20
   );

  }

 };

 // BONIFICACIONES DE TECNOLOGÍA

 let tick=0;
 let ui=0;

 const oldUpdate=update;

 update=function(dt){

  oldUpdate(dt);

  tick+=dt;
  ui+=dt;

  if(tick>=10){

   tick-=10;

   let changed=false;

   for(const v of P.villagers){

    if(!v.working||
       !learned.has(v.role))continue;

    if(v.role==="farm")
     K.resources.food+=2;

    if(v.role==="lumber")
     K.resources.wood+=2;

    if(v.role==="mine"){

     K.resources.stone+=2;
     K.resources.gold++;

    }

    changed=true;

   }

   if(changed){

    K.refresh();
    K.save();

   }

  }

  if(ui>=1){

   ui=0;
   refresh();

  }

 };

 save();
 refresh();

})();
// KINGDOM RISE - MENÚ Y TEXTURAS HD PIXEL

(() => {

 const K=window.krKingdom;

 if(!K||window.krMenuHD)return;

 window.krMenuHD=true;

 // TEXTURAS DEL TERRENO

 for(let y=0;y<ROWS;y++){

  for(let x=0;x<COLS;x++){

   const a=x*TILE;
   const b=y*TILE;
   const t=map[y][x].kind;

   for(let i=0;i<5;i++){

    const u=2+Math.floor(rand(x,y,201+i)*26);
    const v=2+Math.floor(rand(x,y,211+i)*26);

    if(t==="grass"||t==="forest"){

     R(g,a+u,b+v,3,2,"#344f3028");
     R(g,a+u,b+v-2,2,2,"#b9cd793c");

    }else if(t==="sand"){

     R(g,a+u,b+v,3,1,"#f2dfb85c");

    }else if(t==="water"){

     R(g,a+u,b+v,4,1,"#b4e2d140");

    }else{

     R(g,a+u,b+v,3,2,"#c3c8b44d");

    }

   }

   if(t==="grass"&&rand(x,y,230)>.92){

    R(g,a+16,b+19,2,5,"#456c35");
    R(g,a+14,b+17,6,2,"#ecd38a");
    R(g,a+16,b+15,2,6,"#fff0b0");

   }

  }

 }

 // MEJORAR TEXTURAS DE EDIFICIOS

 function detail(type,fn){

  const s=K.sprites[type];

  if(!s)return;

  const c=s.getContext("2d");

  c.save();

  c.globalCompositeOperation="source-atop";

  fn((x,y,w,h,col)=>R(c,x,y,w,h,col),s);

  c.restore();

 }

 // CASAS Y ASERRADEROS

 for(const type of ["house","lumber"]){

  detail(type,r=>{

   for(let y=6;y<17;y+=3){

    for(let x=4;x<30;x+=6){

     r(x+(y%2)*2,y,4,1,"#f5cc943f");
     r(x+(y%2)*2+4,y+1,1,2,"#482f325b");

    }

   }

   r(8,18,17,2,"#94704c");
   r(6,32,21,2,"#725737");
   r(14,27,4,6,"#926c42");
   r(17,32,2,2,"#e8bd68");

  });

 }

 // GRANJAS

 detail("farm",r=>{

  for(let j=0;j<4;j++){

   for(let i=0;i<5;i++){

    r(5+i*5,12+j*6,2,2,"#ffdf75");
    r(6+i*5,16+j*6,1,2,"#47732e");

   }

  }

 });

 // MINAS

 detail("mine",r=>{

  r(5,17,4,3,"#b6c0ad");
  r(25,21,3,5,"#59675e");
  r(9,15,3,2,"#d2a578");
  r(21,15,4,2,"#d2a578");
  r(12,32,3,2,"#c8b08a");

 });

 // CONSTRUCCIONES DE PIEDRA

 for(const type of [
  "castle","tower","wall","gate","cathedral"
 ]){

  detail(type,(r,s)=>{

   for(let y=12;y<s.height-6;y+=6){

    for(let x=4;x<s.width-3;x+=10){

     r(x+(y%4),y,4,1,"#e6e6c927");
     r(x+4,y+2,2,1,"#26383036");

    }

   }

  });

 }

 // CAMINOS

 detail("road",r=>{

  for(let i=0;i<10;i++){

   r(
    (i*7)%29,
    12+(i*11)%23,
    3,2,"#e1c7a1"
   );

  }

 });

 // PUENTES

 detail("bridge",r=>{

  for(let y=11;y<40;y+=4){

   r(5,y,1,1,"#48351f");
   r(26,y,1,1,"#48351f");

  }

 });

 // MERCADOS

 detail("market",r=>{

  for(let i=0;i<2;i++){

   const x=5+i*29;

   r(x+2,17,20,2,"#ffffff35");
   r(x+2,24,20,1,"#3d342f50");
   r(x+3,39,17,1,"#684b2e");

  }

 });

 // FUENTES

 detail("fountain",r=>{

  r(9,22,9,1,"#d1eeee");
  r(16,29,7,1,"#b7dfe1");
  r(5,33,22,1,"#d0d6cb");

 });

 // COLISEOS

 detail("arena",r=>{

  for(let i=0;i<14;i++){

   const a=i*Math.PI*2/14;

   const x=Math.round(48+38*Math.cos(a));
   const y=Math.round(48+35*Math.sin(a));

   r(x-1,y-1,2,5,"#998c75");

  }

 });

 K.invalidate();

 // DISEÑO DE LA INTERFAZ

 const style=document.createElement("style");

 style.textContent=`

 .tools{
  flex-wrap:wrap;
 }

 .kr-build{
  background:#1a2a22;
  border-color:#8b8962;
  box-shadow:0 5px 15px #0003;
 }

 .kr-tabs{
  display:flex;
  gap:6px;
  flex-wrap:wrap;
  margin:10px 0;
 }

 .kr-tabs button{
  font-size:12px;
  min-height:34px;
  padding:6px 10px;
 }

 .kr-tabs button[aria-pressed=true]{
  background:#d7bc7d;
  color:#192b21;
 }

 .kr-buttons button{
  background:#2b4233;
  border-color:#65745b;
 }

 .kr-buttons button[aria-pressed=true]{
  background:#d7bc7d;
  color:#192b21;
 }

 button:disabled{
  opacity:.45;
  cursor:not-allowed;
 }

 #kr-menu{
  position:fixed;
  inset:0;
  z-index:1000;
  display:flex;
  align-items:center;
  justify-content:center;
  overflow:auto;
  padding:20px;
  background:linear-gradient(
   130deg,#10251be8,#182d23bf,#101b16ef
  );
 }

 #kr-menu[hidden]{
  display:none;
 }

 .kr-menu-card{
  width:min(100%,440px);
  padding:32px;
  text-align:center;
  background:#17271f;
  border:1px solid #a78c55;
  border-top:5px solid #d3b777;
  border-radius:12px;
  box-shadow:0 20px 70px #0009;
 }

 .kr-menu-card h2{
  font:700 clamp(38px,7vw,62px)/.94 Georgia,serif;
  color:#f5e4b9;
  letter-spacing:-2px;
  margin:12px 0;
 }

 .kr-menu-card h2 span{
  color:#d6b774;
 }

 .kr-menu-card p{
  color:#b9c8ad;
  line-height:1.5;
 }

 .kr-menu-card button,
 .kr-menu-card a{
  display:block;
  width:100%;
  margin-top:10px;
  padding:13px;
  text-decoration:none;
  border-radius:7px;
 }

 .kr-menu-card .kr-play{
  background:#e3c789;
  color:#192920;
  border:1px solid #f7e2af;
 }

 .kr-menu-card a{
  color:#c6cbb9;
  border:1px solid #53654f;
 }

 .kr-menu-card details{
  margin-top:14px;
  text-align:left;
  color:#e6d5a9;
 }

 `;

 document.head.append(style);

 // CATEGORÍAS DE CONSTRUCCIÓN

 const bar=document.querySelector(".kr-buttons");

 const buildButtons=[
  ...bar.querySelectorAll("button")
 ];

 const groups={

  "Todas":null,

  "Recursos":[
   "Casa","Granja","Aserradero","Mina","Mercado"
  ],

  "Infraestructura":[
   "Camino","Puente","Muralla","Torre","Puerta"
  ],

  "Monumentos":[
   "Castillo","Catedral","Coliseo","Fuente"
  ]

 };

 const tabs=document.createElement("div");

 tabs.className="kr-tabs";

 bar.before(tabs);

 for(const [name,items] of Object.entries(groups)){

  const b=document.createElement("button");

  b.textContent=name;

  b.setAttribute("aria-pressed",String(!items));

  b.onclick=()=>{

   K.select("none");

   for(const t of tabs.children){

    t.setAttribute(
     "aria-pressed",String(t===b)
    );

   }

   for(const el of buildButtons){

    const label=el.textContent;

    el.hidden=!!items&&
     !items.some(t=>label.startsWith(t))&&
     !label.startsWith("Explorar")&&
     !label.startsWith("Demoler");

   }

  };

  tabs.append(b);

 }

 // MENÚ PRINCIPAL

 const menu=document.createElement("section");

 menu.id="kr-menu";

 menu.innerHTML=`

 <div class="kr-menu-card">

  <p style="color:#e5c68d;font:700 13px Georgia">
   VALLE DE ROBLEMAR
  </p>

  <h2>KINGDOM<br><span>RISE</span></h2>

  <p>
   Construye, comercia y haz prosperar
   tu reino medieval.
  </p>

  <button class="kr-play" id="kr-play">
   Continuar partida
  </button>

  <details>

   <summary>Cómo jugar</summary>

   <p>
    WASD o flechas: mover cámara.<br>
    Rueda: zoom.<br>
    Elige un edificio y toca terreno libre.<br>
    P: abrir o cerrar menú.
   </p>

  </details>

  <a href="../index.html">
   Volver a Nexus Games
  </a>

 </div>

 `;

 document.body.append(menu);

 let paused=true;
 let painted=false;

 const play=document.getElementById("kr-play");

 const open=document.createElement("button");

 open.textContent="Menú";

 document.querySelector(".tools").append(open);

 const main=document.querySelector("main");

 main.inert=true;

 function toggle(value){

  paused=value;

  menu.hidden=!value;

  main.inert=value;

  keys.clear();

  if(value){

   K.save();
   play.focus();

  }else{

   open.focus();

  }

 }

 play.onclick=()=>toggle(false);

 open.onclick=()=>toggle(true);

 window.addEventListener("keydown",e=>{

  if(e.key.toLowerCase()==="p"&&!e.repeat){

   e.preventDefault();

   toggle(!paused);

  }

 });

 // SISTEMA DE PAUSA

 const oldUpdate=update;
 const oldDraw=draw;

 let pausedAt=0;
 let offset=0;

 update=function(dt){

  if(!paused)oldUpdate(dt);

 };

 draw=function(time){

  if(paused){

   if(!painted){

    oldDraw(time-offset);
    painted=true;

   }

   if(pausedAt===0)pausedAt=time;

   return;

  }

  if(pausedAt!==0){

   offset+=time-pausedAt;
   pausedAt=0;

  }

  oldDraw(time-offset);

 };

})();
// KINGDOM RISE - MENÚ COMPLETO Y PANEL ORGANIZADO

(() => {

 const K=window.krKingdom;
 const menu=document.getElementById("kr-menu");

 if(!K||!menu||window.krMenuV2)return;

 window.krMenuV2=true;

 const card=menu.querySelector(".kr-menu-card");
 const play=document.getElementById("kr-play");
 const panel=document.querySelector(".kr-build");
 const frame=document.querySelector(".map-frame");

 const construction=[
  panel.querySelector(".kr-tabs"),
  panel.querySelector(".kr-buttons"),
  panel.querySelector(".kr-message")
 ].filter(Boolean);

 const sections=[...panel.querySelectorAll("details")];

 const market=sections[0];
 const territory=sections[1];

 function button(label,action){

  const b=document.createElement("button");

  b.type="button";
  b.textContent=label;
  b.onclick=action;

  return b;

 }

 // NUEVA PARTIDA

 const fresh=button("Nueva partida",()=>{

  if(!confirm(
   "¿Comenzar de cero? Se borrará tu reino actual."
  ))return;

  for(const key of [
   "kr.kingdom.v1",
   "kr.population",
   "kr.expansion"
  ]){

   localStorage.removeItem(key);

  }

  location.reload();

 });

 play.after(fresh);

 // CONFIGURACIÓN

 const settings=document.createElement("details");

 const settingsTitle=document.createElement("summary");

 settingsTitle.textContent="Configuración";

 const settingsBody=document.createElement("div");

 settings.append(settingsTitle,settingsBody);

 fresh.after(settings);

 const help=card.querySelectorAll("details")[1];

 if(help){

  help.querySelector("summary").textContent=
   "Controles y ayuda";

 }

 const options=[
  ...document.querySelectorAll("button")
 ].filter(b=>
  /^(Gráficos:|Rutas:|Cambiar clima:)/.test(b.textContent)
 );

 const gameSettings=document.createElement("div");

 gameSettings.className="kr-option-list";

 for(const original of options){

  const copy=button(original.textContent,()=>{

   original.click();

   copy.textContent=original.textContent;

  });

  settingsBody.append(copy);
  gameSettings.append(original);

 }

 const save=button("Guardar partida",()=>{

  K.save();

  save.textContent="Partida guardada ✓";

 });

 gameSettings.append(save);

 settings.addEventListener("toggle",()=>{

  [...settingsBody.children].forEach((b,i)=>{

   b.textContent=options[i].textContent;

  });

 });

 // ORGANIZAR MAPA Y PANEL LATERAL

 const layout=document.createElement("div");

 layout.className="kr-layout";

 frame.before(layout);

 layout.append(frame,panel);

 const nav=document.createElement("nav");

 nav.className="kr-management-nav";

 const first=construction[0];

 if(first){

  first.before(nav);

 }else{

  panel.append(nav);

 }

 panel.append(gameSettings);

 // PESTAÑAS

 const pages=[

  {
   name:"Construir",
   nodes:construction
  },

  {
   name:"Comercio",
   nodes:[market]
  },

  {
   name:"Territorio",
   nodes:[territory]
  },

  {
   name:"Ajustes",
   nodes:[gameSettings]
  }

 ];

 const navButtons=[];

 function show(index){

  K.select("none");

  for(let i=0;i<pages.length;i++){

   for(const node of pages[i].nodes){

    if(!node)continue;

    node.hidden=i!==index;

    if(node.tagName==="DETAILS"&&i===index){

     node.open=true;

    }

   }

   navButtons[i].setAttribute(
    "aria-pressed",String(i===index)
   );

  }

 }

 for(let i=0;i<pages.length;i++){

  const b=button(
   pages[i].name,
   ()=>show(i)
  );

  nav.append(b);

  navButtons.push(b);

 }

 show(0);

 // DISEÑO DE LOS BOTONES Y DEL PANEL

 const css=document.createElement("style");

 css.textContent=[

  "main{max-width:1480px}",

  ".kr-layout{display:grid;grid-template-columns:minmax(0,1fr) 320px;align-items:start;gap:14px}",

  ".kr-layout .kr-build{margin:0;max-height:660px;overflow:auto;min-width:0}",

  ".kr-layout [hidden]{display:none!important}",

  ".kr-management-nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:12px 0}",

  ".kr-management-nav button{font-size:12px;padding:8px 4px;min-height:38px}",

  ".kr-management-nav button[aria-pressed=true]{background:#d9bd7d;color:#192b21;border-color:#ffe2a3}",

  ".kr-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}",

  ".kr-tabs button{padding:6px 3px;font-size:11px}",

  ".kr-buttons{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}",

  ".kr-buttons button{min-width:0;padding:8px 4px;overflow-wrap:anywhere}",

  ".kr-option-list{display:grid;gap:8px}",

  ".kr-layout details button{font-size:11px;padding:6px 5px;overflow-wrap:anywhere}",

  ".kr-menu-card{max-height:90vh;overflow:auto}",

  ".kr-menu-card details summary{border:1px solid #657a61;border-radius:7px;padding:12px;cursor:pointer;text-align:center}",

  ".kr-menu-card details div button{font-size:13px}",

  "@media(max-width:900px){.kr-layout{grid-template-columns:1fr}.kr-layout .kr-build{max-height:none}.kr-buttons{grid-template-columns:repeat(3,minmax(0,1fr))}}",

  "@media(max-width:480px){.kr-buttons{grid-template-columns:repeat(2,minmax(0,1fr))}}"

 ].join("");

 document.head.append(css);

})();
// KINGDOM RISE - MISIONES Y LOGROS

(() => {

 const K=window.krKingdom;
 const P=window.krVillagers;
 const T=window.krTerritory;
 const M=window.krMarketSystem;

 const nav=document.querySelector(".kr-management-nav");

 if(!K||!P||!T||!M||!nav||window.krMissions)return;

 window.krMissions=true;

 const storage="kr.missions";

 const claimed=new Set();
 const unlocked=new Set();

 // CARGAR PROGRESO

 try{

  const save=JSON.parse(
   localStorage.getItem(storage)
  );

  for(const id of save?.claimed||[])
   claimed.add(id);

  for(const id of save?.unlocked||[])
   unlocked.add(id);

 }catch(e){}

 function save(){

  try{

   localStorage.setItem(
    storage,
    JSON.stringify({
     claimed:[...claimed],
     unlocked:[...unlocked]
    })
   );

  }catch(e){}

 }

 function count(type){

  return [...K.buildings.values()]
   .filter(b=>b.type===type&&b.left<=0).length;

 }

 // MISIONES

 const missions=[

  {
   id:"homes",
   name:"Un hogar para todos",
   goal:"Construye 2 casas",
   target:2,
   progress:()=>count("house"),
   reward:{wood:25,stone:15}
  },

  {
   id:"jobs",
   name:"Una economía activa",
   goal:"Consigue 3 trabajadores activos",
   target:3,
   progress:()=>P.villagers
    .filter(v=>v.working).length,
   reward:{gold:20,food:20}
  },

  {
   id:"market",
   name:"Mercader del valle",
   goal:"Construye un mercado",
   target:1,
   progress:()=>count("market"),
   reward:{gold:15,wood:15}
  },

  {
   id:"people",
   name:"Una población en crecimiento",
   goal:"Alcanza 8 habitantes",
   target:8,
   progress:()=>P.population,
   reward:{food:40,stone:20}
  },

  {
   id:"lands",
   name:"Más allá del valle",
   goal:"Posee 4 territorios",
   target:4,
   progress:()=>T.owned.size,
   reward:{wood:40,gold:20}
  },

  {
   id:"tech",
   name:"Era del conocimiento",
   goal:"Investiga 3 tecnologías",
   target:3,
   progress:()=>T.learned.size,
   reward:{gold:30,stone:30}
  },

  {
   id:"castle",
   name:"El gran reino",
   goal:"Construye un castillo",
   target:1,
   progress:()=>count("castle"),
   reward:{gold:50,wood:50,stone:50}
  }

 ];

 // LOGROS

 const achievements=[

  {
   id:"king",
   name:"Fundador del reino",
   test:()=>count("castle")>0
  },

  {
   id:"city",
   name:"Ciudad próspera",
   test:()=>P.population>=20
  },

  {
   id:"land",
   name:"Señor del valle",
   test:()=>T.owned.size>=6
  },

  {
   id:"happy",
   name:"Reino feliz",
   test:()=>M.happiness()>=90
  }

 ];

 const names={
  wood:"madera",
  stone:"piedra",
  food:"alimentos",
  gold:"oro"
 };

 // NUEVA PESTAÑA

 const panel=document.querySelector(".kr-build");

 const page=document.createElement("section");

 page.hidden=true;

 const oldTabs=[...nav.querySelectorAll("button")];

 const tab=document.createElement("button");

 tab.textContent="Misiones";

 tab.setAttribute("aria-pressed","false");

 nav.append(tab);
 panel.append(page);

 for(const b of oldTabs){

  b.addEventListener("click",()=>{

   page.hidden=true;

   tab.setAttribute("aria-pressed","false");

  });

 }

 tab.onclick=()=>{

  K.select("none");

  for(const b of oldTabs){

   b.setAttribute("aria-pressed","false");

  }

  for(const node of [...panel.children]){

   if(node.matches(
    ".kr-tabs,.kr-buttons,.kr-message,details,.kr-option-list"
   )){

    node.hidden=true;

   }

  }

  page.hidden=false;

  tab.setAttribute("aria-pressed","true");

  refresh();

 };

 // INTERFAZ DE MISIONES

 const heading=document.createElement("h3");
 const feedback=document.createElement("p");

 feedback.style.color="#e5c68d";

 page.append(heading,feedback);

 const views=[];

 for(const m of missions){

  const box=document.createElement("div");

  box.style.cssText=
   "border:1px solid #5b6f50;"+
   "border-radius:8px;"+
   "padding:10px;margin:8px 0";

  const title=document.createElement("strong");

  title.textContent=m.name;

  const info=document.createElement("p");

  const progress=document.createElement("progress");

  progress.max=m.target;

  progress.style.width="100%";

  const reward=document.createElement("small");

  reward.textContent=
   "Recompensa: "+
   Object.entries(m.reward)
   .map(([k,v])=>v+" "+names[k])
   .join(" + ");

  const button=document.createElement("button");

  button.style.cssText=
   "display:block;width:100%;margin-top:6px";

  // RECLAMAR RECOMPENSA

  button.onclick=()=>{

   if(claimed.has(m.id)||
      m.progress()<m.target)return;

   claimed.add(m.id);

   for(const [k,v] of Object.entries(m.reward)){

    K.resources[k]+=v;

   }

   K.save();
   save();
   K.refresh();

   feedback.textContent=
    "Recompensa recibida: "+m.name;

   refresh();

  };

  box.append(
   title,info,progress,reward,button
  );

  page.append(box);

  views.push({m,info,progress,button});

 }

 // INTERFAZ DE LOGROS

 const logTitle=document.createElement("h3");

 logTitle.textContent="Logros permanentes";

 const logList=document.createElement("div");

 page.append(logTitle,logList);

 const logs=achievements.map(a=>{

  const p=document.createElement("p");

  logList.append(p);

  return {a,p};

 });

 // ACTUALIZAR PROGRESO

 function refresh(){

  heading.textContent=
   "Misiones completadas: "+
   missions.filter(m=>claimed.has(m.id)).length+
   "/"+missions.length;

  for(const {m,info,progress,button} of views){

   const done=claimed.has(m.id);

   const n=done?
    m.target:Math.min(m.target,m.progress());

   info.textContent=
    m.goal+" · "+n+"/"+m.target;

   progress.value=done?m.target:n;

   button.disabled=done||n<m.target;

   button.textContent=done?"Cobrada ✓":
    n>=m.target?
    "Reclamar recompensa":
    "En progreso";

  }

  let changed=false;

  for(const {a,p} of logs){

   if(!unlocked.has(a.id)&&a.test()){

    unlocked.add(a.id);

    changed=true;

   }

   p.textContent=
    (unlocked.has(a.id)?"✓ ":"🔒 ")+a.name;

  }

  if(changed)save();

 }

 // REINICIAR PROGRESO EN NUEVA PARTIDA

 const fresh=[
  ...document.querySelectorAll("#kr-menu button")
 ].find(b=>b.textContent==="Nueva partida");

 if(fresh){

  fresh.onclick=()=>{

   if(!confirm(
    "¿Comenzar de cero? Se borrarán tu reino, misiones y logros."
   ))return;

   for(const key of [
    "kr.kingdom.v1",
    "kr.population",
    "kr.expansion",
    storage
   ]){

    localStorage.removeItem(key);

   }

   location.reload();

  };

 }

 // BUCLE

 let timer=0;

 const oldUpdate=update;

 update=function(dt){

  oldUpdate(dt);

  if(!document.getElementById("kr-menu").hidden)
   return;

  timer+=dt;

  if(timer>=1){

   timer=0;
   refresh();

  }

 };

 refresh();

})();
// KINGDOM RISE - MÚSICA Y SONIDOS ORIGINALES

(() => {

 const K=window.krKingdom;

 if(!K||window.krAudio)return;

 window.krAudio=true;

 let music=true;
 let sound=true;
 let volume=.45;

 // CARGAR CONFIGURACIÓN DE AUDIO

 try{

  const s=JSON.parse(
   localStorage.getItem("kr.audio")
  );

  if(s){

   music=s.music!==false;
   sound=s.sound!==false;

   if(Number.isFinite(s.volume))
    volume=clamp(s.volume,0,1);

  }

 }catch(e){}

 let ac=null;
 let master=null;
 let noise=null;

 // ACTIVAR AUDIO

 function unlock(){

  if(!music&&!sound)return;

  try{

   if(!ac){

    const Audio=
     window.AudioContext||
     window.webkitAudioContext;

    if(!Audio)return;

    ac=new Audio();

    master=ac.createGain();

    master.gain.value=volume*.38;

    master.connect(ac.destination);

    noise=ac.createBuffer(
     1,ac.sampleRate,ac.sampleRate
    );

    const data=noise.getChannelData(0);

    for(let i=0;i<data.length;i++){

     data[i]=(Math.random()*2-1)*.7;

    }

   }

   if(ac.state==="suspended"){

    ac.resume().catch(()=>{});

   }

  }catch(e){}

 }

 document.addEventListener(
  "pointerdown",unlock,{passive:true}
 );

 window.addEventListener("keydown",unlock);

 function ready(){

  return ac&&ac.state==="running";

 }

 // GENERADOR DE NOTAS MUSICALES

 function note(
  midi,len,power,type="triangle",delay=0
 ){

  if(!ready())return;

  const t=ac.currentTime+delay;

  const osc=ac.createOscillator();
  const amp=ac.createGain();

  osc.type=type;

  osc.frequency.value=
   440*Math.pow(2,(midi-69)/12);

  amp.gain.setValueAtTime(.0001,t);

  amp.gain.exponentialRampToValueAtTime(
   Math.max(.0002,power),t+.015
  );

  amp.gain.exponentialRampToValueAtTime(
   .0001,t+len
  );

  osc.connect(amp);
  amp.connect(master);

  osc.start(t);
  osc.stop(t+len+.02);

  osc.onended=()=>{

   osc.disconnect();
   amp.disconnect();

  };

 }

 // SONIDOS NATURALES Y HERRAMIENTAS

 function rustle(len,power,frequency){

  if(!ready()||!noise)return;

  const t=ac.currentTime;

  const src=ac.createBufferSource();
  const amp=ac.createGain();
  const filter=ac.createBiquadFilter();

  src.buffer=noise;

  filter.type="lowpass";
  filter.frequency.value=frequency;

  amp.gain.setValueAtTime(.0001,t);

  amp.gain.linearRampToValueAtTime(
   power,t+.025
  );

  amp.gain.exponentialRampToValueAtTime(
   .0001,t+len
  );

  src.connect(filter);
  filter.connect(amp);
  amp.connect(master);

  src.start(t);
  src.stop(t+len+.02);

  src.onended=()=>{

   src.disconnect();
   filter.disconnect();
   amp.disconnect();

  };

 }

 // EFECTOS SONOROS

 function fx(kind){

  if(!sound)return;

  if(kind==="build"){

   rustle(.14,.13,650);
   note(42,.14,.15,"triangle");

  }else if(kind==="finish"){

   note(60,.19,.10);
   note(64,.19,.10,"triangle",.12);
   note(67,.33,.12,"triangle",.24);

  }else if(kind==="reward"){

   note(72,.16,.09);
   note(76,.18,.09,"triangle",.10);
   note(79,.25,.10,"triangle",.20);

  }else if(kind==="remove"){

   rustle(.25,.14,350);

  }else{

   note(65,.065,.05,"sine");

  }

 }

 // MÚSICA MEDIEVAL ORIGINAL

 const melody=[

  62,65,69,65,67,65,62,60,
  62,65,69,72,70,69,67,65,
  64,67,70,67,69,67,64,62,
  60,64,67,69,67,65,64,62

 ];

 const bass=[
  38,38,41,41,36,36,43,38
 ];

 let step=0;
 let musicTime=0;
 let natureTime=0;
 let scanTime=0;

 // DETECTAR CONSTRUCCIONES

 const buildings=new Map();

 for(const [id,b] of K.buildings){

  buildings.set(id,{
   b,left:b.left
  });

 }

 function scan(){

  let built=false;
  let finished=false;
  let removed=false;

  for(const [id,b] of K.buildings){

   const last=buildings.get(id);

   if(!last||last.b!==b){

    built=true;

   }else if(last.left>0&&b.left<=0){

    finished=true;

   }

   buildings.set(id,{
    b,left:b.left
   });

  }

  for(const id of buildings.keys()){

   if(!K.buildings.has(id)){

    buildings.delete(id);

    removed=true;

   }

  }

  if(finished)fx("finish");
  else if(built)fx("build");
  else if(removed)fx("remove");

 }

 // SONIDOS DE LOS BOTONES

 document.addEventListener("click",e=>{

  const b=e.target.closest?.("button");

  if(!b||b.disabled)return;

  const s=b.textContent;

  if(/^(Reclamar|Comprar 10|Vender 10)/.test(s)){

   fx("reward");

  }else{

   fx("click");

  }

 },true);

 // CONFIGURACIÓN DE AUDIO

 const panels=[];

 function audioPanel(parent){

  if(!parent)return;

  const box=document.createElement("div");

  box.style.cssText=
   "display:grid;gap:8px;margin-top:12px;"+
   "padding:10px;border:1px solid #657a61;"+
   "border-radius:8px";

  const title=document.createElement("strong");

  title.textContent="Audio";

  const m=document.createElement("button");
  const s=document.createElement("button");

  const label=document.createElement("label");
  const range=document.createElement("input");

  range.type="range";
  range.min="0";
  range.max="100";

  range.style.width="100%";

  range.setAttribute("aria-label","Volumen");

  m.type=s.type="button";

  m.onclick=()=>{

   music=!music;

   unlock();
   refresh();

  };

  s.onclick=()=>{

   sound=!sound;

   unlock();
   refresh();

  };

  range.oninput=()=>{

   volume=Number(range.value)/100;

   refresh();

  };

  box.append(title,m,s,label,range);

  parent.append(box);

  panels.push({
   m,s,label,range
  });

 }

 function refresh(){

  if(master){

   master.gain.value=volume*.38;

  }

  for(const p of panels){

   p.m.textContent=
    "Música: "+(music?"sí":"no");

   p.s.textContent=
    "Efectos y ambiente: "+(sound?"sí":"no");

   p.label.textContent=
    "Volumen: "+Math.round(volume*100)+"%";

   p.range.value=Math.round(volume*100);

  }

  try{

   localStorage.setItem(
    "kr.audio",
    JSON.stringify({
     music,sound,volume
    })
   );

  }catch(e){}

 }

 audioPanel(
  document.querySelector(".kr-option-list")
 );

 const settings=[
  ...document.querySelectorAll("#kr-menu details")
 ].find(d=>

  d.querySelector("summary").textContent===
   "Configuración"

 );

 audioPanel(settings);

 refresh();

 // BUCLE DE AUDIO

 const previousUpdate=update;

 update=function(dt){

  previousUpdate(dt);

  if(!ready())return;

  if(music){

   musicTime+=dt;

   if(musicTime>=.34){

    musicTime-=.34;

    note(
     melody[step%melody.length],
     .29,.095
    );

    if(step%4===0){

     note(
      bass[Math.floor(step/4)%bass.length],
      .66,.075,"sine"
     );

    }

    step++;

   }

  }

  const menu=document.getElementById("kr-menu");

  if(menu&&!menu.hidden)return;

  scanTime+=dt;

  if(scanTime>=.25){

   scanTime=0;

   scan();

  }

  // AMBIENTE NATURAL

  if(sound){

   natureTime+=dt;

   if(natureTime>=7){

    natureTime=0;

    rustle(.65,.04,460);

    note(89,.12,.025,"sine",.1);
    note(94,.10,.022,"sine",.27);

   }

  }

 };

})();
// KINGDOM RISE - MINIMAPA INTERACTIVO

(() => {

 const K=window.krKingdom;
 const P=window.krVillagers;
 const T=window.krTerritory;

 const nav=document.querySelector(".kr-management-nav");

 if(!K||!P||!T||!nav||window.krMinimap)return;

 window.krMinimap=true;

 const scale=3;
 const mw=COLS*scale;
 const mh=ROWS*scale;

 // INTERFAZ DEL MINIMAPA

 const box=document.createElement("details");

 box.open=true;

 box.style.cssText=
  "margin:8px 0;padding:8px;"+
  "border:1px solid #657a61;border-radius:8px";

 const title=document.createElement("summary");

 title.textContent="Minimapa";

 title.style.cssText=
  "cursor:pointer;font-weight:bold;"+
  "color:#e5c68d;padding:3px";

 const mini=document.createElement("canvas");

 mini.width=mw;
 mini.height=mh;

 mini.style.cssText=
  "display:block;width:100%;max-width:240px;"+
  "height:auto;aspect-ratio:4/3;"+
  "margin:6px auto;cursor:crosshair;"+
  "touch-action:none;image-rendering:pixelated;"+
  "border:1px solid #c2ab72";

 mini.setAttribute(
  "aria-label",
  "Minimapa: pulsa o arrastra para desplazar la cámara"
 );

 const info=document.createElement("p");

 info.style.cssText=
  "margin:4px 0;font-size:11px;"+
  "color:#d8d3b8;text-align:center";

 const legend=document.createElement("small");

 legend.textContent=
  "Azul: río · Dorado: edificios · Blanco: aldeanos";

 legend.style.cssText=
  "display:block;text-align:center;color:#b5c4ad";

 box.append(title,mini,info,legend);

 const holder=document.createElement("div");

 holder.append(box);

 nav.before(holder);

 // GENERAR EL MAPA BASE

 const base=document.createElement("canvas");

 base.width=mw;
 base.height=mh;

 const bg=base.getContext("2d");

 const terrainColors={

  grass:"#829a57",
  forest:"#315a3b",
  sand:"#d2bb86",
  mountain:"#a0a49b",
  water:"#4b8eaa"

 };

 for(let y=0;y<ROWS;y++){

  for(let x=0;x<COLS;x++){

   R(
    bg,
    x*scale,
    y*scale,
    scale,
    scale,
    terrainColors[map[y][x].kind]||"#789853"
   );

  }

 }

 // CAPA DE EDIFICIOS Y TERRITORIOS

 const cache=document.createElement("canvas");

 cache.width=mw;
 cache.height=mh;

 const c=cache.getContext("2d");

 const ctxMini=mini.getContext("2d");

 function rebuild(){

  c.clearRect(0,0,mw,mh);

  c.drawImage(base,0,0);

  const size=20;

  const cols=Math.ceil(COLS/size);

  for(let y=0;y<Math.ceil(ROWS/size);y++){

   for(let x=0;x<cols;x++){

    const a=x*size*scale;
    const b=y*size*scale;

    const s=size*scale;

    if(!T.owned.has(y*cols+x)){

     R(
      c,a,b,s,s,
      "rgba(10,20,20,.48)"
     );

    }

    c.strokeStyle="#dfd2a34d";
    c.lineWidth=1;

    c.strokeRect(
     a+.5,b+.5,s-1,s-1
    );

   }

  }

  // DIBUJAR CONSTRUCCIONES

  for(const b of K.buildings.values()){

   const d=K.catalog[b.type];

   const color=b.left>0?"#f4a44c":
    b.type==="road"?"#d2be92":
    b.type==="bridge"?"#9f653c":"#ffe196";

   R(
    c,
    b.x*scale,
    b.y*scale,
    (d.w||1)*scale,
    (d.h||1)*scale,
    color
   );

  }

 }

 // CONTROLES DEL MINIMAPA

 function navigate(e){

  const rect=mini.getBoundingClientRect();

  const x=clamp(
   (e.clientX-rect.left)/rect.width,0,1
  );

  const y=clamp(
   (e.clientY-rect.top)/rect.height,0,1
  );

  camera.x=
   x*WORLD_W-W/(2*camera.zoom);

  camera.y=
   y*WORLD_H-H/(2*camera.zoom);

  boundCamera();

 }

 let dragId=null;

 mini.addEventListener("pointerdown",e=>{

  if(e.button!==undefined&&e.button!==0)return;

  e.preventDefault();

  dragId=e.pointerId;

  mini.setPointerCapture(e.pointerId);

  navigate(e);

 });

 mini.addEventListener("pointermove",e=>{

  if(e.pointerId===dragId){

   navigate(e);

  }

 });

 for(const type of [
  "pointerup",
  "pointercancel",
  "lostpointercapture"
 ]){

  mini.addEventListener(type,()=>{

   dragId=null;

  });

 }

 // DIBUJAR MINIMAPA

 let last=-1;
 let lastCache=-1;
 let lastInfo="";

 const oldDraw=draw;

 draw=function(time){

  oldDraw(time);

  const menu=document.getElementById("kr-menu");

  if(!box.open||(menu&&!menu.hidden))return;

  if(last>=0&&time-last<.125)return;

  last=time;

  if(lastCache<0||time-lastCache>=.6){

   rebuild();

   lastCache=time;

  }

  ctxMini.imageSmoothingEnabled=false;

  ctxMini.clearRect(0,0,mw,mh);

  ctxMini.drawImage(cache,0,0);

  // HABITANTES

  for(const v of P.villagers){

   R(
    ctxMini,
    v.x/TILE*scale-1,
    v.y/TILE*scale-1,
    2,2,"#ffffff"
   );

  }

  // POSICIÓN DE LA CÁMARA

  const x=camera.x/TILE*scale;
  const y=camera.y/TILE*scale;

  const w=Math.min(
   mw,W/camera.zoom/TILE*scale
  );

  const h=Math.min(
   mh,H/camera.zoom/TILE*scale
  );

  ctxMini.strokeStyle="#151e18";
  ctxMini.lineWidth=3;

  ctxMini.strokeRect(x,y,w,h);

  ctxMini.strokeStyle="#ffffff";
  ctxMini.lineWidth=1.5;

  ctxMini.strokeRect(x,y,w,h);

  // COORDENADAS

  const tx=Math.floor(
   (camera.x+W/(2*camera.zoom))/TILE
  );

  const ty=Math.floor(
   (camera.y+H/(2*camera.zoom))/TILE
  );

  const text=
   "Cámara: "+tx+", "+ty+
   " · Pulsa el mapa para viajar";

  if(text!==lastInfo){

   lastInfo=text;

   info.textContent=text;

  }

 };

})();
// KINGDOM RISE - TRES REINOS INDEPENDIENTES

(() => {

 const K=window.krKingdom;
 const P=window.krVillagers;

 const menu=document.getElementById("kr-menu");

 if(!K||!P||!menu||window.krSaveSlots)return;

 window.krSaveSlots=true;

 const keys=[

  "kr.kingdom.v1",
  "kr.population",
  "kr.expansion",
  "kr.missions"

 ];

 const activeKey="kr.slot.active";

 const slotKey=n=>"kr.slot."+n;

 let active=1;
 let changing=false;

 try{

  const n=Number(
   localStorage.getItem(activeKey)
  );

  if(n>=1&&n<=3&&Number.isInteger(n)){

   active=n;

  }

 }catch(e){}

 // GUARDAR INFORMACIÓN DEL REINO

 function capture(){

  const data={};

  for(const k of keys){

   data[k]=localStorage.getItem(k);

  }

  data["kr.kingdom.v1"]=JSON.stringify({

   resources:K.resources,
   buildings:[...K.buildings.values()]

  });

  data["kr.population"]=String(P.population);

  return {

   data,
   time:Date.now(),
   population:P.population,
   buildings:K.buildings.size

  };

 }

 // GUARDADO AUTOMÁTICO

 function saveActive(){

  if(changing)return false;

  try{

   const snapshot=capture();

   localStorage.setItem(
    slotKey(active),
    JSON.stringify(snapshot)
   );

   restore(snapshot.data);

   localStorage.setItem(
    activeKey,String(active)
   );

   return true;

  }catch(e){

   return false;

  }

 }

 // LEER PARTIDA

 function read(n){

  const raw=localStorage.getItem(slotKey(n));

  if(raw===null)return null;

  const s=JSON.parse(raw);

  if(!s?.data||typeof s.data!=="object"){

   throw new Error("Guardado dañado");

  }

  return s;

 }

 // RESTAURAR PARTIDA

 function restore(data){

  for(const k of keys){

   if(typeof data?.[k]==="string"){

    localStorage.setItem(k,data[k]);

   }else{

    localStorage.removeItem(k);

   }

  }

 }

 // SELECTOR DE REINOS

 const card=menu.querySelector(".kr-menu-card");

 const play=document.getElementById("kr-play");

 const fresh=[...card.querySelectorAll("button")]
  .find(b=>b.textContent==="Nueva partida");

 const details=document.createElement("details");
 const title=document.createElement("summary");
 const list=document.createElement("div");
 const message=document.createElement("p");

 details.append(title,list,message);

 (fresh||play).after(details);

 if(fresh){

  fresh.textContent="Elegir reino";

  fresh.onclick=()=>{

   details.open=!details.open;

   refresh();

  };

 }

 const views=[];

 // CREAR LOS TRES ESPACIOS

 for(let n=1;n<=3;n++){

  const box=document.createElement("div");

  box.style.cssText=
   "border:1px solid #657a61;"+
   "border-radius:8px;"+
   "padding:8px;margin-top:8px";

  const name=document.createElement("strong");
  const info=document.createElement("small");

  info.style.cssText=
   "display:block;margin-top:5px;color:#b9c8ad";

  const select=document.createElement("button");
  const del=document.createElement("button");

  select.type=del.type="button";

  select.onclick=()=>switchTo(n);

  del.textContent="Borrar este reino";

  // BORRAR UNA PARTIDA

  del.onclick=()=>{

   if(n===active)return;

   if(!confirm(
    "¿Borrar definitivamente el reino "+n+"?"
   ))return;

   try{

    localStorage.removeItem(slotKey(n));

    refresh();

   }catch(e){

    message.textContent=
     "No se pudo borrar el guardado.";

   }

  };

  box.append(name,info,select,del);

  list.append(box);

  views.push({
   n,name,info,select,del
  });

 }

 // ACTUALIZAR MENÚ

 function refresh(){

  title.textContent=
   "Reinos guardados · Reino "+active;

  for(const {n,name,info,select,del} of views){

   try{

    const s=read(n);

    name.textContent=
     "Reino "+n+(n===active?" · Actual":"");

    info.textContent=n===active?

     P.population+" habitantes · "+
     K.buildings.size+" construcciones":

     s?s.population+" habitantes · "+
     s.buildings+" construcciones":

     "Espacio vacío";

    select.textContent=
     n===active?"Continuar":
     s?"Cargar reino":"Crear reino";

    select.disabled=false;

    del.disabled=n===active||!s;

   }catch(e){

    name.textContent="Reino "+n;

    info.textContent=
     "No se pudo leer el guardado.";

    select.disabled=true;
    del.disabled=true;

   }

  }

 }

 // CAMBIAR DE REINO

 function switchTo(n){

  if(changing)return;

  if(n===active){

   play.click();

   return;

  }

  let previous,target;

  try{

   target=read(n);

   previous=capture();

   if(!saveActive()){

    throw new Error("No se pudo guardar");

   }

  }catch(e){

   message.textContent=
    "No se pudo guardar o leer el reino. No se cambió nada.";

   return;

  }

  changing=true;

  try{

   restore(target?.data);

   localStorage.setItem(
    activeKey,String(n)
   );

   location.reload();

  }catch(e){

   try{

    restore(previous.data);

    localStorage.setItem(
     activeKey,String(active)
    );

   }catch(err){}

   changing=false;

   message.textContent=
    "No se pudo cambiar de reino.";

  }

 }

 // GUARDAR CADA 5 SEGUNDOS

 let timer=0;

 const previousUpdate=update;

 update=function(dt){

  previousUpdate(dt);

  if(changing||!menu.hidden)return;

  timer+=dt;

  if(timer>=5){

   timer=0;

   saveActive();

  }

 };

 // GUARDAR AL SALIR

 window.addEventListener("pagehide",()=>{

  if(!changing){

   saveActive();

  }

 });

 details.addEventListener("toggle",()=>{

  if(details.open){

   saveActive();

   refresh();

  }

 });

 // CONSERVAR LA PARTIDA EXISTENTE

 saveActive();

 refresh();

})();
// KINGDOM RISE - MODO MÓVIL Y CONTROLES TÁCTILES

(() => {

 const K=window.krKingdom;

 const frame=document.querySelector(".map-frame");

 if(!K||!frame||window.krMobile)return;

 window.krMobile=true;

 let mode="auto";

 try{

  const s=localStorage.getItem("kr.mobile");

  if(["auto","on","off"].includes(s)){

   mode=s;

  }

 }catch(e){}

 // DETECTAR DISPOSITIVO

 const media=window.matchMedia(
  "(pointer: coarse), (max-width: 760px)"
 );

 const column=document.createElement("div");

 column.className="kr-map-column";

 frame.before(column);
 column.append(frame);

 const pad=document.createElement("div");

 pad.className="kr-touch";

 column.append(pad);

 const arrows=document.createElement("div");

 arrows.className="kr-arrows";

 const quick=document.createElement("div");

 quick.className="kr-quick-actions";

 pad.append(arrows,quick);

 // CONTROLES TÁCTILES

 const held=new Map();

 function release(id){

  const k=held.get(id);

  held.delete(id);

  if(k&&![...held.values()].includes(k)){

   keys.delete(k);

  }

 }

 function clear(){

  for(const id of [...held.keys()]){

   release(id);

  }

 }

 function direction(text,key,label,area){

  const b=document.createElement("button");

  b.type="button";
  b.textContent=text;

  b.style.gridArea=area;

  b.setAttribute("aria-label",label);

  b.addEventListener("pointerdown",e=>{

   if(e.button!==undefined&&e.button!==0)return;

   e.preventDefault();

   b.setPointerCapture(e.pointerId);

   held.set(e.pointerId,key);

   keys.add(key);

  });

  for(const ev of [
   "pointerup",
   "pointercancel",
   "lostpointercapture"
  ]){

   b.addEventListener(ev,e=>{

    release(e.pointerId);

   });

  }

  arrows.append(b);

 }

 direction("▲","arrowup","Mover arriba","up");

 direction("◀","arrowleft","Mover izquierda","left");

 direction("▼","arrowdown","Mover abajo","down");

 direction("▶","arrowright","Mover derecha","right");

 // BOTONES RÁPIDOS

 function button(text,fn){

  const b=document.createElement("button");

  b.type="button";
  b.textContent=text;
  b.onclick=fn;

  return b;

 }

 quick.append(

  button("− Zoom",()=>
   document.getElementById("minus").click()
  ),

  button("+ Zoom",()=>
   document.getElementById("plus").click()
  ),

  button("Centrar",()=>
   document.getElementById("center").click()
  ),

  button("Explorar",()=>
   K.select("none")
  )

 );

 window.addEventListener("blur",clear);

 document.addEventListener(
  "visibilitychange",()=>{

   if(document.hidden)clear();

  }
 );

 // CONFIGURACIÓN

 const switches=[];
 const fullButtons=[];

 const names={

  auto:"Automático",
  on:"Activado",
  off:"Desactivado"

 };

 function addSettings(parent){

  if(!parent)return;

  const box=document.createElement("div");

  box.className="kr-mobile-options";

  const toggle=button("",()=>{

   mode=mode==="auto"?"on":
    mode==="on"?"off":"auto";

   refresh();

  });

  // PANTALLA COMPLETA

  const full=button(
   "Pantalla completa",async()=>{

    try{

     if(document.fullscreenElement){

      await document.exitFullscreen();

     }else if(
      document.documentElement.requestFullscreen
     ){

      await document.documentElement
       .requestFullscreen();

     }else{

      full.textContent=
       "Pantalla completa no disponible";

     }

    }catch(e){

     full.textContent=
      "Pantalla completa no disponible";

    }

  });

  box.append(toggle,full);

  parent.append(box);

  switches.push(toggle);
  fullButtons.push(full);

 }

 addSettings(
  document.querySelector(".kr-option-list")
 );

 const settings=[
  ...document.querySelectorAll("#kr-menu details")
 ].find(d=>

  d.querySelector("summary").textContent===
   "Configuración"

 );

 addSettings(settings);

 document.addEventListener(
  "fullscreenchange",()=>{

   for(const b of fullButtons){

    b.textContent=document.fullscreenElement?

     "Salir de pantalla completa":

     "Pantalla completa";

   }

  }
 );

 // ACTIVAR Y DESACTIVAR MODO MÓVIL

 function refresh(){

  const enabled=
   mode==="on"||
   (mode==="auto"&&media.matches);

  document.body.classList.toggle(
   "kr-mobile",enabled
  );

  pad.hidden=!enabled;

  if(!enabled)clear();

  for(const b of switches){

   b.textContent=
    "Modo móvil: "+names[mode];

  }

  try{

   localStorage.setItem("kr.mobile",mode);

  }catch(e){}

 }

 media.addEventListener("change",refresh);

 // DISEÑO ADAPTADO A CELULARES

 const style=document.createElement("style");

 style.textContent=[

  ".kr-map-column{min-width:0}",

  ".kr-touch[hidden]{display:none!important}",

  ".kr-touch{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px;margin-top:9px;background:#203027;border:1px solid #657a61;border-radius:8px}",

  ".kr-arrows{display:grid;grid-template-columns:repeat(3,44px);grid-template-rows:repeat(2,44px);grid-template-areas:'. up .' 'left down right';gap:5px}",

  ".kr-arrows button{padding:0;min-width:44px;min-height:44px;font-size:20px;touch-action:none;user-select:none}",

  ".kr-arrows button:active{background:#d9bd7d;color:#192b21}",

  ".kr-quick-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}",

  ".kr-quick-actions button{padding:7px 9px;font-size:12px;min-height:44px}",

  ".kr-mobile-options{display:grid;gap:8px;margin-top:8px}",

  ".kr-mobile .kr-layout{grid-template-columns:minmax(0,1fr)}",

  ".kr-mobile .kr-layout .kr-build{max-height:none}",

  ".kr-mobile .tools{gap:5px;flex-wrap:wrap}",

  ".kr-mobile .kr-buttons{grid-template-columns:repeat(2,minmax(0,1fr))}",

  ".kr-mobile .kr-management-nav button{min-height:44px}",

  "@media(max-width:380px){.kr-touch{gap:5px;padding:6px}.kr-quick-actions button{padding:5px;font-size:11px}}"

 ].join("");

 document.head.append(style);

 refresh();

})();
// KINGDOM RISE - NUEVAS PROFESIONES Y PERSONAJES

(() => {

 const K=window.krKingdom;
 const P=window.krVillagers;

 if(!K||!P||window.krExtraJobs)return;

 window.krExtraJobs=true;

 // PROFESIONES Y COLORES

 const roles={

  builder:["Constructor","#db9e55","#e9bd71"],

  merchant:["Mercader","#aa744e","#f6db83"],

  guard:["Guardia","#557b9b","#d4dce8"],

  priest:["Sacerdote","#9573a8","#e3d1f0"],

  artist:["Artista","#b75b75","#ffc5da"],

  gardener:["Jardinero","#559c74","#c1e5a5"]

 };

 const jobs={

  market:"merchant",
  tower:"guard",
  gate:"guard",
  castle:"guard",
  cathedral:"priest",
  arena:"artist",
  fountain:"gardener"

 };

 const extras=new WeakMap();

 const count=COLS*ROWS;

 const prev=new Int32Array(count);
 const queue=new Int32Array(count);

 const dirs=[
  [1,0],[-1,0],[0,1],[0,-1]
 ];

 // SISTEMA DE RUTAS

 function walkable(x,y){

  if(x<0||y<0||x>=COLS||y>=ROWS)
   return false;

  const b=K.occupied.get(x+","+y);

  return b?

   b.left<=0&&
   ["road","bridge","gate"].includes(b.type):

   ["grass","sand"].includes(map[y][x].kind);

 }

 function perimeter(b){

  const d=K.catalog[b.type];

  const w=d.w||1;
  const h=d.h||1;

  const out=[];

  for(let i=0;i<w;i++){

   out.push(
    [b.x+i,b.y-1],
    [b.x+i,b.y+h]
   );

  }

  for(let j=0;j<h;j++){

   out.push(
    [b.x-1,b.y+j],
    [b.x+w,b.y+j]
   );

  }

  return out.filter(([x,y])=>walkable(x,y));

 }

 function path(v,goals){

  const sx=Math.floor(v.x/TILE);
  const sy=Math.floor(v.y/TILE);

  if(!goals.length)return null;

  if(!walkable(sx,sy)){

   const safe=dirs
    .map(([dx,dy])=>[sx+dx,sy+dy])
    .find(([x,y])=>walkable(x,y));

   return safe?[{
    x:safe[0]*TILE+16,
    y:safe[1]*TILE+16
   }]:null;

  }

  const start=sy*COLS+sx;

  const targets=new Set(
   goals.map(([x,y])=>y*COLS+x)
  );

  prev.fill(-1);
  prev[start]=start;

  let a=0;
  let b=1;
  let found=-1;

  queue[0]=start;

  while(a<b){

   const id=queue[a++];

   if(targets.has(id)){

    found=id;
    break;

   }

   const x=id%COLS;
   const y=Math.floor(id/COLS);

   for(const [dx,dy] of dirs){

    const nx=x+dx;
    const ny=y+dy;
    const n=ny*COLS+nx;

    if(!walkable(nx,ny)||prev[n]!==-1)
     continue;

    prev[n]=id;

    queue[b++]=n;

   }

  }

  if(found<0)return null;

  const out=[];

  for(let n=found;n!==start;n=prev[n]){

   out.push({

    x:(n%COLS)*TILE+16,

    y:Math.floor(n/COLS)*TILE+16

   });

  }

  return out.reverse();

 }

 // REGISTRAR TRABAJADORES

 function bind(v){

  let e=extras.get(v);

  if(e)return e;

  e={

   job:null,
   role:null,
   working:false,
   retry:0,
   regular:!!v.working

  };

  extras.set(v,e);

  Object.defineProperty(v,"working",{

   configurable:true,

   get(){

    return v.job?e.regular:e.working;

   },

   set(value){

    e.regular=!!value;

   }

  });

  return e;

 }

 // ASIGNAR NUEVOS EMPLEOS

 function assign(){

  const available=[];

  for(const b of K.buildings.values()){

   const role=b.left>0?
    "builder":jobs[b.type];

   if(role){

    available.push({b,role});

   }

  }

  available.sort((a,b)=>

   Number(b.role==="builder")-
   Number(a.role==="builder")

  );

  let index=0;

  for(const v of P.villagers){

   const e=bind(v);

   const j=v.job?null:
    available[index++]||null;

   if(e.job===(j?.b||null)&&
      e.role===(j?.role||null))continue;

   if(!v.job){

    v.route=[];
    v.wait=0;

   }

   e.job=j?.b||null;

   e.role=j?.role||null;

   e.working=false;

   e.retry=0;

  }

 }

 // INFORMACIÓN DE EMPLEOS

 const status=document.createElement("p");

 status.style.cssText=

  "color:#e5c68d;font-size:12px;"+
  "margin:6px 0";

 const nav=document.querySelector(
  ".kr-management-nav"
 );

 nav.before(status);

 let timer=1;
 let earn=0;
 let check=0;

 const previousUpdate=update;

 update=function(dt){

  previousUpdate(dt);

  const menu=document.getElementById("kr-menu");

  if(menu&&!menu.hidden)return;

  timer+=dt;
  earn+=dt;
  check+=dt;

  if(timer>=1){

   timer=0;

   assign();

  }

  let budget=2;

  for(const v of P.villagers){

   const e=bind(v);

   if(v.job||!e.job){

    e.working=false;

    continue;

   }

   const b=e.job;

   if(

    K.buildings.get(b.x+","+b.y)!==b||

    (e.role==="builder"&&b.left<=0)

   ){

    e.job=null;
    e.role=null;
    e.working=false;

    v.route=[];
    v.wait=0;

    continue;

   }

   const gx=Math.floor(v.x/TILE);
   const gy=Math.floor(v.y/TILE);

   if(!v.route.length){

    const goals=perimeter(b);

    e.working=goals.some(
     ([x,y])=>x===gx&&y===gy
    );

    v.wait=1;

    if(!e.working){

     e.retry-=dt;

     if(e.retry<=0&&budget>0){

      budget--;

      e.retry=1.5;

      const route=path(v,goals);

      if(route?.length){

       v.route=route;
       v.wait=0;

      }

     }

    }

   }else{

    e.working=false;
    v.wait=0;

   }

   // CONSTRUCTORES ACELERAN LAS OBRAS

   if(
    e.working&&
    e.role==="builder"&&
    b.left>0
   ){

    b.left=Math.max(.01,b.left-dt*.6);

    K.invalidate();

   }

  }

  // INGRESOS DE MERCADERES Y ARTISTAS

  if(earn>=10){

   earn-=10;

   let gold=0;

   for(const v of P.villagers){

    const e=extras.get(v);

    if(v.job||!e?.working)continue;

    if(e.role==="merchant")gold+=2;

    if(e.role==="artist")gold++;

   }

   if(gold){

    K.resources.gold+=gold;

    K.refresh();
    K.save();

   }

  }

  if(check>=1){

   check=0;

   const counts={};

   for(const v of P.villagers){

    const e=extras.get(v);

    if(!v.job&&e?.role&&e.working){

     counts[e.role]=(counts[e.role]||0)+1;

    }

   }

   status.textContent=

    "Otros oficios: "+

    (Object.entries(counts)

     .map(([k,n])=>roles[k][0]+" "+n)

     .join(" · ")||

     "Sin trabajadores activos");

  }

 };

 // CREAR PERSONAJES PIXEL ART

 const sprites={};

 for(const [role,[name,color,accent]]
     of Object.entries(roles)){

  sprites[role]=[0,1].map(step=>{

   const s=document.createElement("canvas");

   s.width=14;
   s.height=18;

   const c=s.getContext("2d");

   R(c,3,15,9,2,"#42523a");

   R(c,5,1,5,5,"#e5b78b");

   R(c,4,0,7,2,accent);

   R(c,4,6,7,7,color);

   R(c,3,7,2,5,"#dda87d");

   R(c,11,7,2,5,"#dda87d");

   R(c,5,13,2,step?4:2,"#51443b");

   R(c,9,13,2,step?2:4,"#51443b");

   R(c,5,10,6,2,accent);

   R(c,9,3,1,1,"#40312b");

   return s;

  });

 }

 // CAPA DE PERSONAJES

 const layer=document.createElement("canvas");

 layer.width=W;
 layer.height=H;

 layer.style.cssText=

  "position:absolute;inset:0;"+
  "width:100%;height:100%;"+
  "pointer-events:none;z-index:0;"+
  "image-rendering:pixelated";

 document.querySelector(".map-frame")
  .append(layer);

 const c=layer.getContext("2d");

 const routeButton=[
  ...document.querySelectorAll("button")
 ].find(b=>b.textContent.startsWith("Rutas:"));

 let last=-1;

 const previousDraw=draw;

 draw=function(time){

  previousDraw(time);

  const menu=document.getElementById("kr-menu");

  if(menu&&!menu.hidden)return;

  if(last>=0&&time-last<1/24)return;

  last=time;

  c.setTransform(1,0,0,1,0,0);

  c.clearRect(0,0,W,H);

  c.imageSmoothingEnabled=false;

  c.setTransform(

   camera.zoom,0,0,camera.zoom,

   -Math.round(camera.x*camera.zoom),

   -Math.round(camera.y*camera.zoom)

  );

  for(const v of P.villagers){

   const e=extras.get(v);

   if(v.job||!e?.role)continue;

   const x=Math.round(v.x);

   const y=Math.round(v.y);

   if(

    x<camera.x-30||

    x>camera.x+W/camera.zoom+30||

    y<camera.y-30||

    y>camera.y+H/camera.zoom+30

   )continue;

   const [name,color,accent]=roles[e.role];

   // MOSTRAR RUTAS

   if(

    routeButton?.textContent==="Rutas: sí"&&

    v.route.length

   ){

    c.beginPath();

    c.moveTo(x,y);

    for(const p of v.route){

     c.lineTo(p.x,p.y);

    }

    c.strokeStyle=accent;

    c.lineWidth=1.5;

    c.setLineDash([4,4]);

    c.stroke();

    c.setLineDash([]);

   }

   const step=Math.floor(time*7+v.id)%2;

   c.drawImage(

    sprites[e.role][v.moving?step:0],

    x-7,y-15

   );

   // ANIMACIONES Y ACCESORIOS

   if(e.working){

    const offset=step?3:0;

    if(e.role==="builder"){

     R(c,x+7,y-12+offset,2,10,"#88623a");

     R(c,x+4,y-13+offset,8,3,"#cbd2d1");

    }else if(e.role==="merchant"){

     R(c,x+6,y-8,7,7,"#8d5639");

     R(c,x+7,y-8,5,2,"#f7d66b");

    }else if(e.role==="guard"){

     R(c,x+5,y-10,7,10,"#d5c69f");

     R(c,x+7,y-8,3,6,"#597b9d");

    }else if(e.role==="priest"){

     R(c,x+5,y-9+offset,7,5,"#dcb98b");

     R(c,x+8,y-9+offset,1,5,"#72533d");

    }else if(e.role==="artist"){

     R(c,x+5,y-8+offset,7,6,"#d9a461");

     R(c,x+10,y-12+offset,2,6,"#936b47");

    }else{

     R(c,x+5,y-7,8,5,"#6293a3");

     if(step){

      R(c,x+14,y-2,2,5,"#9be0e8");

     }

    }

   }

   // NOMBRE DE LA PROFESIÓN

   c.font="bold 10px Arial";

   c.textAlign="center";

   const label=name+

    (e.working?" ✓":

     v.route.length?" →":" · Sin ruta");

   const w=c.measureText(label).width+8;

   R(c,x-w/2,y-30,w,13,"#24362bea");

   c.fillStyle=accent;

   c.fillText(label,x,y-20);

  }

 };

})();
// KINGDOM RISE - ANIMALES Y FAUNA AMBIENTAL

(() => {

 const K=window.krKingdom;

 const frame=document.querySelector(".map-frame");

 if(!K||!frame||window.krFauna)return;

 window.krFauna=true;

 let enabled=true;

 try{

  enabled=localStorage.getItem("kr.fauna")!=="no";

 }catch(e){}

 // ESPECIES

 const species={

  sheep:{
   speed:17,
   ground:["grass"]
  },

  rabbit:{
   speed:34,
   ground:["grass","sand","forest"]
  },

  deer:{
   speed:26,
   ground:["grass","forest"]
  },

  duck:{
   speed:19,
   ground:["water"]
  },

  bird:{
   speed:55,
   ground:null
  }

 };

 const animals=[];

 // TERRENOS VÁLIDOS

 function valid(type,x,y){

  if(x<0||y<0||x>=COLS||y>=ROWS)
   return false;

  if(type==="bird")return true;

  return !K.occupied.has(x+","+y)&&

   species[type].ground.includes(
    map[y][x].kind
   );

 }

 function find(type,x,y){

  for(let r=0;r<15;r++){

   for(let j=-r;j<=r;j++){

    for(let i=-r;i<=r;i++){

     if(Math.max(
      Math.abs(i),Math.abs(j)
     )!==r)continue;

     if(valid(type,x+i,y+j)){

      return [x+i,y+j];

     }

    }

   }

  }

  return null;

 }

 function spawn(type,x,y){

  const p=find(type,x,y);

  if(!p)return;

  animals.push({

   type,

   x:p[0]*TILE+16,

   y:p[1]*TILE+16,

   target:null,

   wait:.3+Math.random()*3,

   dir:1,

   moving:false

  });

 }

 // DISTRIBUIR ANIMALES

 for(const p of [

  [30,27],[34,34],[39,26],[40,36],

  [15,39],[58,34],[66,44],[23,15]

 ])spawn("sheep",...p);

 for(const p of [

  [31,30],[37,25],[41,33],[29,36],

  [20,23],[58,16],[65,42],[13,50]

 ])spawn("rabbit",...p);

 for(const p of [

  [26,25],[32,39],[18,18],

  [59,25],[68,38],[45,49]

 ])spawn("deer",...p);

 for(const y of [12,23,28,33,38,49]){

  spawn(

   "duck",

   Math.round(
    47+Math.sin(y*.18)*5+
    Math.sin(y*.067)*5
   ),

   y

  );

 }

 for(const p of [

  [32,26],[40,32],[49,37],

  [18,12],[65,46]

 ])spawn("bird",...p);

 // TEXTURAS PIXEL ART

 const sprites={};

 for(const type of Object.keys(species)){

  sprites[type]=[0,1].map(step=>{

   const s=document.createElement("canvas");

   s.width=26;
   s.height=22;

   const c=s.getContext("2d");

   const r=(x,y,w,h,color)=>
    R(c,x,y,w,h,color);

   // OVEJAS

   if(type==="sheep"){

    r(3,18,18,2,"#435937");

    r(5,7,15,11,"#c8c8bd");

    r(7,5,12,10,"#f1eed6");

    r(4,9,16,5,"#eeecd7");

    r(9,6,5,3,"#ffffff");

    r(19,10,5,6,"#665e52");

    r(22,11,2,2,"#e1dace");

    r(21,11,1,1,"#242622");

    r(6,17,3,step?4:2,"#575149");

    r(16,17,3,step?2:4,"#575149");

   // CONEJOS

   }else if(type==="rabbit"){

    r(5,18,15,2,"#435937");

    r(6,11,12,7,"#b89974");

    r(14,8,7,8,"#d0b28c");

    r(15,2,2,7,"#d0b28c");

    r(19,1,2,8,"#d0b28c");

    r(16,3,1,4,"#e9b6a9");

    r(20,3,1,4,"#e9b6a9");

    r(4,12,4,4,"#f0eadb");

    r(19,10,1,1,"#272b26");

    r(8,17,6,step?2:3,"#89694f");

    r(16,17,5,2,"#89694f");

   // CIERVOS

   }else if(type==="deer"){

    r(3,20,20,2,"#435937");

    r(4,8,15,8,"#a9784b");

    r(6,8,10,3,"#c99864");

    r(17,5,4,10,"#98643c");

    r(19,3,6,5,"#c08f61");

    r(23,5,2,2,"#423327");

    r(21,4,1,1,"#282721");

    r(19,0,1,5,"#76543c");

    r(17,0,3,1,"#76543c");

    r(22,0,1,4,"#76543c");

    r(5,15,2,step?6:4,"#5d4433");

    r(8,15,2,step?4:6,"#5d4433");

    r(15,15,2,step?4:6,"#5d4433");

    r(18,15,2,step?6:4,"#5d4433");

    r(2,9,3,3,"#f2d9b4");

   // PATOS

   }else if(type==="duck"){

    r(3,16,20,1,"#a1d4d7");

    r(6,19,17,1,"#8bc2c8");

    r(6,11,12,6,"#cfc6a5");

    r(9,10,8,4,"#9e9680");

    r(16,6,6,8,"#4c8062");

    r(22,9,4,2,"#e5b446");

    r(20,7,1,1,"#252c26");

    r(16,13,4,1,"#fff5d0");

    if(step){

     r(9,17,10,1,"#c4e4e4");

    }

   // AVES

   }else{

    r(9,8,10,5,"#6d574a");

    r(18,7,4,4,"#967c64");

    r(22,8,3,1,"#d8b36f");

    r(19,8,1,1,"#222722");

    if(step){

     r(4,10,9,3,"#a18a72");

     r(8,13,8,4,"#57463d");

    }else{

     r(5,3,4,7,"#a18a72");

     r(8,6,7,5,"#57463d");

    }

   }

   return s;

  });

 }

 // COMPORTAMIENTO DE LOS ANIMALES

 function move(a,dt){

  const tx=Math.floor(a.x/TILE);

  const ty=Math.floor(a.y/TILE);

  a.moving=false;

  if(!valid(a.type,tx,ty)){

   const p=find(a.type,tx,ty);

   if(!p)return;

   a.x=p[0]*TILE+16;

   a.y=p[1]*TILE+16;

   a.target=null;

   return;

  }

  if(a.wait>0){

   a.wait-=dt;

   return;

  }

  if(!a.target){

   const dirs=[
    [1,0],[-1,0],[0,1],[0,-1]
   ];

   const reach=a.type==="bird"?3:1;

   const candidates=dirs.map(

    ([dx,dy])=>[
     tx+dx*reach,
     ty+dy*reach
    ]

   ).filter(

    ([x,y])=>valid(a.type,x,y)

   );

   if(!candidates.length){

    a.wait=2;

    return;

   }

   const p=candidates[

    Math.floor(
     Math.random()*candidates.length
    )

   ];

   a.target={

    x:p[0]*TILE+16,

    y:p[1]*TILE+16

   };

  }

  const target=a.target;

  if(!valid(

   a.type,

   Math.floor(target.x/TILE),

   Math.floor(target.y/TILE)

  )){

   a.target=null;

   return;

  }

  const dx=target.x-a.x;
  const dy=target.y-a.y;

  const d=Math.hypot(dx,dy);

  const step=species[a.type].speed*dt;

  if(dx!==0){

   a.dir=dx>0?1:-1;

  }

  a.moving=true;

  if(d<=step){

   a.x=target.x;
   a.y=target.y;

   a.target=null;

   a.wait=a.type==="bird"?

    .1:.6+Math.random()*3;

  }else{

   a.x+=dx/d*step;

   a.y+=dy/d*step;

  }

 }

 // ACTUALIZACIÓN OPTIMIZADA

 let timer=0;

 const oldUpdate=update;

 update=function(dt){

  oldUpdate(dt);

  if(!enabled)return;

  const menu=document.getElementById("kr-menu");

  if(menu&&!menu.hidden)return;

  timer+=dt;

  if(timer<.1)return;

  for(const a of animals){

   move(a,Math.min(timer,.2));

  }

  timer=0;

 };

 // DIBUJAR ANIMALES

 const layer=document.createElement("canvas");

 layer.width=W;

 layer.height=H;

 layer.style.cssText=

  "position:absolute;inset:0;"+
  "width:100%;height:100%;"+
  "pointer-events:none;z-index:0;"+
  "image-rendering:pixelated";

 frame.append(layer);

 const c=layer.getContext("2d");

 let last=-1;

 const oldDraw=draw;

 draw=function(time){

  oldDraw(time);

  const menu=document.getElementById("kr-menu");

  if(menu&&!menu.hidden)return;

  if(last>=0&&time-last<1/20)return;

  last=time;

  c.setTransform(1,0,0,1,0,0);

  c.clearRect(0,0,W,H);

  if(!enabled)return;

  c.imageSmoothingEnabled=false;

  c.setTransform(

   camera.zoom,0,0,camera.zoom,

   -Math.round(camera.x*camera.zoom),

   -Math.round(camera.y*camera.zoom)

  );

  for(const a of animals){

   if(

    a.x<camera.x-30||

    a.x>camera.x+W/camera.zoom+30||

    a.y<camera.y-30||

    a.y>camera.y+H/camera.zoom+30

   )continue;

   const step=a.moving?

    Math.floor(time*6)%2:0;

   const hop=

    a.type==="rabbit"&&a.moving?

     step*3:0;

   const y=Math.round(a.y)-

    (a.type==="bird"?35:18)-hop;

   c.save();

   c.translate(Math.round(a.x),y);

   c.scale(a.dir,1);

   c.drawImage(

    sprites[a.type][step],-13,0

   );

   c.restore();

  }

 };

 // OPCIÓN DE RENDIMIENTO

 const settings=document.querySelector(
  ".kr-option-list"
 );

 if(settings){

  const b=document.createElement("button");

  b.textContent=enabled?"Fauna: sí":"Fauna: no";

  b.onclick=()=>{

   enabled=!enabled;

   b.textContent=enabled?"Fauna: sí":"Fauna: no";

   try{

    localStorage.setItem(
     "kr.fauna",enabled?"yes":"no"
    );

   }catch(e){}

   last=-1;

  };

  settings.append(b);

 }

 window.krAnimals=animals;

})();