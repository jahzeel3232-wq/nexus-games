
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const W = canvas.width;
const H = canvas.height;

let state = "menu";
let level = 0;
let selectedLevel = 0;
let shopIndex = 0;
let camera = 0;
let coins = 0;
let lives = 3;
let score = 0;
let frame = 0;
let keys = {};
let jumpPressed = false;
let powerPressed = false;

let player;
let platforms = [];
let treasures = [];
let enemies = [];
let goal;
let buttons = [];
let message = "";

const gravity = 0.65;
const worldWidth = 2200;

// PERSONAJES

const characters = [
  {
    name:"CLÁSICO",
    price:0,
    ability:"Equilibrado",
    body:"#258e91",
    head:"#e9bc63",
    legs:"#20384c"
  },
  {
    name:"NINJA",
    price:50,
    ability:"Doble salto",
    body:"#353746",
    head:"#20212b",
    legs:"#131827"
  },
  {
    name:"ROBOT",
    price:100,
    ability:"4 vidas",
    body:"#a6b7c9",
    head:"#687b91",
    legs:"#344755"
  },
  {
    name:"EXPLORADOR",
    price:150,
    ability:"+25% velocidad",
    body:"#42a56a",
    head:"#80552e",
    legs:"#46513d"
  },
  {
    name:"FANTASMA",
    price:250,
    ability:"Inmunidad temporal",
    body:"#b993ef",
    head:"#ded1fa",
    legs:"#8e72d9"
  },
  {
    name:"CABALLERO",
    price:350,
    ability:"Escudo protector",
    body:"#bd5252",
    head:"#a6b7c9",
    legs:"#44495e"
  }
];

// GUARDADO

let profile = {
  wallet:0,
  owned:[0],
  selected:0
};

try {
  const saved = localStorage.getItem(
    "pixelQuest.characters.v1"
  );
  if(saved) {
    const data = JSON.parse(saved);
    if(Array.isArray(data.owned) &&
       data.owned.includes(data.selected)) {
      profile = data;
    }
  }
} catch(error) {
  console.log("Guardado no disponible");
}

function save() {
  try {
    localStorage.setItem(
      "pixelQuest.characters.v1",
      JSON.stringify(profile)
    );
  } catch(error) {
    console.log("No se pudo guardar");
  }
}

// NIVELES

const levels = [
  {
    name:"BOSQUE VERDE",
    sky:"#75c9ed",
    mountain:"#83a99b",
    ground:"#54b84e",
    dirt:"#75472b",
    enemy:"#7d3db1",

    platforms:[
      [0,475,650,65],
      [720,475,550,65],
      [1340,475,860,65],
      [180,380,150,22],
      [400,310,150,22],
      [570,390,100,22],
      [800,360,160,22],
      [1050,290,140,22],
      [1250,380,150,22],
      [1500,350,160,22],
      [1750,290,160,22]
    ],

    enemies:[
      [500,443,450,618],
      [900,443,750,1200],
      [1600,443,1400,1900]
    ]
  },

  {
    name:"CUEVA MISTERIOSA",
    sky:"#22203c",
    mountain:"#51416e",
    ground:"#7854a6",
    dirt:"#443052",
    enemy:"#d45a9a",

    platforms:[
      [0,475,500,65],
      [570,475,400,65],
      [1050,475,500,65],
      [1630,475,570,65],
      [130,380,140,22],
      [340,300,140,22],
      [550,380,130,22],
      [750,320,150,22],
      [990,260,130,22],
      [1200,360,140,22],
      [1450,290,150,22],
      [1740,350,150,22],
      [1950,270,140,22]
    ],

    enemies:[
      [350,443,300,468],
      [850,443,700,938],
      [1500,443,1300,1518],
      [1800,443,1700,2000]
    ]
  },

  {
    name:"MUNDO VOLCÁNICO",
    sky:"#381c2a",
    mountain:"#873c35",
    ground:"#d35c32",
    dirt:"#603326",
    enemy:"#e5a52d",

    platforms:[
      [0,475,400,65],
      [470,475,360,65],
      [920,475,380,65],
      [1390,475,350,65],
      [1830,475,370,65],
      [100,370,120,22],
      [280,290,120,22],
      [500,360,120,22],
      [700,260,130,22],
      [920,350,120,22],
      [1110,270,140,22],
      [1320,370,120,22],
      [1510,280,140,22],
      [1740,350,120,22],
      [1930,270,130,22]
    ],

    enemies:[
      [280,443,200,368],
      [600,443,500,778],
      [1100,443,1000,1250],
      [1500,443,1400,1700],
      [1900,443,1840,2100]
    ]
  }
];

let checkpoint = 70;

// CARGAR NIVEL

function loadLevel(index) {

  level = index;
  selectedLevel = index;

  const data = levels[level];

  player = {
    x:70,
    y:350,
    w:32,
    h:40,
    vx:0,
    vy:0,
    speed:profile.selected===3 ? 6.25 : 5,
    grounded:false,
    jumps:0,
    invulnerable:0,
    ghost:0,
    cooldown:0,
    shield:profile.selected===5
  };

  platforms = data.platforms.map(p=>({
    x:p[0],y:p[1],w:p[2],h:p[3]
  }));

  treasures = [];

  for(let p of platforms) {

    let count = p.h===65
      ? Math.max(1,Math.floor(p.w/135))
      : 1;

    for(let i=0;i<count;i++) {

      let x = p.x+(i+1)*p.w/(count+1)-10;

      if(x>100 && x<2080) {
        treasures.push({
          x:x,
          y:p.y-42,
          w:20,
          h:20,
          got:false
        });
      }
    }
  }

  enemies = data.enemies.map(e=>({
    x:e[0],
    y:e[1],
    w:32,
    h:32,
    min:e[2],
    max:e[3],
    vx:1.5+level*0.4,
    alive:true
  }));

  goal = {
    x:2110,y:375,w:45,h:100
  };

  camera = 0;
  frame = 0;
  checkpoint = 70;
  lives = profile.selected===2 ? 4 : 3;

  keys = {};
  jumpPressed = false;
  powerPressed = false;

  updateHUD();
}

function updateHUD() {
  document.getElementById("coins").textContent = coins;
  document.getElementById("lives").textContent = lives;
  document.getElementById("score").textContent = score;
}

function screen(name) {

  state = name;
  buttons = [];
  keys = {};
  jumpPressed = false;
  powerPressed = false;

  const labels = {
    menu:"JUGAR",
    shop:"VOLVER",
    levels:"JUGAR",
    playing:"MENÚ",
    win:"CONTINUAR",
    finished:"MENÚ",
    gameover:"REINTENTAR"
  };

  document.getElementById("startButton")
    .textContent = labels[name];
}

function startGame(index) {
  coins = 0;
  score = 0;
  loadLevel(index);
  screen("playing");
}

function nextLevel() {
  if(level<2) {
    loadLevel(level+1);
    screen("playing");
  } else {
    screen("finished");
  }
}

function goMenu() {
  message = "";
  screen("menu");
}

// TIENDA

function openShop() {
  shopIndex = profile.selected;
  message = "";
  screen("shop");
}

function buyCharacter(index) {

  const c = characters[index];

  if(profile.owned.includes(index)) {

    profile.selected = index;
    message = "PERSONAJE EQUIPADO";

  } else if(profile.wallet>=c.price) {

    profile.wallet -= c.price;
    profile.owned.push(index);
    profile.selected = index;

    message = "¡PERSONAJE DESBLOQUEADO!";

  } else {

    message = "MONEDAS INSUFICIENTES";

  }

  save();
}

// FÍSICA

function collision(a,b) {
  return a.x < b.x+b.w &&
         a.x+a.w > b.x &&
         a.y < b.y+b.h &&
         a.y+a.h > b.y;
}

function respawn() {

  lives--;

  if(lives<=0) {
    lives = 0;
    updateHUD();
    screen("gameover");
    return;
  }

  player.x = checkpoint;
  player.y = 300;
  player.vx = 0;
  player.vy = 0;
  player.jumps = 0;
  player.grounded = false;
  player.invulnerable = 100;
  player.ghost = 0;
  player.shield = profile.selected===5;

  updateHUD();
}

function update() {

  if(state!=="playing") return;

  frame++;

  player.vx = 0;

  if(keys.arrowright || keys.d) {
    player.vx = player.speed;
  }

  if(keys.arrowleft || keys.a) {
    player.vx = -player.speed;
  }

  // Salto y doble salto

  if(jumpPressed) {

    if(player.grounded ||
      (profile.selected===1 && player.jumps===1)) {

      player.vy = -13;
      player.grounded = false;
      player.jumps++;
    }

    jumpPressed = false;
  }

  // Poder del fantasma

  if(powerPressed) {

    if(profile.selected===4 &&
       player.cooldown===0) {

      player.ghost = 180;
      player.cooldown = 480;
    }

    powerPressed = false;
  }

  player.x += player.vx;

  player.x = Math.max(
    0,
    Math.min(worldWidth-player.w,player.x)
  );

  // Colisión horizontal

  for(let p of platforms) {

    if(collision(player,p)) {

      if(player.vx>0) {
        player.x = p.x-player.w;
      } else if(player.vx<0) {
        player.x = p.x+p.w;
      }

    }
  }

  // Colisión vertical

  let oldBottom = player.y+player.h;

  player.vy = Math.min(18,player.vy+gravity);
  player.y += player.vy;
  player.grounded = false;

  for(let p of platforms) {

    if(collision(player,p)) {

      if(player.vy>0 && oldBottom<=p.y+1) {

        player.y = p.y-player.h;
        player.vy = 0;
        player.grounded = true;
        player.jumps = 0;

        if(p.h===65 && p.x>checkpoint) {
          checkpoint = p.x+35;
        }

      } else if(player.vy<0) {

        player.y = p.y+p.h;
        player.vy = 0;

      }
    }
  }

  // Monedas

  for(let c of treasures) {

    if(!c.got && collision(player,c)) {

      c.got = true;
      coins++;
      profile.wallet++;
      score += 100;

      save();
    }
  }

  // Enemigos

  for(let e of enemies) {

    if(!e.alive) continue;

    e.x += e.vx;

    if(e.x<=e.min || e.x>=e.max) {

      e.x = Math.max(
        e.min,Math.min(e.max,e.x)
      );

      e.vx *= -1;
    }

    if(collision(player,e)) {

      if(player.vy>1 && oldBottom<=e.y+8) {

        e.alive = false;
        player.vy = -8;
        score += 200;

      } else if(
        player.invulnerable===0 &&
        player.ghost===0
      ) {

        if(player.shield) {

          player.shield = false;
          player.invulnerable = 100;

        } else {

          respawn();
          return;

        }
      }
    }
  }

  if(player.invulnerable>0) {
    player.invulnerable--;
  }

  if(player.ghost>0) player.ghost--;
  if(player.cooldown>0) player.cooldown--;

  if(player.y>H+100) {
    respawn();
    return;
  }

  // Victoria

  if(collision(player,goal)) {

    profile.wallet += 25;
    score += 500;

    save();
    updateHUD();
    screen("win");

    return;
  }

  camera = Math.max(
    0,
    Math.min(worldWidth-W,player.x-W*0.35)
  );

  updateHUD();
}

// HERRAMIENTAS GRÁFICAS

function rect(x,y,w,h,color) {
  ctx.fillStyle = color;
  ctx.fillRect(x,y,w,h);
}

function text(value,x,y,size,color="#fff") {

  ctx.font = "bold "+size+"px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;

  ctx.fillText(value,x,y);
}

function drawButton(x,y,w,h,label,action) {

  rect(x,y,w,h,"#35415c");

  ctx.strokeStyle = "#8d70ed";
  ctx.lineWidth = 2;
  ctx.strokeRect(x,y,w,h);

  text(label,x+w/2,y+h/2,18);

  buttons.push({
    x,y,w,h,action
  });
}

// DIBUJAR PERSONAJES

function drawCharacter(index,x,y,scale=1) {

  const c = characters[index];

  ctx.save();
  ctx.translate(x,y);
  ctx.scale(scale,scale);

  // Cabeza

  rect(5,0,22,8,c.head);

  if(index===1) {
    rect(4,8,24,15,c.head);
    rect(8,10,16,5,"#efc19e");
  } else if(index===2 || index===5) {
    rect(4,8,24,15,c.head);
  } else if(index===4) {
    rect(4,8,24,15,c.head);
  } else {
    rect(6,8,20,15,"#f3bd88");
  }

  // Ojos

  rect(10,12,4,4,index===2?"#65efff":"#181b28");
  rect(20,12,4,4,index===2?"#65efff":"#181b28");

  // Cuerpo

  rect(4,23,24,11,c.body);
  rect(0,23,4,10,c.body);
  rect(28,23,4,10,c.body);

  // Piernas

  if(index===4) {

    rect(4,34,8,6,c.body);
    rect(14,34,5,4,c.body);
    rect(21,34,7,6,c.body);

  } else {

    rect(6,34,8,6,c.legs);
    rect(19,34,8,6,c.legs);
  }

  // Detalles especiales

  if(index===2) {
    rect(14,-5,4,5,c.head);
    rect(12,-7,8,3,"#65efff");
    rect(12,26,8,5,"#65efff");
  }

  if(index===3) {
    rect(1,5,30,4,c.head);
    rect(12,24,8,10,"#d9ae65");
  }

  if(index===5) {
    rect(11,24,10,8,"#d7e0ed");
    rect(15,25,2,6,"#8b6571");
  }

  ctx.restore();
}

// FONDO

function drawBackground() {

  const data = levels[level];

  rect(0,0,W,H,data.sky);

  if(level===0) {
    rect(820,65,50,50,"#ffe889");
  }

  ctx.fillStyle = data.mountain;

  for(let i=-1;i<8;i++) {

    let x = i*380-(camera*0.3)%380;

    ctx.beginPath();
    ctx.moveTo(x,475);
    ctx.lineTo(x+180,170);
    ctx.lineTo(x+360,475);
    ctx.fill();
  }

  for(let i=0;i<15;i++) {

    let x = (
      (i*180-camera*0.35)%1100+1100
    )%1100-60;

    let y = 80+(i%4)*66;

    if(level===0) {

      rect(x,y,65,18,"#fff");
      rect(x+15,y-12,40,12,"#fff");

    } else {

      rect(
        x,y,5,5,
        level===1?"#a58bff":"#ff8c3d"
      );
    }
  }

  if(level===2) {
    rect(0,520,W,20,"#ed622e");
  }
}

function drawWorld() {

  drawBackground();

  const data = levels[level];

  // Plataformas

  for(let p of platforms) {

    let x = p.x-camera;

    rect(x,p.y,p.w,p.h,data.dirt);
    rect(x,p.y,p.w,9,data.ground);

    for(let i=10;i<p.w;i+=35) {

      rect(
        x+i,
        p.y+Math.min(25,p.h-6),
        15,5,"#a57851"
      );
    }
  }

  // Monedas

  for(let c of treasures) {

    if(c.got) continue;

    let x = c.x-camera;
    let y = c.y+Math.sin(
      frame*0.08+c.x
    )*3;

    rect(x+4,y,12,20,"#ffce32");
    rect(x,y+4,20,12,"#ffce32");
    rect(x+6,y+4,4,12,"#fff4ac");
  }

  // Enemigos

  for(let e of enemies) {

    if(!e.alive) continue;

    let x = e.x-camera;

    rect(x,e.y+5,32,27,data.enemy);
    rect(x+4,e.y,24,32,data.enemy);

    rect(x+5,e.y+8,8,9,"#fff");
    rect(x+20,e.y+8,8,9,"#fff");
    rect(x+8,e.y+11,4,5,"#222");
    rect(x+23,e.y+11,4,5,"#222");
  }

  // Meta

  let gx = goal.x-camera;

  rect(gx,goal.y,8,100,"#eee");
  rect(gx+8,goal.y,40,27,"#ffcf32");
  rect(gx+8,goal.y+27,40,27,"#397f8a");

  // Jugador

  if(player.invulnerable===0 || frame%10>=5) {

    let x = player.x-camera;
    let y = player.y;

    if(player.ghost>0) {

      ctx.globalAlpha = 0.4;
      rect(x-5,y-5,42,50,"#c1a5ff");
      ctx.globalAlpha = 0.65;
    }

    drawCharacter(profile.selected,x,y);

    ctx.globalAlpha = 1;

    if(player.shield) {
      ctx.strokeStyle = "#ffe889";
      ctx.lineWidth = 3;
      ctx.strokeRect(x-4,y-4,40,48);
    }
  }

  // Información

  rect(0,0,W,44,"rgba(12,17,30,0.85)");

  text(
    "NIVEL "+(level+1)+" · "+data.name,
    210,22,15
  );

  text(
    characters[profile.selected].name,
    W/2,22,16,"#b69aff"
  );

  text(
    "MONEDERO: "+profile.wallet,
    W-130,22,17,"#ffe889"
  );

  if(profile.selected===4) {

    rect(10,52,210,32,"#26334f");

    let status = player.ghost>0
      ? "INMUNIDAD: "+Math.ceil(player.ghost/60)
      : player.cooldown>0
      ? "RECARGA: "+Math.ceil(player.cooldown/60)
      : "F: PODER LISTO";

    text(status,115,68,15,"#ded1fa");
  }

  if(profile.selected===5) {

    rect(10,52,200,32,"#26334f");

    text(
      player.shield?"ESCUDO ACTIVO":"ESCUDO AGOTADO",
      110,68,14,"#ffe889"
    );
  }
}

// MENÚ PRINCIPAL

function menuBackground() {

  rect(0,0,W,H,"#11172a");

  for(let i=0;i<30;i++) {

    rect(
      (i*137)%W,
      (i*71)%H,
      4,4,"#303e61"
    );
  }

  text(
    "MONEDERO: "+profile.wallet,
    W-130,30,18,"#ffe889"
  );
}

function drawMenu() {

  menuBackground();

  text("PIXEL QUEST",W/2,90,60,"#b69aff");
  text("UNA AVENTURA PIXELADA",W/2,145,18);

  drawCharacter(
    profile.selected,
    W/2-40,175,2.5
  );

  text(
    characters[profile.selected].name,
    W/2,290,16,"#ffe889"
  );

  drawButton(
    330,320,300,48,
    "JUGAR",
    ()=>startGame(selectedLevel)
  );

  drawButton(
    330,380,300,48,
    "PERSONAJES",
    openShop
  );

  drawButton(
    330,440,300,48,
    "NIVELES",
    ()=>screen("levels")
  );

  text(
    "ENTER: jugar | C: personajes | N: niveles",
    W/2,515,14,"#b4c0da"
  );
}

// SELECTOR DE NIVELES

function drawLevels() {

  menuBackground();

  text(
    "SELECCIONA UN NIVEL",
    W/2,90,38,"#b69aff"
  );

  for(let i=0;i<3;i++) {

    let x = 50+i*295;
    const data = levels[i];

    rect(x,155,270,210,data.sky);
    rect(x,285,270,80,data.dirt);
    rect(x,285,270,10,data.ground);

    text("NIVEL "+(i+1),x+135,200,25);

    drawCharacter(
      profile.selected,
      x+119,245
    );

    drawButton(
      x,365,270,58,
      data.name,
      ()=>startGame(i)
    );

    buttons.push({
      x:x,
      y:155,
      w:270,
      h:210,
      action:()=>startGame(i)
    });

    if(i===selectedLevel) {

      ctx.strokeStyle = "#ffe889";
      ctx.lineWidth = 4;
      ctx.strokeRect(x,155,270,268);
    }
  }

  drawButton(30,470,150,42,"VOLVER",goMenu);

  text(
    "1, 2, 3 para elegir | ENTER para jugar",
    W/2,490,15
  );
}

// MENÚ DE PERSONAJES

function drawShop() {

  menuBackground();

  text("PERSONAJES",W/2,75,40,"#b69aff");

  text(
    "Compra personajes con tus monedas",
    W/2,120,18
  );

  for(let i=0;i<characters.length;i++) {

    let x = 30+(i%3)*305;
    let y = 150+Math.floor(i/3)*154;

    const c = characters[i];

    rect(x,y,290,140,"#24304a");

    ctx.strokeStyle = shopIndex===i
      ? "#ffe889"
      : "#465676";

    ctx.lineWidth = shopIndex===i ? 3 : 1;
    ctx.strokeRect(x,y,290,140);

    drawCharacter(i,x+15,y+30,1.7);

    text(c.name,x+180,y+28,18);
    text(c.ability,x+180,y+58,14,"#ccd5eb");

    let status = profile.selected===i
      ? "EQUIPADO"
      : profile.owned.includes(i)
      ? "DESBLOQUEADO"
      : c.price+" MONEDAS";

    text(
      status,
      x+180,y+100,14,
      profile.owned.includes(i)
      ? "#9af6be"
      : "#ffe889"
    );

    buttons.push({
      x:x,y:y,w:290,h:140,
      action:()=>{
        shopIndex = i;
        message = "";
      }
    });
  }

  drawButton(
    30,470,140,42,
    "VOLVER",goMenu
  );

  drawButton(
    650,470,280,42,
    profile.owned.includes(shopIndex)
      ? "EQUIPAR"
      : "COMPRAR · "+characters[shopIndex].price,
    ()=>buyCharacter(shopIndex)
  );

  text(
    message || "Flechas para elegir · ENTER",
    405,490,14,"#ffe889"
  );
}

// VICTORIA Y DERROTA

function overlay(title,subtitle,label,action) {

  rect(0,0,W,H,"rgba(9,12,25,0.87)");

  text(title,W/2,180,46,"#b69aff");
  text(subtitle,W/2,245,20);

  drawButton(
    330,310,300,54,
    label,action
  );

  drawButton(
    330,380,300,46,
    "MENÚ PRINCIPAL",goMenu
  );
}

function draw() {

  buttons = [];

  if(state==="menu") {
    drawMenu();
    return;
  }

  if(state==="shop") {
    drawShop();
    return;
  }

  if(state==="levels") {
    drawLevels();
    return;
  }

  drawWorld();

  if(state==="win") {

    overlay(
      "¡NIVEL COMPLETADO!",
      "+25 monedas de recompensa",
      level<2?"SIGUIENTE NIVEL":"FINALIZAR",
      nextLevel
    );
  }

  if(state==="finished") {

    overlay(
      "¡FELICIDADES!",
      "Completaste toda la aventura",
      "VOLVER A JUGAR",
      ()=>startGame(0)
    );
  }

  if(state==="gameover") {

    overlay(
      "GAME OVER",
      "Tus monedas están guardadas",
      "REINTENTAR",
      ()=>startGame(level)
    );
  }
}

// CONTROLES DE RATÓN

canvas.addEventListener("click",e=>{

  const r = canvas.getBoundingClientRect();

  let x = (e.clientX-r.left)*W/r.width;
  let y = (e.clientY-r.top)*H/r.height;

  for(let b of buttons) {

    if(x>=b.x && x<=b.x+b.w &&
       y>=b.y && y<=b.y+b.h) {

      b.action();
      break;
    }
  }
});

// CONTROLES DEL TECLADO

window.addEventListener("keydown",e=>{

  const k = e.key.toLowerCase();

  keys[k] = true;

  if([
    "arrowup",
    "arrowdown",
    "arrowleft",
    "arrowright",
    " ",
    "enter"
  ].includes(k)) {
    e.preventDefault();
  }

  if(e.repeat) return;

  if(k==="escape") {
    goMenu();
    return;
  }

  if(state==="menu") {

    if(k==="c") openShop();

    if(k==="n") screen("levels");

    if(k==="enter" || k===" ") {
      startGame(selectedLevel);
    }

    return;
  }

  if(state==="levels") {

    if(["1","2","3"].includes(k)) {
      selectedLevel = Number(k)-1;
    }

    if(k==="arrowleft") {
      selectedLevel = (selectedLevel+2)%3;
    }

    if(k==="arrowright") {
      selectedLevel = (selectedLevel+1)%3;
    }

    if(k==="enter" || k===" ") {
      startGame(selectedLevel);
    }

    return;
  }

  if(state==="shop") {

    if(k==="arrowleft") {
      shopIndex = (shopIndex+5)%6;
    }

    if(k==="arrowright") {
      shopIndex = (shopIndex+1)%6;
    }

    if(k==="arrowup" || k==="arrowdown") {
      shopIndex = (shopIndex+3)%6;
    }

    if(k.startsWith("arrow")) message = "";

    if(k==="enter" || k===" ") {
      buyCharacter(shopIndex);
    }

    return;
  }

  if(state==="playing") {

    if(k===" " || k==="arrowup" || k==="w") {
      jumpPressed = true;
    }

    if(k==="f") {
      powerPressed = true;
    }

    if(k==="r") startGame(level);

    return;
  }

  if(state==="win" &&
     (k==="enter" || k===" ")) {

    nextLevel();
  }

  if(state==="gameover" &&
     (k==="enter" || k==="r")) {

    startGame(level);
  }

  if(state==="finished" &&
     (k==="enter" || k===" ")) {

    goMenu();
  }
});

window.addEventListener("keyup",e=>{
  keys[e.key.toLowerCase()] = false;
});

window.addEventListener("blur",()=>{
  keys = {};
  jumpPressed = false;
  powerPressed = false;
});

// BOTÓN EXTERIOR

document.getElementById("startButton")
.addEventListener("click",()=>{

  if(state==="menu" || state==="levels") {

    startGame(selectedLevel);

  } else if(state==="win") {

    nextLevel();

  } else if(state==="gameover") {

    startGame(level);

  } else {

    goMenu();

  }
});

// BUCLE PRINCIPAL

let lastTime = 0;
let accumulator = 0;

function loop(now) {

  if(!lastTime) lastTime = now;

  accumulator += Math.min(now-lastTime,100);

  lastTime = now;

  while(accumulator>=1000/60) {

    update();

    accumulator -= 1000/60;
  }

  draw();

  requestAnimationFrame(loop);
}

loadLevel(0);
screen("menu");
requestAnimationFrame(loop);

// MEJORAS VISUALES PIXEL QUEST

(() => {

  const R = (x,y,w,h,c) => {
    ctx.fillStyle = c;
    ctx.fillRect(
      Math.round(x),
      Math.round(y),w,h
    );
  };

  // TEXTURAS DE LOS PERSONAJES

  const sprites = [
    [
      "..hhhh..",
      ".hhhhhh.",
      ".hssss..",
      ".hsess..",
      "..ssss..",
      ".bbbbbb.",
      "bb.bbb.b",
      "..bbbb..",
      "..d..d..",
      ".dd..dd."
    ],
    [
      "..hhhh..",
      ".hhhhhh.",
      ".hseesh.",
      ".hhhhhh.",
      "..hhhh..",
      ".bbbbbb.",
      "hb.bbb.h",
      "..bbbb..",
      "..d..d..",
      ".dd..dd."
    ],
    [
      "...e....",
      "..hhh...",
      "hhhhhhh.",
      "heseesh.",
      "hhhhhhh.",
      ".bbbbbb.",
      "hbebbb.h",
      ".bbbbbb.",
      "..d..d..",
      ".dd..dd."
    ],
    [
      "..hhhh..",
      ".hhhhhh.",
      "hhhhhhhh",
      "..sess..",
      "..ssss..",
      ".bbbbbb.",
      "bb.bbb.h",
      "..bbbb..",
      "..d..d..",
      ".dd..dd."
    ],
    [
      "..hhhh..",
      ".hhhhhh.",
      "hhhhhhhh",
      "hhheehhh",
      "hhhhhhhh",
      "hbbbbbbh",
      "bbbbbbbb",
      "bbbbbbbb",
      "bb.bb.bb",
      "b..b..b."
    ],
    [
      "..hhhh..",
      ".hhhhhh.",
      ".heheeh.",
      ".hhhhhh.",
      "..hhhh..",
      ".bbbbbb.",
      "h.bbbbhh",
      "..bbbbhh",
      "..d..dhh",
      ".dd..dd."
    ]
  ];

  let facing = 1;

  // ANIMACIÓN DEL PERSONAJE

  function hero(i,x,y,scale=1,animated=false) {

    const c = characters[i];
    const p = 4*scale;

    const pal = {
      h:c.head || c.colors[0],
      b:c.body || c.colors[1],
      d:c.legs || c.colors[2],
      s:"#edb58b",
      e:i===2?"#6cf6f4":"#202435"
    };

    const moving = animated &&
      Math.abs(player.vx)>0.1;

    const air = animated && !player.grounded;

    const step = moving
      ? Math.floor(frame/6)%2
      : 0;

    if(animated && moving) {
      facing = Math.sign(player.vx);
    }

    let bounce = animated && i===4
      ? Math.round(Math.sin(frame/8)*2)
      : moving && !air ? step : 0;

    ctx.save();

    ctx.translate(
      Math.round(x),
      Math.round(y-bounce)
    );

    if(animated && facing<0) {
      ctx.translate(8*p,0);
      ctx.scale(-1,1);
    }

    sprites[i].forEach((row,ry)=>{

      [...row].forEach((v,rx)=>{

        if(!pal[v]) return;

        let dy = 0;

        if(animated && ry>=8 && i!==4) {

          if(air) {
            dy = -p;
          } else if(moving) {
            dy = (rx<4?step:1-step)*-p;
          }
        }

        R(rx*p,ry*p+dy,p,p,pal[v]);

      });
    });

    ctx.restore();
  }

  if(typeof drawCharacter==="function") {
    drawCharacter = hero;
  }

  // NUEVOS FONDOS

  function background() {

    const sky = [
      "#83d5ed",
      "#191a35",
      "#4d2938"
    ][level];

    R(0,0,W,H,sky);

    for(let y=0;y<H;y+=24) {

      R(0,y,W,12,
        level===0
          ? "rgba(255,255,255,.035)"
          : "rgba(0,0,0,.045)"
      );
    }

    // Sol

    if(level===0) {
      R(796,56,48,48,"#fff0a6");
      R(788,64,64,32,"#fff0a6");
    }

    // Montañas pixeladas

    for(let i=-1;i<8;i++) {

      const x = i*210-(camera*.22)%210;

      const color = [
        "#6ba9aa",
        "#36324f",
        "#77404a"
      ][level];

      for(let j=0;j<8;j++) {

        R(
          x+j*11,
          380-j*20,
          190-j*22,
          100+j*20,
          color
        );
      }
    }

    // Elementos de cada escenario

    for(let i=-1;i<12;i++) {

      const x = i*145-(camera*.48)%145;

      if(level===0) {

        // Árboles

        R(x+58,250,14,230,"#496b66");
        R(x+22,205,87,44,"#397f79");
        R(x+34,178,62,75,"#438e80");
        R(x+47,160,36,25,"#56a18b");
        R(x+26,208,30,9,"#70b696");

      } else if(level===1) {

        // Cristales y rocas

        R(
          x+8,0,27,
          110+(i%3+3)%3*40,
          "#2d3052"
        );

        R(x+16,115,12,32,"#363859");
        R(x+52,407,24,68,"#7551a5");
        R(x+60,393,8,75,"#bc93e3");
        R(x+82,435,12,40,"#805cc0");

      } else {

        // Montañas volcánicas

        R(x+45,245,70,230,"#642e36");
        R(x+55,240,50,26,"#9a4d44");
        R(x+74,245,16,175,"#ac513a");
      }
    }

    // Nubes y partículas

    for(let i=0;i<18;i++) {

      let x = (
        (i*143-camera*.35)%1100+1100
      )%1100;

      let y = 42+(i*53)%145;

      if(level===0) {

        if(i%3===0) {
          R(x,y,68,12,"#edfaff");
          R(x+12,y-8,42,8,"#edfaff");
        }

      } else {

        y += (frame*.3+i*15)%150;

        R(
          x,y,3,3,
          level===1?"#aaa0e5":"#f8a04b"
        );
      }
    }

    // Lava animada

    if(level===2) {

      R(0,514,W,26,"#9b342c");

      for(let x=0;x<W;x+=24) {

        const y = 519+Math.round(
          Math.sin((x+frame*3)/22)*3
        );

        R(x,y,18,6,"#ffad46");
      }
    }
  }

  // TEXTURAS DE PLATAFORMAS

  function tile(p) {

    let x = Math.round(p.x-camera);
    const d = levels[level];

    ctx.save();
    ctx.beginPath();
    ctx.rect(x,p.y,p.w,p.h);
    ctx.clip();

    R(x,p.y,p.w,p.h,d.dirt);

    for(let row=0;row<p.h;row+=16) {

      for(let col=-16;col<p.w;col+=32) {

        const tx = x+col+(row%32?16:0);

        R(
          tx,p.y+row,31,1,
          "rgba(0,0,0,.18)"
        );

        R(
          tx,p.y+row+1,1,15,
          "rgba(0,0,0,.18)"
        );

        R(
          tx+3,p.y+row+5,8,3,
          "rgba(255,255,255,.12)"
        );
      }
    }

    R(x,p.y,p.w,9,d.ground);

    R(
      x,p.y,p.w,3,
      [
        "#a7e47b",
        "#b19ce9",
        "#ffaa52"
      ][level]
    );

    for(let j=0;j<p.w;j+=12) {
      R(x+j,p.y+9,5,5,d.ground);
    }

    ctx.restore();
  }

  function label(s,x,y,color="#fff") {

    ctx.font = "bold 15px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;

    ctx.fillText(s,x,y);
  }

  // NUEVO MOTOR GRÁFICO

  drawWorld = function() {

    background();

    for(const p of platforms) {
      tile(p);
    }

    // Monedas animadas

    for(const c of treasures) {

      if(c.got) continue;

      const x = c.x-camera;

      const y = c.y+Math.round(
        Math.sin(frame/9+c.x)*3
      );

      const w = 6+Math.round(
        Math.abs(
          Math.sin(frame/13+c.x)
        )*12
      );

      const left = x+(20-w)/2;

      R(left,y+3,w,14,"#c87922");
      R(left+2,y,w-4,20,"#ffcb3d");
      R(left+2,y+4,3,8,"#fff4ac");
      R(left+2,y+16,w-4,3,"#e99a24");
    }

    // Enemigos animados

    for(const e of enemies) {

      if(!e.alive) continue;

      const x = e.x-camera;
      const y = e.y;

      const h = Math.floor(frame/7)%2===0
        ? 24
        : 26;

      R(
        x+3,y+32-h,26,h,
        levels[level].enemy
      );

      R(
        x,y+15,32,12,
        levels[level].enemy
      );

      R(
        x+7,y+10,17,3,
        "rgba(255,255,255,.25)"
      );

      R(x+5,y+14,8,8,"#fff");
      R(x+19,y+14,8,8,"#fff");

      const look = e.vx>0?4:1;

      R(x+5+look,y+17,3,4,"#25223b");
      R(x+19+look,y+17,3,4,"#25223b");

      R(x+5,y+30,8,2,"#33324b");
      R(x+20,y+30,8,2,"#33324b");
    }

    // Bandera animada

    const gx = goal.x-camera;

    R(gx,goal.y,5,100,"#d3dce8");
    R(gx-3,goal.y,11,5,"#ffe292");

    for(let i=0;i<40;i+=4) {

      const wave = Math.round(
        Math.sin(frame/10+i/9)*3
      );

      R(
        gx+5+i,
        goal.y+6+wave,
        4,22,"#397f8a"
      );

      R(
        gx+5+i,
        goal.y+7+wave,
        4,4,"#ffe292"
      );
    }

    // Jugador

    const x = player.x-camera;
    const y = player.y;

    if(player.invulnerable===0 ||
       frame%10>=5) {

      if(player.ghost>0) {

        R(
          x-5,y-4,42,48,
          "rgba(195,165,255,.35)"
        );

        ctx.globalAlpha = .65;
      }

      hero(
        profile.selected,
        x,y,1,true
      );

      ctx.globalAlpha = 1;

      if(player.shield) {

        ctx.strokeStyle = "#ffe292";
        ctx.lineWidth = 2;

        ctx.strokeRect(
          x-4,y-4,40,48
        );
      }
    }

    // Interfaz del juego

    R(0,0,W,44,"rgba(12,17,30,.87)");

    label(
      "NIVEL "+(level+1)+" · "+
      levels[level].name,
      210,22
    );

    label(
      characters[profile.selected].name,
      W/2+80,22,"#d7c9ff"
    );

    label(
      "MONEDERO: "+profile.wallet,
      W-110,22,"#ffe18a"
    );

    // Indicador del fantasma

    if(profile.selected===4) {

      R(12,52,190,30,"#26334f");

      label(
        player.ghost>0
          ? "INMUNE: "+
            Math.ceil(player.ghost/60)+" s"
          : player.cooldown>0
          ? "RECARGA: "+
            Math.ceil(player.cooldown/60)+" s"
          : "F: PODER LISTO",
        107,67,"#e0d2ff"
      );
    }

    // Indicador del caballero

    if(profile.selected===5) {

      R(12,52,185,30,"#26334f");

      label(
        player.shield
          ? "ESCUDO ACTIVO"
          : "ESCUDO AGOTADO",
        104,67,"#ffe18a"
      );
    }
  };

})();

// SISTEMA DE AUDIO PIXEL QUEST

(() => {

  let audio, master, musicBus, fxBus, timer;
  let enabled = true;

  try {
    enabled = localStorage.getItem("pqSound") !== "off";
  } catch(e) {}

  let track = "";
  let step = 0;
  let next = 0;

  // MÚSICA ORIGINAL DE CADA ESCENARIO

  const tracks = {

    menu: {
      bpm:116,
      notes:[
        60,67,64,69,62,65,67,72,
        60,64,67,71,69,65,62,55
      ],
      bass:[48,45,50,43]
    },

    forest: {
      bpm:138,
      notes:[
        72,76,79,76,74,77,81,77,
        76,79,83,79,74,77,79,67
      ],
      bass:[48,50,52,55]
    },

    cave: {
      bpm:96,
      notes:[
        57,64,60,67,55,62,59,65,
        53,60,57,64,55,59,62,52
      ],
      bass:[45,43,41,40]
    },

    volcano: {
      bpm:150,
      notes:[
        60,60,63,67,58,58,65,63,
        56,60,63,68,55,62,65,67
      ],
      bass:[36,34,32,31]
    }
  };

  // BOTÓN DE SONIDO

  const soundButton = document.createElement("button");

  soundButton.style.marginLeft = "10px";
  soundButton.style.marginTop = "8px";

  document.getElementById("startButton")
    .after(soundButton);

  function label() {

    soundButton.textContent = enabled
      ? "SONIDO: ON (M)"
      : "SONIDO: OFF (M)";

    soundButton.setAttribute(
      "aria-pressed",
      String(enabled)
    );
  }

  label();

  // GENERADOR DE SONIDOS

  function tone(
    note,time,duration,volume,type,bus
  ) {

    if(!audio || !enabled || !bus) return;

    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;

    osc.frequency.value =
      440*Math.pow(2,(note-69)/12);

    gain.gain.setValueAtTime(
      0.0001,time
    );

    gain.gain.exponentialRampToValueAtTime(
      volume,time+0.008
    );

    gain.gain.exponentialRampToValueAtTime(
      0.0001,time+duration
    );

    osc.connect(gain);
    gain.connect(bus);

    osc.start(time);
    osc.stop(time+duration+0.015);
  }

  // EFECTOS DE SONIDO

  function effect(name) {

    if(
      !audio ||
      audio.state!=="running" ||
      !enabled
    ) return;

    const t = audio.currentTime;

    const patterns = {

      jump:[60,72],

      coin:[76,84,88],

      hit:[52,43],

      enemy:[55,67],

      buy:[60,64,67,76],

      shield:[65,71,77],

      power:[57,69,81],

      win:[60,64,67,72,79],

      lose:[60,57,53,48]

    };

    (patterns[name]||[]).forEach((n,i)=>{

      tone(
        n,
        t+i*0.07,
        0.11,
        0.17,
        "triangle",
        fxBus
      );
    });
  }

  // SELECCIONAR MÚSICA

  function currentTrack() {

    if(state==="playing") {

      return [
        "forest",
        "cave",
        "volcano"
      ][level];

    }

    if(
      state==="menu" ||
      state==="levels" ||
      state==="shop"
    ) {

      return "menu";

    }

    return "";
  }

  // REPRODUCTOR MUSICAL

  function music() {

    if(
      !audio ||
      audio.state!=="running" ||
      !enabled
    ) return;

    Object.assign(tracks,window.pqExtraTracks||{});

const desired =
  state==="playing" && window.pqBossTrack
    ? window.pqBossTrack
    : state==="playing" && level>=3
    ? "stage"+level
    : currentTrack();
    if(desired!==track) {

      track = desired;
      step = 0;
      next = audio.currentTime+0.03;

    }

    if(!desired) return;

    if(next<audio.currentTime) {

      next = audio.currentTime+0.03;

    }

    const song = tracks[track];

    const duration = 60/song.bpm/2;

    while(next<audio.currentTime+0.12) {

      const n = step%song.notes.length;

      tone(
        song.notes[n],
        next,
        duration*0.8,
        0.055,
        "square",
        musicBus
      );

      if(n%4===0) {

        tone(
          song.bass[Math.floor(n/4)],
          next,
          duration*2,
          0.10,
          "triangle",
          musicBus
        );

      }

      step++;
      next += duration;
    }
  }

  // ACTIVAR SISTEMA DE AUDIO

  async function unlock() {

    if(!enabled) return;

    try {

      if(!audio) {

        const C =
          window.AudioContext ||
          window.webkitAudioContext;

        if(!C) return;

        audio = new C();

        master = audio.createGain();
        master.gain.value = 0.45;

        musicBus = audio.createGain();
        musicBus.gain.value = 0.65;

        fxBus = audio.createGain();
        fxBus.gain.value = 0.85;

        musicBus.connect(master);
        fxBus.connect(master);
        master.connect(audio.destination);
        window.pqAudio = {musicBus, fxBus};
window.dispatchEvent(new Event("pq-audio-ready"));

        timer = setInterval(music,40);
      }

      if(audio.state==="suspended") {
        await audio.resume();
      }

    } catch(e) {

      console.log("Audio no disponible");

    }
  }

  // ENCENDER Y APAGAR SONIDO

  function toggle() {

    enabled = !enabled;

    label();

    try {

      localStorage.setItem(
        "pqSound",
        enabled?"on":"off"
      );

    } catch(e) {}

    if(enabled) {

      if(master) {
        master.gain.value = 0.45;
      }

      track = "";

      unlock();

    } else if(master) {

      master.gain.value = 0;

    }
  }

  soundButton.addEventListener("click",()=>{

    toggle();
    soundButton.blur();

  });

  document.addEventListener(
    "pointerdown",
    unlock,
    {capture:true}
  );

  document.addEventListener("keydown",e=>{

    if(
      e.key.toLowerCase()==="m" &&
      !e.repeat
    ) {

      e.preventDefault();
      toggle();

    } else {

      unlock();

    }

  },{capture:true});

  // DETECTAR ACCIONES DEL JUGADOR

  const oldUpdate = update;

  update = function() {

    const before = state;

    const oldCoins = coins;
    const oldLives = lives;
    const oldScore = score;

    const oldVy = player?.vy;
    const oldGhost = player?.ghost;
    const oldShield = player?.shield;

    oldUpdate();

    if(before!=="playing") return;

    // Recoger moneda

    if(coins>oldCoins) {
      effect("coin");
    }

    // Perder una vida

    if(lives<oldLives) {
      effect("hit");
    }

    // Saltar

    if(player?.vy < -10 && oldVy>=-10) {
      effect("jump");
    }

    // Escudo

    if(
      player?.shield===false &&
      oldShield===true
    ) {

      effect("shield");

    }

    // Poder del fantasma

    if(player?.ghost>0 && oldGhost===0) {
      effect("power");
    }

    // Derrotar enemigo

    if(
      score>oldScore &&
      coins===oldCoins &&
      state==="playing"
    ) {

      effect("enemy");

    }

    // Victoria

    if(state==="win") {

      effect("win");

    }

    // Derrota

    if(state==="gameover") {

      effect("lose");

    }
  };

  // SONIDO DE COMPRA

  const buyName =
    typeof buyCharacter==="function"
      ? buyCharacter
      : null;

  if(buyName) {

    buyCharacter = function(i) {

      const count = profile.owned.length;

      buyName(i);

      if(profile.owned.length>count) {

        effect("buy");

      }
    };

  } else if(typeof selectOrBuy==="function") {

    const buy = selectOrBuy;

    selectOrBuy = function(i) {

      const count = profile.owned.length;

      buy(i);

      if(profile.owned.length>count) {

        effect("buy");

      }
    };
  }

})();

// CONFIGURACIONES PIXEL QUEST

(() => {

  const container =
    canvas.closest(".game-container") ||
    canvas.parentElement;

  const controls =
    document.getElementById("startButton")
      .parentElement;

  let settings = {
    music:100,
    effects:100
  };

  // CARGAR CONFIGURACIÓN GUARDADA

  try {

    const s = JSON.parse(
      localStorage.getItem("pqSettings")
    );

    if(s) {

      for(const k of ["music","effects"]) {

        if(
          typeof s[k]==="number" &&
          Number.isFinite(s[k])
        ) {

          settings[k] = Math.max(
            0,Math.min(100,s[k])
          );
        }
      }
    }

  } catch(e) {}

  // CONTROL DE VOLUMEN

  function apply() {

    const a = window.pqAudio;

    if(a) {

      a.musicBus.gain.value =
        0.65*settings.music/100;

      a.fxBus.gain.value =
        0.85*settings.effects/100;
    }
  }

  function save() {

    try {

      localStorage.setItem(
        "pqSettings",
        JSON.stringify(settings)
      );

    } catch(e) {}

    apply();
  }

  window.addEventListener(
    "pq-audio-ready",apply
  );

  apply();

  // DISEÑO DE CONFIGURACIONES

  const css = document.createElement("style");

  css.textContent = `

    .pq-settings-button {
      margin:8px 0 0 10px;
    }

    #pq-config {
      background:#19223b;
      color:white;
      border:2px solid #9477ef;
      border-radius:14px;
      width:min(440px,90vw);
      padding:26px;
      box-sizing:border-box;
      font-family:Arial,sans-serif;
      text-align:left;
      max-height:90vh;
      overflow:auto;
    }

    #pq-config::backdrop {
      background:rgba(7,10,23,.8);
    }

    #pq-config h2 {
      color:#c6b4ff;
      margin:0 0 22px;
    }

    #pq-config label {
      display:flex;
      justify-content:space-between;
      margin-top:20px;
    }

    #pq-config input[type=range] {
      width:100%;
      accent-color:#a58af6;
      margin:12px 0;
    }

    #pq-config button {
      margin:10px 0 0;
      width:100%;
      padding:12px;
    }

    .pq-fullscreen:fullscreen {
      width:100%;
      height:100%;
      max-width:none;
      padding:8px;
      box-sizing:border-box;
      border:0;
      border-radius:0;
      background:#101525;
      display:flex;
      flex-direction:column;
      align-items:center;
      justify-content:center;
      overflow:auto;
    }

    .pq-fullscreen:fullscreen canvas {
      width:min(
        100%,
        calc((100vh - 150px)*16/9)
      );
      height:auto;
      max-height:calc(100vh - 150px);
      object-fit:contain;
    }

    .pq-fullscreen:fullscreen .hud {
      width:100%;
      padding:8px;
    }

    .pq-fullscreen:fullscreen .controls {
      padding:4px;
    }

    .pq-fullscreen:fullscreen .controls p {
      margin:4px;
    }

  `;

  document.head.append(css);

  container.classList.add("pq-fullscreen");

  // CREAR BOTONES

  function button(label,fn) {

    const b = document.createElement("button");

    b.type = "button";
    b.textContent = label;
    b.className = "pq-settings-button";

    b.addEventListener("click",()=>{

      fn();
      b.blur();

    });

    return b;
  }

  const full = button(
    "PANTALLA COMPLETA",
    toggleFull
  );

  const settingsButton = button(
    "CONFIGURACIÓN",
    open
  );

  controls.append(settingsButton,full);

  // MENÚ DE CONFIGURACIÓN

  const dialog =
    document.createElement("dialog");

  dialog.id = "pq-config";

  dialog.setAttribute(
    "aria-labelledby",
    "pq-config-title"
  );

  dialog.innerHTML = `

    <h2 id="pq-config-title">
      CONFIGURACIÓN
    </h2>

    <label for="pq-music">
      Música
      <strong id="pq-music-value"></strong>
    </label>

    <input
      id="pq-music"
      type="range"
      min="0"
      max="100"
      step="5"
    >

    <label for="pq-effects">
      Efectos de sonido
      <strong id="pq-effects-value"></strong>
    </label>

    <input
      id="pq-effects"
      type="range"
      min="0"
      max="100"
      step="5"
    >

    <button id="pq-full" type="button">
      PANTALLA COMPLETA
    </button>

    <button id="pq-close" type="button">
      VOLVER AL JUEGO
    </button>

    <p
      id="pq-status"
      role="status"
      style="color:#d2c8ea;font-size:13px"
    ></p>

  `;

  container.append(dialog);

  const innerFull =
    dialog.querySelector("#pq-full");

  const status =
    dialog.querySelector("#pq-status");

  // BARRAS DE VOLUMEN

  for(const k of ["music","effects"]) {

    const range =
      dialog.querySelector("#pq-"+k);

    const value =
      dialog.querySelector("#pq-"+k+"-value");

    range.value = settings[k];

    value.textContent = settings[k]+"%";

    range.addEventListener("input",()=>{

      settings[k] = Number(range.value);

      value.textContent = settings[k]+"%";

      save();

    });
  }

  // ABRIR Y CERRAR CONFIGURACIONES

  function clearKeys() {

    if(keys instanceof Set) {

      keys.clear();

    } else {

      for(const k of Object.keys(keys)) {

        keys[k] = false;

      }
    }
  }

  function open() {

    clearKeys();

    if(!dialog.open) {

      dialog.showModal();

    }
  }

  function close() {

    clearKeys();

    if(dialog.open) {

      dialog.close();

    }

    settingsButton.blur();
  }

  dialog.querySelector("#pq-close")
    .addEventListener("click",close);

  dialog.addEventListener("cancel",clearKeys);
  dialog.addEventListener("close",clearKeys);

  innerFull.addEventListener(
    "click",toggleFull
  );

  // PANTALLA COMPLETA

  async function toggleFull() {

    if(dialog.open) close();

    try {

      if(document.fullscreenElement) {

        await document.exitFullscreen();

      } else if(container.requestFullscreen) {

        await container.requestFullscreen();

      } else {

        throw new Error("No disponible");

      }

      status.textContent = "";

    } catch(e) {

      status.textContent =
        "No se pudo activar. Prueba F11 en Chrome.";

      if(!dialog.open) open();

    }
  }

  document.addEventListener(
    "fullscreenchange",()=>{

      const label =
        document.fullscreenElement
          ? "SALIR DE PANTALLA COMPLETA"
          : "PANTALLA COMPLETA";

      full.textContent = label;

      innerFull.textContent = label;

    }
  );

  // PAUSAR EL JUEGO

  const previousUpdate = update;

  update = function() {

    if(!dialog.open) {

      previousUpdate();

    }
  };

  // ATAJOS DE TECLADO

  window.addEventListener("keydown",e=>{

    if(e.key==="F2") {

      e.preventDefault();

      e.stopImmediatePropagation();

      toggleFull();

      return;
    }

    if(
      e.key.toLowerCase()==="o" &&
      e.target.tagName!=="INPUT"
    ) {

      e.preventDefault();

      e.stopImmediatePropagation();

      if(dialog.open) {

        close();

      } else {

        open();

      }

      return;
    }

    if(dialog.open) {

      if(e.key==="Escape") {

        e.preventDefault();

        close();

      }

      e.stopImmediatePropagation();

    }

  },true);

})();

// EXPANSIÓN PIXEL QUEST: 10 NIVELES

(() => {

  const stages = [

    // NIVEL 4: NIEVE

    {
      name:"CUMBRE NEVADA",
      sky:"#98c9df",
      mountain:"#789bb6",
      ground:"#eef8ff",
      dirt:"#526d8d",
      enemy:"#4288b0",
      type:"snow",
      accent:"#e0f6ff",

      groundParts:[
        [0,430],[510,880],
        [960,1320],[1400,1770],
        [1850,2200]
      ],

      ledges:[
        [150,370,150],[360,285,120],
        [570,350,140],[810,290,130],
        [1000,375,150],[1240,320,130],
        [1480,350,140],[1730,290,130],
        [1940,355,150]
      ]
    },

    // NIVEL 5: DESIERTO

    {
      name:"DUNAS DORADAS",
      sky:"#f4b967",
      mountain:"#c18e61",
      ground:"#ffe08b",
      dirt:"#aa683d",
      enemy:"#b76b54",
      type:"desert",
      accent:"#ffd395",

      groundParts:[
        [0,380],[465,790],
        [870,1210],[1300,1660],
        [1750,2200]
      ],

      ledges:[
        [100,365,120],[300,290,135],
        [500,360,140],[715,300,130],
        [920,330,130],[1170,385,150],
        [1350,290,150],[1560,350,125],
        [1810,310,150],[2020,360,100]
      ]
    },

    // NIVEL 6: SELVA

    {
      name:"SELVA PERDIDA",
      sky:"#75b9a2",
      mountain:"#39796e",
      ground:"#73c75e",
      dirt:"#356951",
      enemy:"#92569d",
      type:"jungle",
      accent:"#a3e280",

      groundParts:[
        [0,475],[560,895],
        [985,1250],[1340,1715],
        [1810,2200]
      ],

      ledges:[
        [130,355,145],[330,280,130],
        [520,375,125],[725,300,150],
        [935,360,145],[1130,285,150],
        [1390,355,125],[1570,275,135],
        [1770,370,130],[1950,295,145]
      ]
    },

    // NIVEL 7: RUINAS

    {
      name:"RUINAS ANTIGUAS",
      sky:"#b8a79e",
      mountain:"#766e79",
      ground:"#d0c6b3",
      dirt:"#615c67",
      enemy:"#b47759",
      type:"ruins",
      accent:"#ffe5ae",

      groundParts:[
        [0,360],[450,750],
        [845,1150],[1240,1550],
        [1645,1900],[1990,2200]
      ],

      ledges:[
        [110,370,140],[295,285,140],
        [490,350,135],[690,280,125],
        [880,360,140],[1080,300,135],
        [1300,375,120],[1520,300,140],
        [1720,365,140],[1920,280,145]
      ]
    },

    // NIVEL 8: COSTA

    {
      name:"COSTA TURQUESA",
      sky:"#6bcfd6",
      mountain:"#328f9b",
      ground:"#f1d390",
      dirt:"#547b86",
      enemy:"#ce6581",
      type:"coast",
      accent:"#b6f9ee",

      groundParts:[
        [0,400],[490,800],
        [885,1240],[1335,1630],
        [1725,1980],[2070,2200]
      ],

      ledges:[
        [120,340,135],[320,265,120],
        [520,360,120],[735,295,140],
        [950,350,150],[1180,275,140],
        [1400,365,130],[1585,290,135],
        [1790,355,150],[1980,390,130]
      ]
    },

    // NIVEL 9: CIUDAD

    {
      name:"CIUDAD NEÓN",
      sky:"#201c40",
      mountain:"#352f5c",
      ground:"#7cf4e4",
      dirt:"#3b4565",
      enemy:"#d963bd",
      type:"city",
      accent:"#ed8bfa",

      groundParts:[
        [0,345],[435,740],
        [835,1120],[1215,1510],
        [1605,1870],[1965,2200]
      ],

      ledges:[
        [110,370,125],[295,290,130],
        [460,350,140],[680,275,140],
        [870,360,140],[1070,290,130],
        [1265,370,135],[1465,300,140],
        [1670,355,130],[1880,290,130],
        [2040,380,110]
      ]
    },

    // NIVEL 10: FORTALEZA

    {
      name:"FORTALEZA CELESTE",
      sky:"#b2a0df",
      mountain:"#7d79ad",
      ground:"#ffe6ae",
      dirt:"#6c6591",
      enemy:"#d0914f",
      type:"sky",
      accent:"#fff2d0",

      groundParts:[
        [0,325],[425,700],
        [795,1065],[1165,1440],
        [1540,1815],[1915,2200]
      ],

      ledges:[
        [100,365,120],[275,280,125],
        [445,355,125],[650,275,130],
        [830,365,120],[1010,290,130],
        [1200,355,125],[1400,280,135],
        [1585,360,130],[1770,290,130],
        [1960,355,140]
      ]
    }
  ];

  // GENERAR MAPAS Y ENEMIGOS

  for(const s of stages) {

    s.platforms = s.groundParts.map(
      ([a,b])=>[a,475,b-a,65]
    ).concat(

      s.ledges.map(
        ([x,y,w])=>[x,y,w,22]
      )

    );

    s.enemies = s.groundParts.slice(1).map(
      ([a,b])=>{

        const min = a+18;
        const max = b-42;

        return [
          Math.round((min+max)/2),
          443,min,max
        ];

      }
    ).filter(e=>e[3]>e[2]+15);

    levels.push(s);
  }

  // NUEVAS MÚSICAS ORIGINALES

  window.pqExtraTracks = {

    stage3:{
      bpm:112,
      notes:[
        72,79,76,81,74,77,81,84,
        72,76,79,76,69,72,76,79
      ],
      bass:[48,50,48,45]
    },

    stage4:{
      bpm:126,
      notes:[
        62,65,69,70,65,63,62,57,
        62,69,70,74,72,69,65,57
      ],
      bass:[45,46,43,45]
    },

    stage5:{
      bpm:142,
      notes:[
        65,69,72,69,67,70,74,70,
        69,72,76,72,67,70,72,60
      ],
      bass:[41,43,45,43]
    },

    stage6:{
      bpm:105,
      notes:[
        57,60,64,67,55,59,62,65,
        60,64,67,71,57,64,67,55
      ],
      bass:[45,43,48,45]
    },

    stage7:{
      bpm:118,
      notes:[
        72,76,79,84,71,74,77,81,
        69,72,76,79,67,71,74,79
      ],
      bass:[48,43,45,43]
    },

    stage8:{
      bpm:156,
      notes:[
        60,72,67,72,58,70,65,70,
        56,68,63,68,55,67,62,67
      ],
      bass:[36,34,32,31]
    },

    stage9:{
      bpm:148,
      notes:[
        72,76,79,84,74,77,81,86,
        76,79,83,88,74,77,79,84
      ],
      bass:[48,50,52,55]
    }

  };

  // HERRAMIENTAS GRÁFICAS

  const R = (x,y,w,h,c)=>{

    ctx.fillStyle = c;

    ctx.fillRect(
      Math.round(x),
      Math.round(y),w,h
    );

  };

  const T = (
    s,x,y,size=16,color="#fff"
  )=>{

    ctx.fillStyle = color;
    ctx.font = "bold "+size+"px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(s,x,y);

  };

  const setMode = s=>
    typeof screen==="function"
      ? screen(s)
      : setState(s);

  const clickable = (x,y,w,h,fn)=>{

    if(typeof buttons!=="undefined") {

      buttons.push({
        x,y,w,h,action:fn
      });

    } else {

      hitAreas.push({x,y,w,h,fn});

    }
  };

  const drawChoice = (x,y,w,h,name,fn)=>{

    if(typeof drawButton==="function") {

      drawButton(x,y,w,h,name,fn);

    } else {

      action(x,y,w,h,name,fn);

    }
  };

  // EQUILIBRAR VELOCIDAD DE ENEMIGOS

  const oldLoad = loadLevel;

  loadLevel = function(i) {

    oldLoad(i);

    if(i>=3) {

      for(const e of enemies) {

        e.vx = Math.min(3.4,e.vx);

      }
    }
  };

  // PROGRESIÓN HASTA EL NIVEL 10

  nextLevel = function() {

    if(level<levels.length-1) {

      loadLevel(level+1);
      setMode("playing");

    } else {

      setMode("finished");

    }
  };

  // NUEVO SELECTOR DE 10 NIVELES

  drawLevels = function() {

    R(0,0,W,H,"#11172a");

    T(
      "SELECCIONA UN NIVEL",
      W/2,60,36,"#b69aff"
    );

    T(
      "10 MUNDOS · MONEDERO: "+profile.wallet,
      W/2,101,16,"#ffe889"
    );

    for(let i=0;i<levels.length;i++) {

      const s = levels[i];

      const x = 25+(i%5)*184;
      const y = 136+Math.floor(i/5)*156;

      R(x,y,172,93,s.sky);

      for(let j=0;j<5;j++) {

        R(
          x+20+j*12,
          y+77-j*12,
          120-j*24,
          12,
          s.mountain
        );
      }

      R(x,y+78,172,15,s.ground);
      R(x,y+93,172,52,"#26334f");

      T("NIVEL "+(i+1),x+86,y+24,19);
      T(s.name,x+86,y+116,12);

      ctx.strokeStyle = i===selectedLevel
        ? "#ffe889"
        : "#485775";

      ctx.lineWidth = i===selectedLevel?3:1;

      ctx.strokeRect(x,y,172,145);

      clickable(
        x,y,172,145,
        ()=>startGame(i)
      );
    }

    drawChoice(
      30,471,150,42,
      "VOLVER",goMenu
    );

    T(
      "Flechas para elegir · ENTER · 0 = 10",
      W/2+45,491,15,"#d1d9f0"
    );
  };

  // CONTROLES DEL NUEVO SELECTOR

  window.addEventListener("keydown",e=>{

if(state!=="levels" || window.pqWorldSelector) return;
    

    const k = e.key.toLowerCase();

    if(![
      "arrowleft","arrowright",
      "arrowup","arrowdown",
      "enter"," ",
      "0","1","2","3","4",
      "5","6","7","8","9"
    ].includes(k)) return;

    e.preventDefault();
    e.stopImmediatePropagation();

    if(e.repeat) return;

    if(k==="arrowleft") {

      selectedLevel = (selectedLevel+9)%10;

    } else if(k==="arrowright") {

      selectedLevel = (selectedLevel+1)%10;

    } else if(
      k==="arrowup" || k==="arrowdown"
    ) {

      selectedLevel = (selectedLevel+5)%10;

    } else if(k==="enter" || k===" ") {

      startGame(selectedLevel);

    } else {

      selectedLevel = k==="0"
        ? 9
        : Number(k)-1;

    }

  },true);

  // MOTOR GRÁFICO DE LOS NUEVOS MUNDOS

  const originalWorld = drawWorld;

  drawWorld = function() {

    if(level<3) {

      originalWorld();
      return;
    }

    const d = levels[level];

    R(0,0,W,H,d.sky);

    // Montañas y profundidad

    for(let i=-1;i<7;i++) {

      const x = i*205-(camera*.25)%205;

      for(let j=0;j<8;j++) {

        R(
          x+j*11,
          385-j*24,
          185-j*22,
          95+j*24,
          d.mountain
        );
      }
    }

    // Decoraciones especiales

    for(let i=-1;i<12;i++) {

      const x = i*150-(camera*.5)%150;

      switch(d.type) {

        case "snow":

          R(x+64,330,12,145,"#536b80");

          for(let j=0;j<4;j++) {

            R(
              x+28+j*9,
              307-j*24,
              80-j*18,
              26,"#416b79"
            );

            R(
              x+28+j*9,
              307-j*24,
              80-j*18,
              5,"#e3f4f9"
            );
          }

          break;

        case "desert":

          R(x+65,330,15,145,"#527c58");
          R(x+45,360,25,12,"#527c58");
          R(x+45,340,10,32,"#527c58");
          R(x+76,350,20,12,"#527c58");

          break;

        case "jungle":

          R(x+65,215,20,260,"#395c4f");
          R(x+12,190,120,44,"#2c7460");
          R(x+33,150,80,65,"#438f6c");
          R(x+103,219,5,110,"#527a50");

          break;

        case "ruins":

          R(x+42,285,48,190,"#7d7479");
          R(x+35,276,62,12,"#a59b91");
          R(x+32,451,68,15,"#a59b91");

          for(let j=0;j<6;j++) {

            R(
              x+43,290+j*26,46,2,
              "#605c65"
            );

            R(
              x+50,296+j*26,5,18,
              "#999092"
            );
          }

          break;

        case "coast":

          R(x+70,285,10,190,"#826e58");
          R(x+25,270,100,15,"#367e70");
          R(x+45,252,55,18,"#409b76");
          R(x+20,284,45,12,"#449d83");

          break;

        case "city": {

          const h = 170+(i%3+3)%3*55;

          R(x+20,475-h,104,h,"#272843");

          for(let yy=490-h;yy<455;yy+=29) {

            for(let xx=30;xx<110;xx+=23) {

              R(
                x+xx,yy,8,12,
                (i+xx)%2
                  ? "#a575df"
                  : "#49bbb9"
              );
            }
          }

          break;
        }

        case "sky":

          R(x+45,310,90,12,"#eae0fa");
          R(x+60,295,45,18,"#f5eafa");
          R(x+64,350,56,125,"#837caa");
          R(x+59,345,66,8,"#cdbae5");

          for(let j=0;j<3;j++) {

            R(
              x+59+j*22,331,13,14,
              "#cdbae5"
            );

          }

          break;
      }
    }

    // Partículas animadas

    for(let i=0;i<22;i++) {

      const x = (
        (i*123-camera*.18)%W+W
      )%W;

      const y = (
        i*47+frame*(d.type==="snow"?.8:.18)
      )%300;

      R(
        x,y,
        d.type==="snow"?4:3,
        3,d.accent
      );
    }

    // Agua animada

    if(d.type==="coast") {

      R(0,505,W,35,"#258baf");

      for(let i=0;i<W;i+=28) {

        R(
          i,
          513+Math.sin(frame/11+i)*3,
          18,3,"#94edf2"
        );

      }
    }

    // Texturas de plataformas

    for(const p of platforms) {

      const x = p.x-camera;

      ctx.save();
      ctx.beginPath();
      ctx.rect(x,p.y,p.w,p.h);
      ctx.clip();

      R(x,p.y,p.w,p.h,d.dirt);

      for(let j=0;j<p.w;j+=24) {

        R(
          x+j,p.y+12,2,p.h-12,
          "rgba(0,0,0,.2)"
        );

        R(
          x+j+5,p.y+19,9,3,
          "rgba(255,255,255,.17)"
        );
      }

      R(x,p.y,p.w,9,d.ground);
      R(x,p.y,p.w,3,d.accent);

      ctx.restore();
    }

    // Monedas

    for(const c of treasures) {

      if(c.got) continue;

      const w = 6+Math.abs(
        Math.sin(frame/10+c.x)
      )*12;

      const x = c.x-camera+(20-w)/2;

      const y = c.y+
        Math.sin(frame/9+c.x)*3;

      R(x,y+3,w,14,"#d99528");
      R(x+2,y,w-4,20,"#ffcc40");
      R(x+2,y+4,3,8,"#fff3ad");
    }

    // Enemigos

    for(const e of enemies) {

      if(!e.alive) continue;

      const x = e.x-camera;
      const y = e.y;

      R(x+3,y+2,26,30,d.enemy);
      R(x,y+12,32,18,d.enemy);

      const b = Math.floor(frame/7)%2;

      R(x+4,y+7+b,9,9,"#fff");
      R(x+19,y+7+b,9,9,"#fff");
      R(x+8,y+10+b,4,4,"#222");
      R(x+23,y+10+b,4,4,"#222");
    }

    // Meta

    const gx = goal.x-camera;

    R(gx,goal.y,6,100,"#eee");
    R(gx+6,goal.y,40,23,d.ground);
    R(gx+6,goal.y+3,40,5,d.accent);

    // Personaje seleccionado

    if(
      player.invulnerable===0 ||
      frame%10>=5
    ) {

      const x = player.x-camera;
      const y = player.y;

      if(player.ghost>0) {

        R(
          x-4,y-4,40,48,
          "rgba(195,165,255,.35)"
        );

        ctx.globalAlpha = .65;

      }

      if(typeof drawCharacter==="function") {

        drawCharacter(
          profile.selected,x,y,1,true
        );

      } else {

        sprite(
          profile.selected,
          x,y,4,player.facing||1
        );

      }

      ctx.globalAlpha = 1;

      if(player.shield) {

        ctx.strokeStyle = "#ffe889";
        ctx.lineWidth = 2;
        ctx.strokeRect(x-4,y-4,40,48);

      }
    }

    // Interfaz

    R(0,0,W,44,"rgba(12,17,30,.87)");

    T(
      "NIVEL "+(level+1)+" · "+d.name,
      215,22,15
    );

    T(
      characters[profile.selected].name,
      W/2+80,22,15,"#d7c9ff"
    );

    T(
      "MONEDERO: "+profile.wallet,
      W-110,22,15,"#ffe889"
    );

    // Habilidad del fantasma

    if(profile.selected===4) {

      R(12,52,200,30,"#26334f");

      T(

        player.ghost>0

        ? "INMUNE: "+
          Math.ceil(player.ghost/60)+" s"

        : player.cooldown>0

        ? "RECARGA: "+
          Math.ceil(player.cooldown/60)+" s"

        : "F: PODER LISTO",

        112,67,14,"#e0d2ff"

      );
    }

    // Escudo del caballero

    if(profile.selected===5) {

      R(12,52,185,30,"#26334f");

      T(
        player.shield
          ? "ESCUDO ACTIVO"
          : "ESCUDO AGOTADO",

        104,67,14,"#ffe18a"
      );
    }
  };

  // PANTALLA DE VICTORIA

  const oldDraw = draw;

  draw = function() {

    if(state!=="win") {

      oldDraw();
      return;
    }

    if(typeof buttons!=="undefined") {

      buttons = [];

    } else {

      hitAreas = [];

    }

    drawWorld();

    overlay(

      "¡NIVEL COMPLETADO!",

      "+25 monedas de recompensa",

      level<levels.length-1
        ? "SIGUIENTE NIVEL"
        : "FINALIZAR",

      nextLevel

    );
  };

})();

// PIXEL QUEST - REDISEÑO DE MENÚS

(() => {

  const C = {
    bg:"#101629",
    panel:"#1b2640",
    line:"#38496b",
    text:"#f1f5ff",
    muted:"#aab8d1",
    gold:"#ffde83",
    mint:"#77e7c2",
    purple:"#a48bff"
  };

  let mouse = {x:-1,y:-1};

  // DETECTAR RATÓN

  canvas.addEventListener("mousemove",e=>{

    const b = canvas.getBoundingClientRect();

    mouse.x = (e.clientX-b.left)*W/b.width;
    mouse.y = (e.clientY-b.top)*H/b.height;

  });

  canvas.addEventListener("mouseleave",()=>{

    mouse = {x:-1,y:-1};

  });

  // HERRAMIENTAS GRÁFICAS

  const R = (x,y,w,h,c)=>{

    ctx.fillStyle = c;

    ctx.fillRect(
      Math.round(x),
      Math.round(y),w,h
    );

  };

  const T = (
    s,x,y,size=16,c=C.text,align="left"
  )=>{

    ctx.font = "bold "+size+"px Arial";
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillStyle = c;

    ctx.fillText(s,x,y);

  };

  const B = (x,y,w,h,c=C.line,n=1)=>{

    ctx.strokeStyle = c;
    ctx.lineWidth = n;
    ctx.strokeRect(x,y,w,h);

  };

  const hover = (x,y,w,h)=>

    mouse.x>=x &&
    mouse.x<=x+w &&
    mouse.y>=y &&
    mouse.y<=y+h;

  function hit(x,y,w,h,fn) {

    if(typeof buttons!=="undefined") {

      buttons.push({
        x,y,w,h,action:fn
      });

    } else {

      hitAreas.push({x,y,w,h,fn});

    }
  }

  // TARJETAS

  function card(x,y,w,h,selected=false) {

    R(
      x,y,w,h,
      hover(x,y,w,h)
        ? "#253654"
        : C.panel
    );

    B(
      x,y,w,h,
      selected?C.gold:C.line,
      selected?3:1
    );
  }

  // BOTONES ANIMADOS

  function btn(
    x,y,w,h,label,fn,primary=false,key=""
  ) {

    R(

      x,y,w,h,

      primary

        ? (
          hover(x,y,w,h)
            ? "#c2afff"
            : "#a48bff"
        )

        : (
          hover(x,y,w,h)
            ? "#31425f"
            : "#1d2943"
        )

    );

    R(
      x,y+h-4,w,4,
      primary?"#7460c9":"#101629"
    );

    if(!primary) {

      B(x,y,w,h,C.line);

    }

    const c = primary
      ? "#18152d"
      : C.text;

    T(label,x+17,y+h/2-1,17,c);

    if(key) {

      T(
        key,x+w-14,y+h/2-1,12,
        primary?"#45396d":C.muted,
        "right"
      );

    }

    hit(x,y,w,h,fn);
  }

  // FONDO GENERAL

  function base(title="",subtitle="") {

    R(0,0,W,H,C.bg);

    for(let x=0;x<W;x+=32) {

      for(let y=0;y<H;y+=32) {

        if((x+y)%96===0) {

          R(x,y,2,2,"#22304d");

        }
      }
    }

    R(0,0,W,56,"#141e34");
    R(0,55,W,1,C.line);

    T("PIXEL QUEST",28,28,20,C.purple);

    // Monedero

    R(W-184,13,156,30,"#273550");
    R(W-173,20,12,16,C.gold);
    R(W-170,22,3,10,"#fff4b6");

    T(
      String(profile.wallet),
      W-38,28,18,C.gold,"right"
    );

    if(title) {

      T(title,28,88,32);
      T(subtitle,28,122,14,C.muted);

    }
  }

  function character(i,x,y,scale) {

    if(typeof drawCharacter==="function") {

      drawCharacter(i,x,y,scale);

    } else {

      sprite(i,x,y,4*scale);

    }
  }

  function mode(s) {

    if(typeof screen==="function") {

      screen(s);

    } else {

      setState(s);

    }
  }

  function settings() {

    const b = document.querySelector(
      ".pq-settings-button"
    );

    if(b) b.click();

  }

  // MINIATURAS DE LOS MUNDOS

  function scene(i,x,y,w,h) {

    const d = levels[i];

    ctx.save();

    ctx.beginPath();
    ctx.rect(x,y,w,h);
    ctx.clip();

    R(x,y,w,h,d.sky);

    const unit = Math.max(
      2,Math.floor(w/60)
    );

    // Sol

    if([0,3,4,7,9].includes(i)) {

      R(
        x+w*.73,
        y+h*.14,
        unit*7,
        unit*7,
        d.accent||"#fff0a0"
      );

    }

    // Montañas

    for(let j=0;j<4;j++) {

      const bx = x+j*w/3-w*.1;

      for(let k=0;k<6;k++) {

        R(

          bx+k*w/50,

          y+h*.73-k*h*.075,

          w*.40-k*w*.04,

          h*.27+k*h*.075,

          d.mountain

        );
      }
    }

    // Elementos de cada mundo

    for(let j=0;j<4;j++) {

      const bx = x+w*(j+.1)/4;

      const baseY = y+h*.83;

      switch(i) {

        // Bosque y selva

        case 0:
        case 5:

          R(
            bx+w*.048,baseY-h*.29,
            w*.035,h*.29,"#365d59"
          );

          R(
            bx,baseY-h*.40,
            w*.13,h*.14,"#3a8575"
          );

          R(
            bx+w*.025,baseY-h*.46,
            w*.08,h*.14,"#58a88a"
          );

          break;

        // Cueva

        case 1:

          R(
            bx+w*.03,baseY-h*.26,
            w*.06,h*.26,"#ad8bf3"
          );

          R(
            bx+w*.055,baseY-h*.32,
            w*.018,h*.30,"#e0bffa"
          );

          break;

        // Volcán

        case 2:

          R(
            bx+w*.04,baseY-h*.35,
            w*.10,h*.35,"#8c443c"
          );

          R(
            bx+w*.055,baseY-h*.36,
            w*.035,h*.25,"#e97d44"
          );

          break;

        // Nieve

        case 3:

          R(
            bx+w*.048,baseY-h*.28,
            w*.035,h*.28,"#56788a"
          );

          for(let k=0;k<3;k++) {

            R(
              bx+k*w*.018,
              baseY-h*.17-k*h*.085,
              w*.13-k*w*.036,
              h*.09,"#e5f5fa"
            );

          }

          break;

        // Desierto

        case 4:

          R(
            bx+w*.04,baseY-h*.32,
            w*.045,h*.32,"#53805b"
          );

          R(
            bx,baseY-h*.23,
            w*.055,h*.06,"#53805b"
          );

          break;

        // Ruinas

        case 6:

          R(
            bx+w*.02,baseY-h*.37,
            w*.10,h*.37,"#8a8181"
          );

          R(
            bx,baseY-h*.39,
            w*.14,h*.05,"#d0c6b3"
          );

          break;

        // Costa

        case 7:

          R(
            bx+w*.06,baseY-h*.29,
            w*.025,h*.29,"#8c7459"
          );

          R(
            bx,baseY-h*.31,
            w*.14,h*.07,"#387e6c"
          );

          break;

        // Ciudad

        case 8:

          R(
            bx,baseY-h*(.37+j%2*.19),
            w*.16,
            h*(.37+j%2*.19),
            "#272945"
          );

          for(let k=0;k<3;k++) {

            R(
              bx+w*.04,
              baseY-h*.1-k*h*.10,
              w*.04,h*.04,
              k%2?"#77eee0":"#ed8bfa"
            );

          }

          break;

        // Fortaleza

        case 9:

          R(
            bx+w*.02,baseY-h*.34,
            w*.11,h*.34,"#7b72a4"
          );

          R(
            bx,baseY-h*.37,
            w*.15,h*.05,"#e4d2fa"
          );

          break;
      }
    }

    // Suelo

    R(x,y+h*.83,w,h*.17,d.dirt);

    R(x,y+h*.83,w,unit*2,d.ground);

    ctx.restore();
  }

  // NUEVO MENÚ PRINCIPAL

  drawMenu = function() {

    base();

    T("PIXEL",40,111,63);
    T("QUEST",40,173,63,C.purple);

    T(
      "3 mundos · 30 niveles",
      43,218,17,C.muted
    );

    btn(

      43,255,350,53,

      "JUGAR",

      ()=>startGame(selectedLevel),

      true,"ENTER"

    );

    btn(

      43,317,350,45,

      "NIVELES",

      ()=>mode("levels"),

      false,"N"

    );

    btn(

      43,372,350,45,

      "PERSONAJES",

      openShop,

      false,"C"

    );

    btn(

      43,427,350,45,

      "CONFIGURACIÓN",

      settings,

      false,"O"

    );

    const i = selectedLevel;

    card(425,79,508,405);

    scene(i,438,92,482,302);

    character(
      profile.selected,
      630,224,3.1
    );

    R(438,394,482,77,"#17223a");

    T(
      "MUNDO "+(i+1)+" · "+levels[i].name,
      453,416,19
    );

    T(
      "Personaje: "+
      characters[profile.selected].name,
      453,447,15,C.mint
    );

    T(
      "← → Mover · ESPACIO Saltar · F Habilidad",
      W/2,514,14,C.muted,"center"
    );
  };

  // NUEVO SELECTOR DE NIVELES

  drawLevels = function() {

    base(
      "MUNDOS",
      "Elige dónde comienza tu aventura"
    );

    for(let i=0;i<levels.length;i++) {

      const x = 25+(i%5)*184;

      const y = 148+Math.floor(i/5)*147;

      card(
        x,y,174,136,
        i===selectedLevel
      );

      scene(i,x+4,y+4,166,87);

      R(x+8,y+8,34,24,"#141e34");

      T(
        String(i+1).padStart(2,"0"),
        x+25,y+20,14,C.gold,"center"
      );

      T(
        levels[i].name,
        x+87,y+110,12,C.text,"center"
      );

      if(i===selectedLevel) {

        R(x+4,y+131,166,3,C.gold);

      }

      hit(
        x,y,174,136,
        ()=>startGame(i)
      );
    }

    btn(
      25,463,150,44,
      "VOLVER",goMenu,false,"ESC"
    );

    T(

      "Flechas para elegir · ENTER para jugar · 0 = nivel 10",

      W/2+60,485,14,C.muted,"center"

    );
  };

  // NUEVA TIENDA DE PERSONAJES

  drawShop = function() {

    base(

      "PERSONAJES",

      "Selecciona un personaje para comprarlo o equiparlo"

    );

    for(let i=0;i<characters.length;i++) {

      const c = characters[i];

      const x = 27+(i%3)*305;

      const y = 148+Math.floor(i/3)*140;

      card(
        x,y,295,130,
        i===shopIndex
      );

      R(x+10,y+10,78,108,"#111a2d");

      character(i,x+21,y+33,1.65);

      T(c.name,x+101,y+28,19);

      T(
        c.ability,
        x+101,y+55,14,C.muted
      );

      const equipped =
        profile.selected===i;

      const owned =
        profile.owned.includes(i);

      T(

        equipped

          ? "EQUIPADO"

          : owned

          ? "DISPONIBLE"

          : c.price+" MONEDAS",

        x+101,y+94,14,

        owned?C.mint:C.gold

      );

      hit(x,y,295,130,()=>{

        shopIndex = i;
        message = "";

      });
    }

    btn(
      27,451,144,48,
      "VOLVER",goMenu,false,"ESC"
    );

    const current = characters[shopIndex];

    btn(

      643,451,289,48,

      profile.owned.includes(shopIndex)

        ? "EQUIPAR"

        : "COMPRAR · "+current.price,

      ()=>typeof buyCharacter==="function"

        ? buyCharacter(shopIndex)

        : selectOrBuy(shopIndex),

      true,"ENTER"

    );

    T(

      message || "Flechas para elegir",

      405,476,14,

      message?C.gold:C.muted,

      "center"

    );
  };

  // NUEVAS PANTALLAS DE VICTORIA

  overlay = function(title,subtitle,label,fn) {

    R(0,0,W,H,"rgba(8,13,25,.82)");

    card(202,105,556,330,true);

    T(title,W/2,164,34,C.gold,"center");

    T(subtitle,W/2,216,18,C.text,"center");

    T(

      "PUNTOS: "+score+
      "     ·     MONEDERO: "+profile.wallet,

      W/2,260,16,C.muted,"center"

    );

    btn(

      285,301,390,51,

      label,fn,true,"ENTER"

    );

    btn(

      285,366,390,43,

      "MENÚ PRINCIPAL",

      goMenu,false,"ESC"

    );
  };

  // DISEÑO EXTERIOR DEL JUEGO

  const css = document.createElement("style");

  css.textContent = `

    body {
      background:#0e1424;
      color:#eaf0ff;
    }

    header {
      background:#141e34;
      border-color:#594d9e;
      padding:12px;
    }

    header h1 {
      color:#b6a4ff;
      letter-spacing:4px;
    }

    header p {
      margin:6px 0;
    }

    .game-container {
      background:#141e34;
      border:1px solid #38496b;
      border-radius:12px;
      padding:12px;
      box-shadow:0 16px 45px #080c18;
    }

    .hud {
      background:#1c2942;
      border-radius:6px;
      margin-bottom:10px;
      color:#ffde83;
      font-size:14px;
    }

    canvas {
      border:1px solid #38496b;
      box-sizing:border-box;
    }

    .controls button {
      background:#263653;
      border:1px solid #465a7d;
      color:#f1f5ff;
      border-radius:6px;
      padding:11px 18px;
      margin:5px;
      font-size:13px;
    }

    .controls button:hover {
      background:#405379;
    }

    .controls #startButton {
      background:#9276ef;
      color:#14152a;
      border-color:#b9a6ff;
    }

    footer {
      color:#7b8ba6;
    }

  `;

  document.head.append(css);

})();

// PIXEL QUEST - 3 MUNDOS Y 30 NIVELES

(() => {

  window.pqWorldSelector = true;

  const worlds = [

    {
      name:"TIERRAS DE AVENTURA",
      color:"#77e7c2"
    },

    {
      name:"REINO DE LA TORMENTA",
      color:"#8fd5ff"
    },

    {
      name:"DIMENSIÓN UMBRAL",
      color:"#e6a4ff"
    }

  ];

  // NOMBRES DE LOS NUEVOS NIVELES

  const names = [

    "PUENTE DEL TRUENO",
    "VALLE DE LA LLUVIA",
    "TORRES HELADAS",
    "MAR AGITADO",
    "BOSQUE GRIS",
    "RUINAS DEL VIENTO",
    "CIUDADELA AZUL",
    "ACANTILADOS",
    "TEMPLO DEL CIELO",
    "CORAZÓN DE LA TORMENTA",

    "PORTAL OSCURO",
    "BOSQUE DE SOMBRAS",
    "CAVERNAS VIOLETA",
    "TORRES DEL VACÍO",
    "MAR NOCTURNO",
    "RUINAS DEL ABISMO",
    "CIUDAD FANTASMA",
    "PUENTES DEL CAOS",
    "TEMPLO UMBRAL",
    "ÚLTIMA FORTALEZA"

  ];

  const types = [

    "city","coast","snow",
    "coast","jungle","ruins",
    "city","sky","ruins","sky"

  ];

  // CREAR LOS 20 NUEVOS MAPAS

  for(let n=0;n<20;n++) {

    const hard = n>=10;
    const i = n%10;

    let seed = 1033+n*7919;

    const rnd = ()=>{

      seed = (
        seed*1664525+1013904223
      )>>>0;

      return seed/4294967296;

    };

    const s = {

      name:names[n],

      sky:hard

        ? ["#21162f","#292145","#302244"][i%3]

        : ["#385876","#456b91","#527995"][i%3],

      mountain:hard
        ? "#503967"
        : "#587da0",

      ground:hard
        ? "#c78be6"
        : "#a8d9eb",

      dirt:hard
        ? "#443653"
        : "#405c76",

      enemy:hard
        ? "#f08fae"
        : "#e9b56d",

      accent:hard
        ? "#f1b9ff"
        : "#d6f4ff",

      type:types[i],

      platforms:[],
      enemies:[]

    };

    let x = 0;

    const pieces = [];

    // Plataformas más pequeñas
    // y huecos de mayor tamaño

    while(x<2200) {

      const length = x===0

        ? 270+Math.floor(rnd()*40)

        : 190+Math.floor(rnd()*65);

      const gap =

        (hard?112:91)+

        Math.floor(rnd()*20)+

        Math.floor(i/3);

      if(x+length+gap>1890) {

        pieces.push([x,2200]);

        break;

      }

      pieces.push([x,x+length]);

      x += length+gap;
    }

    // Generar plataformas y enemigos

    for(let p=0;p<pieces.length;p++) {

      const [a,b] = pieces[p];

      const width = b-a;

      s.platforms.push([
        a,475,width,65
      ]);

      if(p>0 && p<pieces.length-1) {

        const ledgeW =
          72+Math.floor(rnd()*25);

        const lx =
          a+Math.floor((width-ledgeW)/2);

        s.platforms.push([

          lx,

          354+Math.floor(rnd()*18),

          ledgeW,

          22

        ]);

        if(hard && i%2===0) {

          s.platforms.push([
            lx+12,267,65,22
          ]);

        }
      }

      if(p>0 && b<2200) {

        const min = a+18;
        const max = b-38;

        if(max>min+35) {

          s.enemies.push([

            Math.floor((min+max)/2),

            443,min,max

          ]);

        }
      }

      if(hard && p===0) {

        s.enemies.push([
          175,443,130,b-38
        ]);

      }

      if(b===2200 && a+25<2020) {

        s.enemies.push([
          a+25,443,a+20,2020
        ]);

      }
    }

    levels.push(s);

    // MÚSICA ORIGINAL DE CADA NIVEL

    const motif = hard

      ? [
          57,60,64,68,55,59,62,67,
          53,57,60,65,55,62,64,67
        ]

      : [
          62,69,65,72,64,67,71,74,
          65,69,72,77,64,67,69,72
        ];

    const shift = [
      0,2,-2,5,0,-3,3,2,-1,4
    ][i];

    window.pqExtraTracks =
      window.pqExtraTracks||{};

    window.pqExtraTracks[
      "stage"+(10+n)
    ] = {

      bpm:(hard?144:120)+i*2,

      notes:motif.map(

        (v,j)=>v+shift+
        (i%2 && j%4===3?2:0)

      ),

      bass:(

        hard
          ? [45,43,41,43]
          : [50,52,53,52]

      ).map(v=>v+shift)

    };
  }

  // SISTEMA DE PROGRESO

  let completed = [];

  try {

    const saved = JSON.parse(

      localStorage.getItem(
        "pqWorldProgress"
      )

    );

    if(Array.isArray(saved)) {

      completed = [

        ...new Set(saved.filter(

          n=>Number.isInteger(n) &&
          n>=0 && n<30

        ))

      ];

    }

  } catch(e) {}

  // Niveles completados de cada mundo

  const done = w=>

    completed.filter(

      n=>n>=w*10 &&
      n<(w+1)*10

    ).length;

  // Desbloqueo de mundos

  const unlocked = w=>

    w===0 ||

    (w===1 && done(0)===10) ||

    (w===2 && done(0)===10 && done(1)===10);

  // Guardar victoria

  function saveProgress(i) {
    if(window.pqTimeTrialActive) return;

    if(!completed.includes(i)) {

      completed.push(i);

    }

    try {

      localStorage.setItem(

        "pqWorldProgress",

        JSON.stringify(completed)

      );

    } catch(e) {}
  }

  function firstMissing(w) {

    for(let i=w*10;i<w*10+10;i++) {

      if(!completed.includes(i)) {

        return i;

      }
    }

    return w*10;
  }

  let page = Math.floor(selectedLevel/10);

  if(!unlocked(page)) {

    page = 0;
    selectedLevel = 0;

  }

  // CONTROL DE PANTALLAS

  const isScreen =
    typeof screen==="function";

  const originalScreen = isScreen
    ? screen
    : setState;

  function switchScreen(name) {

    if(name==="levels") {

      page = Math.floor(selectedLevel/10);

    }

    originalScreen(name);
  }

  if(isScreen) {

    screen = switchScreen;

  } else {

    setState = switchScreen;

  }

  // BLOQUEAR MUNDOS NO DESBLOQUEADOS

  const originalStart = startGame;

  startGame = function(i) {

    if(

      i<0 ||

      i>=levels.length ||

      !unlocked(Math.floor(i/10))

    ) return;

    originalStart(i);

  };

  // AUMENTAR DIFICULTAD

  const originalLoad = loadLevel;

  loadLevel = function(i) {

    originalLoad(i);

    if(i>=10) {

      const speed = i>=20?3.9:3.5;

      for(const e of enemies) {

        e.vx = Math.sign(e.vx)*

          Math.min(
            speed,
            Math.abs(e.vx)+.3
          );

      }
    }
  };

  // REGISTRAR NIVELES COMPLETADOS

  const oldUpdate = update;

  update = function() {

    const before = state;

    oldUpdate();

    if(

      before==="playing" &&

      state==="win"

    ) {

      saveProgress(level);

    }
  };

  // AVANZAR ENTRE MUNDOS

  nextLevel = function() {

    const w = Math.floor(level/10);

    if(level%10<9) {

      if(unlocked(w)) {

        loadLevel(level+1);

        switchScreen("playing");

      }

    } else if(done(w)<10) {

      selectedLevel = firstMissing(w);

      switchScreen("levels");

    } else if(w<2) {

      selectedLevel = (w+1)*10;

      switchScreen("levels");

    } else {

      switchScreen("finished");

    }
  };

  // HERRAMIENTAS GRÁFICAS

  const R = (x,y,w,h,c)=>{

    ctx.fillStyle = c;

    ctx.fillRect(

      Math.round(x),

      Math.round(y),w,h

    );
  };

  const T = (s,x,y,size=16,c="#fff")=>{

    ctx.font = "bold "+size+"px Arial";

    ctx.textAlign = "center";

    ctx.textBaseline = "middle";

    ctx.fillStyle = c;

    ctx.fillText(s,x,y);
  };

  const B = (x,y,w,h,c,n=1)=>{

    ctx.strokeStyle = c;

    ctx.lineWidth = n;

    ctx.strokeRect(x,y,w,h);

  };

  const hit = (x,y,w,h,fn)=>{

    if(typeof buttons!=="undefined") {

      buttons.push({

        x,y,w,h,action:fn

      });

    } else {

      hitAreas.push({x,y,w,h,fn});

    }
  };

  function chooseWorld(w) {

    page = (w+3)%3;

    if(unlocked(page)) {

      selectedLevel = firstMissing(page);

    }
  }

  // SELECTOR DE MUNDOS

  drawLevels = function() {

    R(0,0,W,H,"#101629");

    T(

      "PIXEL QUEST · MUNDOS",

      W/2,29,25,"#b69aff"

    );

    // Pestañas de los tres mundos

    for(let w=0;w<3;w++) {

      const x = 25+w*306;

      const active = page===w;

      R(

        x,56,298,70,

        active?"#324363":"#1b2640"

      );

      B(

        x,56,298,70,

        active
          ? worlds[w].color
          : "#38496b",

        active?3:1

      );

      T(

        "MUNDO "+(w+1)+" · "+worlds[w].name,

        x+149,78,13,

        worlds[w].color

      );

      T(

        unlocked(w)

          ? done(w)+"/10 COMPLETADOS"

          : "BLOQUEADO",

        x+149,105,15,

        unlocked(w)
          ? "#eaf2ff"
          : "#aab8d1"

      );

      hit(

        x,56,298,70,

        ()=>chooseWorld(w)

      );
    }

    const available = unlocked(page);

    // Dibujar niveles

    for(let j=0;j<10;j++) {

      const i = page*10+j;

      const d = levels[i];

      const x = 25+(j%5)*184;

      const y = 146+Math.floor(j/5)*145;

      R(x,y,174,135,"#1b2640");

      R(x+4,y+4,166,81,d.sky);

      for(let k=0;k<5;k++) {

        R(

          x+16+k*11,

          y+73-k*11,

          120-k*22,

          12,d.mountain

        );
      }

      R(x+4,y+69,166,16,d.ground);

      T("NIVEL "+(i+1),x+87,y+29,18);

      T(d.name,x+87,y+105,11);

      if(completed.includes(i)) {

        T(

          "COMPLETADO",

          x+87,y+122,10,"#77e7c2"

        );

      }

      // Candado

      if(!available) {

        R(

          x+4,y+4,166,127,

          "rgba(10,14,26,.74)"

        );

        R(
          x+77,y+30,20,16,
          "#aab8d1"
        );

        R(
          x+74,y+43,26,20,
          "#aab8d1"
        );

        R(
          x+82,y+31,10,12,
          "#1b2640"
        );

        T(

          "BLOQUEADO",

          x+87,y+83,12,"#d3daef"

        );

      }

      B(

        x,y,174,135,

        available && i===selectedLevel

          ? "#ffe889"

          : "#38496b",

        available && i===selectedLevel?3:1

      );

      if(available) {

        hit(

          x,y,174,135,

          ()=>startGame(i)

        );

      }
    }

    // Botón de regreso

    R(25,461,145,45,"#263653");

    T("VOLVER",97,483,16);

    hit(25,461,145,45,goMenu);

    T(

      available

        ? "1-9 / 0 · Flechas · ENTER · Q/E: mundo"

        : "Completa los 10 niveles del mundo anterior",

      W/2+70,483,14,"#aab8d1"

    );

    T(

      "PROGRESO TOTAL: "+completed.length+"/30",

      W/2,518,13,"#77e7c2"

    );
  };

  // CONTROLES DEL SELECTOR

  window.addEventListener("keydown",e=>{

    if(state!=="levels") return;

    const k = e.key.toLowerCase();

    if(![

      "q","e",

      "arrowleft","arrowright",

      "arrowup","arrowdown",

      "enter"," ",

      "0","1","2","3","4",

      "5","6","7","8","9"

    ].includes(k)) return;

    e.preventDefault();

    e.stopImmediatePropagation();

    if(e.repeat) return;

    if(k==="q") {

      chooseWorld(page-1);
      return;

    }

    if(k==="e") {

      chooseWorld(page+1);
      return;

    }

    if(!unlocked(page)) return;

    let local = Math.max(

      0,

      Math.min(9,selectedLevel-page*10)

    );

    if(k==="arrowleft") {

      local = (local+9)%10;

    } else if(k==="arrowright") {

      local = (local+1)%10;

    } else if(

      k==="arrowup" ||

      k==="arrowdown"

    ) {

      local = (local+5)%10;

    } else if(

      k==="enter" ||

      k===" "

    ) {

      startGame(page*10+local);
      return;

    } else {

      local = k==="0"?9:Number(k)-1;

    }

    selectedLevel = page*10+local;

  },true);

  // MENSAJE DE MUNDO DESBLOQUEADO

  const oldDraw = draw;

  draw = function() {

    if(state!=="win") {

      oldDraw();
      return;

    }

    if(typeof buttons!=="undefined") {

      buttons = [];

    } else {

      hitAreas = [];

    }

    drawWorld();

    const w = Math.floor(level/10);

    let subtitle =

      "+25 monedas · Mundo "+

      (w+1)+": "+done(w)+"/10";

    let actionLabel = "SIGUIENTE NIVEL";

    if(level%10===9) {

      if(done(w)<10) {

        actionLabel = "NIVELES PENDIENTES";

      } else if(w<2) {

        subtitle =

          "¡Mundo "+(w+2)+

          " desbloqueado! +25 monedas";

        actionLabel = "NUEVO MUNDO";

      } else {

        subtitle =

          "¡Los 30 niveles completados! +25 monedas";

        actionLabel = "FINALIZAR";

      }

    } else if(done(w)===10 && w<2) {

      subtitle =

        "¡Mundo "+(w+2)+

        " desbloqueado! +25 monedas";

    }

    overlay(

      "¡NIVEL COMPLETADO!",

      subtitle,

      actionLabel,

      nextLevel

    );
  };

})();

// PIXEL QUEST - JEFES FINALES

(() => {

  // CONFIGURACIÓN DE LOS JEFES

  const data = {

    9: {

      name:"GUARDIÁN DE PIEDRA",
      hp:3,
      color:"#8296a8",
      light:"#d5e2e9",
      eye:"#ffe493",
      speed:1.8,
      period:145,
      shot:3.4,
      track:"boss1",
      reward:15

    },

    19: {

      name:"NÚCLEO DE LA TORMENTA",
      hp:4,
      color:"#477bb2",
      light:"#a9e6ff",
      eye:"#e1f9ff",
      speed:2.5,
      period:118,
      shot:4.1,
      track:"boss2",
      reward:25

    },

    29: {

      name:"CENTINELA UMBRAL",
      hp:5,
      color:"#8b5aae",
      light:"#d8a8f4",
      eye:"#ffc8f7",
      speed:3,
      period:98,
      shot:4.8,
      track:"boss3",
      reward:40

    }

  };

  // MÚSICA ORIGINAL DE LOS JEFES

  window.pqExtraTracks =
    window.pqExtraTracks||{};

  Object.assign(window.pqExtraTracks,{

    boss1:{

      bpm:144,

      notes:[
        60,60,67,63,
        60,55,58,62,
        60,63,65,67,
        58,62,65,55
      ],

      bass:[36,36,34,31]

    },

    boss2:{

      bpm:156,

      notes:[
        62,69,74,69,
        64,71,76,71,
        65,72,77,72,
        64,71,74,69
      ],

      bass:[38,40,41,40]

    },

    boss3:{

      bpm:170,

      notes:[
        57,69,64,68,
        55,67,62,66,
        53,65,60,64,
        55,67,62,67
      ],

      bass:[33,31,29,31]

    }

  });

  let boss = null;
  let shots = [];

  const left = 1830;
  const right = 2200;

  // CREAR ARENA DEL JEFE

  const originalLoad = loadLevel;

  loadLevel = function(i) {

    originalLoad(i);

    window.pqBossTrack = "";

    boss = null;
    shots = [];

    const d = data[i];

    if(!d) return;

    // Preparar una plataforma
    // para la batalla final

    platforms = platforms.filter(

      p=>p.x<left

    ).map(p=>{

      if(p.x+p.w>left) {

        return {

          ...p,

          w:left-p.x

        };

      }

      return p;

    }).filter(p=>p.w>0);

    platforms.push({

      x:left,

      y:475,

      w:right-left,

      h:65

    });

    // Quitar enemigos normales
    // de la arena final

    enemies = enemies.filter(

      e=>e.max<left-15

    );

    treasures = treasures.filter(

      c=>c.x<left

    );

    // Bloquear la meta hasta
    // derrotar al jefe

    goal.x = worldWidth+500;

    boss = {

      ...d,

      x:2040,
      y:427,

      w:52,
      h:48,

      vx:d.speed,

      life:d.hp,

      active:false,
      alive:true,

      t:0,
      wait:100,
      flash:0

    };
  };

  // DAÑO AL JUGADOR

  function hurt() {

    if(

      player.invulnerable>0 ||

      player.ghost>0

    ) return;

    // El escudo del caballero
    // protege de un golpe

    if(player.shield) {

      player.shield = false;

      player.invulnerable = 100;

    } else {

      respawn();

    }

    updateHUD();
  }

  // DERROTAR AL JEFE

  function defeat() {

    boss.alive = false;

    shots = [];

    goal.x = 2140;
    goal.y = 375;

    window.pqBossTrack = "";

    profile.wallet += boss.reward;

    score += boss.reward*100;

    save();

    updateHUD();

  }

  // COMPORTAMIENTO DE LOS JEFES

  const originalUpdate = update;

  update = function() {

    // Pausar el jefe mientras
    // las configuraciones estén abiertas

    const config =
      document.getElementById("pq-config");

    if(config && config.open) return;

    const prevBottom = player

      ? player.y+player.h

      : 0;

    originalUpdate();

    if(

      state!=="playing" ||

      !boss ||

      !boss.alive

    ) return;

    // Activar combate

    if(

      !boss.active &&

      player.x>=left+15

    ) {

      boss.active = true;

      window.pqBossTrack = boss.track;

    }

    if(!boss.active) return;

    // Impedir salir de la arena

    if(player.x<left) {

      player.x = left;

    }

    boss.t++;

    if(boss.flash>0) {

      boss.flash--;

    }

    // Movimiento horizontal

    boss.x += boss.vx*

      (boss.life===1?1.2:1);

    const min = left+65;

    const max = right-boss.w-25;

    if(

      boss.x<=min ||

      boss.x>=max

    ) {

      boss.x = Math.max(

        min,

        Math.min(max,boss.x)

      );

      boss.vx *= -1;

    }

    // El jefe de la tormenta
    // realiza saltos

    if(level===19) {

      const hop = Math.max(

        0,

        Math.sin(boss.t/24)

      );

      boss.y = 427-hop*35;

    } else if(level===29) {

      // El jefe final se mueve
      // horizontal y verticalmente

      boss.y = 427-

        Math.max(

          0,

          Math.sin(boss.t/17)

        )*24;

    }

    // Ondas de energía

    boss.wait--;

    if(boss.wait<=0) {

      const dir =

        player.x+player.w/2 <
        boss.x+boss.w/2

          ? -1

          : 1;

      shots.push({

        x:boss.x+boss.w/2-6,

        y:453,

        w:12,

        h:12,

        vx:dir*boss.shot

      });

      // Fase final del último jefe

      if(

        level===29 &&

        boss.life<=2

      ) {

        shots.push({

          x:boss.x+boss.w/2-6,

          y:411,

          w:12,

          h:12,

          vx:dir*boss.shot*.8

        });

      }

      boss.wait = boss.period-

        (boss.life===1?20:0);

    }

    // Saltar encima del jefe

    if(collision(player,boss)) {

      if(

        player.vy>0 &&

        prevBottom<=boss.y+13

      ) {

        player.y = boss.y-player.h;

        player.vy = -12;

        player.jumps = 1;

        if(boss.flash===0) {

          boss.life--;

          boss.flash = 26;

          score += 250;

          if(boss.life<=0) {

            defeat();

            return;

          }

          updateHUD();

        }

      } else {

        hurt();

      }

      if(state!=="playing") return;

    }

    // Colisiones con ondas de energía

    for(const s of shots) {

      s.x += s.vx;

      if(collision(player,s)) {

        s.used = true;

        hurt();

        if(state!=="playing") return;

      }
    }

    shots = shots.filter(

      s=>!s.used &&

      s.x>=left &&

      s.x<=right

    );
  };

  // HERRAMIENTAS GRÁFICAS

  const R = (x,y,w,h,c)=>{

    ctx.fillStyle = c;

    ctx.fillRect(

      Math.round(x),

      Math.round(y),w,h

    );

  };

  const T = (s,x,y,size=16,c="#fff")=>{

    ctx.font = "bold "+size+"px Arial";

    ctx.textAlign = "center";

    ctx.textBaseline = "middle";

    ctx.fillStyle = c;

    ctx.fillText(s,x,y);

  };

  // DIBUJAR JEFES

  const originalWorld = drawWorld;

  drawWorld = function() {

    originalWorld();

    if(!boss) return;

    // Mensaje al derrotarlo

    if(!boss.alive) {

      if(state==="playing") {

        R(

          W/2-170,80,340,35,

          "rgba(15,24,43,.92)"

        );

        T(

          "¡JEFE SUPERADO! +"+

          boss.reward+" MONEDAS",

          W/2,97,15,"#ffde83"

        );

      }

      return;

    }

    const x = boss.x-camera;

    const y = boss.y;

    if(

      x>-90 &&

      x<W+90 &&

      (
        boss.flash===0 ||

        Math.floor(boss.flash/3)%2===0
      )

    ) {

      // Cuerpo

      R(x+6,y+7,40,36,boss.color);

      // Cabeza

      R(x+12,y,28,9,boss.light);

      // Brazos

      R(x,y+19,10,17,boss.color);

      R(x+42,y+19,10,17,boss.color);

      // Piernas

      R(x+7,y+41,14,7,boss.light);

      R(x+31,y+41,14,7,boss.light);

      // Ojos luminosos

      R(x+13,y+13,26,14,"#202840");

      R(x+16,y+17,8,6,boss.eye);

      R(x+29,y+17,8,6,boss.eye);

      // Núcleo de energía

      R(x+21,y+31,10,7,boss.eye);

      // Detalles del jefe 2

      if(level===19) {

        R(x-5,y+6,8,18,boss.light);

        R(x+49,y+6,8,18,boss.light);

      }

      // Detalles del jefe 3

      if(level===29) {

        R(x+5,y-6,8,12,boss.light);

        R(x+39,y-6,8,12,boss.light);

      }

      // Aviso antes de lanzar
      // una onda de energía

      if(boss.wait<=24) {

        R(x+22,y+30,8,10,"#fff6bc");

      }
    }

    // Ondas visibles

    for(const s of shots) {

      R(

        s.x-camera+2,s.y,

        s.w-4,s.h,boss.light

      );

      R(

        s.x-camera,s.y+3,

        s.w,s.h-6,boss.eye

      );

      R(

        s.x-camera+4,s.y+4,

        4,4,"#fff"

      );
    }

    // BARRA DE ENERGÍA DEL JEFE

    if(boss.active) {

      const w = 340;

      const bx = (W-w)/2;

      R(

        bx-12,50,w+24,58,

        "rgba(12,19,35,.93)"

      );

      T(

        boss.name,

        W/2,63,16,boss.eye

      );

      R(bx,77,w,15,"#37415c");

      for(let i=0;i<boss.hp;i++) {

        if(i<boss.life) {

          R(

            bx+i*w/boss.hp+2,

            79,

            w/boss.hp-4,

            11,

            boss.light

          );

        }
      }

      T(

        "Salta sobre el guardián · Esquiva las ondas",

        W/2,119,13,"#fff"

      );
    }
  };

})();

// OPTIMIZACIÓN DE RENDIMIENTO

(() => {

  // Actualizar el marcador solo cuando cambie

  const hud = ["coins","lives","score"]
    .map(id=>document.getElementById(id));

  let previous = [null,null,null];

  updateHUD = function() {

    const values = [coins,lives,score];

    values.forEach((value,i)=>{

      if(value!==previous[i]) {

        hud[i].textContent = value;
        previous[i] = value;

      }

    });

  };

  // Dibujar únicamente los objetos visibles

  const visible = o=>

    o.x+o.w>=camera-20 &&
    o.x<=camera+W+20;

  const originalWorld = drawWorld;

  drawWorld = function() {

    const allPlatforms = platforms;
    const allEnemies = enemies;
    const allTreasures = treasures;

    try {

      platforms = allPlatforms.filter(visible);

      enemies = allEnemies.filter(visible);

      treasures = allTreasures.filter(visible);

      originalWorld();

    } finally {

      platforms = allPlatforms;

      enemies = allEnemies;

      treasures = allTreasures;

    }

  };

  // Optimizar el bucle principal

  let lastDraw = -Infinity;
  let lastScreen = "";

  loop = function(now) {

    const elapsed = lastTime
      ? Math.min(now-lastTime,100)
      : 0;

    lastTime = now;

    if(document.hidden) {

      accumulator = 0;

      requestAnimationFrame(loop);

      return;

    }

    const config =
      document.getElementById("pq-config");

    if(
      state==="playing" &&
      !(config && config.open)
    ) {

      accumulator += elapsed;

      while(accumulator>=1000/60) {

        update();

        accumulator -= 1000/60;

        if(state!=="playing") {

          accumulator = 0;

          break;

        }

      }

    } else {

      accumulator = 0;

    }

    const interval = state==="playing"
      ? 1000/60
      : 1000/30;

    if(
      state!==lastScreen ||
      now-lastDraw>=interval-1
    ) {

      draw();

      lastDraw = now;

      lastScreen = state;

    }

    requestAnimationFrame(loop);

  };

  document.addEventListener(
    "visibilitychange",()=>{

      keys = {};
      jumpPressed = false;
      powerPressed = false;
      accumulator = 0;
      lastTime = 0;
      lastDraw = -Infinity;

    }
  );

})();

// PIXEL QUEST - CONTRARRELOJ Y MODO CELULAR

(() => {

  window.pqTimeTrialActive = false;

  let ticks = 0;
  let trialPage = 0;
  let trialChoice = 0;
  let newRecord = false;

  let records = {};
  let campaignProgress = [];

  // CARGAR RÉCORDS

  try {

    const r = JSON.parse(
      localStorage.getItem("pqTrialRecords")
    );

    if(r && typeof r==="object" &&
       !Array.isArray(r)) {

      for(let i=0;i<30;i++) {

        if(Number.isFinite(r[i]) && r[i]>0) {

          records[i] = r[i];

        }
      }
    }

  } catch(e) {}

  function refreshProgress() {

    try {

      campaignProgress = JSON.parse(
        localStorage.getItem("pqWorldProgress")
      ) || [];

    } catch(e) {

      campaignProgress = [];

    }

    if(!Array.isArray(campaignProgress)) {
      campaignProgress = [];
    }
  }

  // COMPROBAR MUNDOS DESBLOQUEADOS

  function available(i) {

    const w = Math.floor(i/10);

    for(let n=0;n<w*10;n++) {

      if(!campaignProgress.includes(n)) {
        return false;
      }
    }

    return i>=0 &&
      i<levels.length &&
      i<30;
  }

  // FORMATO DEL CRONÓMETRO

  const time = s=>{

    if(!Number.isFinite(s)) {
      return "--:--.--";
    }

    const cent = Math.floor(s*100+0.00001);

    return String(
      Math.floor(cent/6000)
    ).padStart(2,"0")+":"+

    String(
      Math.floor(cent/100)%60
    ).padStart(2,"0")+"."+

    String(
      cent%100
    ).padStart(2,"0");

  };

  // DIFICULTAD DE LAS MEDALLAS

  function targets(i) {

    const w = Math.floor(i/10);

    const extra = i%10===9
      ? 15+w*5
      : 0;

    return [

      28+w*7+extra,

      42+w*10+extra,

      60+w*15+extra

    ];
  }

  function medal(i,s) {

    const [a,b,c] = targets(i);

    return s<=a

      ? "ORO"

      : s<=b

      ? "PLATA"

      : s<=c

      ? "BRONCE"

      : "COMPLETADO";

  }

  // HERRAMIENTAS GRÁFICAS

  const R = (x,y,w,h,c)=>{

    ctx.fillStyle = c;

    ctx.fillRect(
      Math.round(x),
      Math.round(y),w,h
    );

  };

  const T = (s,x,y,size=16,c="#fff")=>{

    ctx.font = "bold "+size+"px Arial";

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillStyle = c;
    ctx.fillText(s,x,y);

  };

  function btn(x,y,w,h,label,fn,active=false) {

    R(
      x,y,w,h,
      active?"#9276ef":"#263653"
    );

    ctx.strokeStyle = active
      ? "#ffe889"
      : "#465a7d";

    ctx.lineWidth = active?3:1;

    ctx.strokeRect(x,y,w,h);

    T(
      label,
      x+w/2,y+h/2,15,
      active?"#15162a":"#fff"
    );

    buttons.push({
      x,y,w,h,action:fn
    });
  }

  // ABRIR CONTRARRELOJ

  function trialMenu() {

    refreshProgress();

    window.pqTimeTrialActive = false;

    trialPage = Math.floor(selectedLevel/10);

    trialChoice = selectedLevel%10;

    screen("trial");

    document.getElementById("startButton")
      .textContent = "MENÚ";
  }

  function startTrial(i) {

    if(!available(i)) return;

    window.pqTimeTrialActive = true;

    ticks = 0;
    newRecord = false;

    startGame(i);

    if(state!=="playing") {

      window.pqTimeTrialActive = false;

    }
  }

  // REINICIAR CRONÓMETRO

  const oldStart = startGame;

  startGame = function(i) {

    if(window.pqTimeTrialActive) {

      ticks = 0;
      newRecord = false;

    }

    oldStart(i);
  };

  const oldMenu = goMenu;

  goMenu = function() {

    window.pqTimeTrialActive = false;

    oldMenu();

  };

  const oldNext = nextLevel;

  nextLevel = function() {

    if(window.pqTimeTrialActive) {

      trialMenu();

    } else {

      oldNext();

    }
  };

  // CONTAR TIEMPO Y GUARDAR RÉCORD

  const oldUpdate = update;

  update = function() {

    const active =

      state==="playing" &&

      window.pqTimeTrialActive &&

      !document.hidden &&

      !document.getElementById(
        "pq-config"
      )?.open;

    if(active) ticks++;

    oldUpdate();

    if(active && state==="win") {

      const seconds = ticks/60;

      newRecord =

        !records[level] ||

        seconds<records[level];

      if(newRecord) {

        records[level] = seconds;

        try {

          localStorage.setItem(

            "pqTrialRecords",

            JSON.stringify(records)

          );

        } catch(e) {}
      }
    }
  };

  // BOTÓN DEL MENÚ PRINCIPAL

  const oldDrawMenu = drawMenu;

  drawMenu = function() {

    oldDrawMenu();

    btn(

      727,428,188,36,

      "CONTRARRELOJ · T",

      trialMenu

    );
  };

  // SELECTOR DE CONTRARRELOJ

  function drawTrial() {

    buttons = [];

    R(0,0,W,H,"#101629");

    T(
      "MODO CONTRARRELOJ",
      W/2,31,30,"#b69aff"
    );

    for(let w=0;w<3;w++) {

      btn(

        25+w*306,57,298,47,

        "MUNDO "+(w+1)+

        (available(w*10)
          ? ""
          : " · BLOQUEADO"),

        ()=>{

          trialPage = w;
          trialChoice = 0;

        },

        trialPage===w

      );
    }

    // Mostrar récord de cada nivel

    for(let j=0;j<10;j++) {

      const i = trialPage*10+j;

      const x = 25+(j%5)*184;

      const y = 125+Math.floor(j/5)*150;

      const d = levels[i];

      const allowed = available(i);

      R(x,y,174,138,"#1b2640");

      R(x+4,y+4,166,58,d.sky);
      R(x+4,y+49,166,13,d.ground);

      T(
        "NIVEL "+(i+1),
        x+87,y+29,18
      );

      T(
        d.name,
        x+87,y+77,11
      );

      T(

        allowed
          ? time(records[i])
          : "BLOQUEADO",

        x+87,y+102,17,"#ffde83"

      );

      if(records[i] && allowed) {

        T(

          medal(i,records[i]),

          x+87,y+124,11,"#77e7c2"

        );
      }

      ctx.strokeStyle = j===trialChoice

        ? "#ffe889"
        : "#38496b";

      ctx.lineWidth = j===trialChoice?3:1;

      ctx.strokeRect(x,y,174,138);

      if(allowed) {

        buttons.push({

          x,y,w:174,h:138,

          action:()=>startTrial(i)

        });
      }
    }

    btn(
      25,455,145,46,
      "VOLVER",goMenu
    );

    const i = trialPage*10+trialChoice;

    const [a,b,c] = targets(i);

    T(

      "ORO ≤ "+a+" s   ·   PLATA ≤ "+
      b+" s   ·   BRONCE ≤ "+c+" s",

      W/2+60,478,13,"#ffde83"

    );

    T(

      "Flechas: elegir · Q/E: mundo · ENTER: jugar",

      W/2,518,13,"#aab8d1"

    );
  }

  // CONTROLES DEL CONTRARRELOJ

  window.addEventListener("keydown",e=>{

    const k = e.key.toLowerCase();

    if(
      state==="menu" &&
      k==="t" &&
      !e.repeat
    ) {

      e.preventDefault();
      e.stopImmediatePropagation();

      trialMenu();

      return;
    }

    if(state!=="trial") return;

    if(![

      "q","e",

      "arrowleft","arrowright",

      "arrowup","arrowdown",

      "enter"," ",

      "0","1","2","3","4",

      "5","6","7","8","9"

    ].includes(k)) return;

    e.preventDefault();

    e.stopImmediatePropagation();

    if(e.repeat) return;

    if(k==="q") {

      trialPage = (trialPage+2)%3;
      trialChoice = 0;

    } else if(k==="e") {

      trialPage = (trialPage+1)%3;
      trialChoice = 0;

    } else if(k==="arrowleft") {

      trialChoice = (trialChoice+9)%10;

    } else if(k==="arrowright") {

      trialChoice = (trialChoice+1)%10;

    } else if(
      k==="arrowup" ||
      k==="arrowdown"
    ) {

      trialChoice = (trialChoice+5)%10;

    } else if(k==="enter" || k===" ") {

      startTrial(trialPage*10+trialChoice);

    } else {

      trialChoice = k==="0"?9:Number(k)-1;

    }

  },true);

  // =================================
  // MODO CELULAR
  // =================================

  const container =

    canvas.closest(".game-container") ||

    canvas.parentElement;

  const config =
    document.getElementById("pq-config");

  let mobile = false;

  // Cargar preferencia del jugador

  try {

    const value = localStorage.getItem(
      "pqMobile"
    );

    mobile = value===null

      ? Boolean(
          window.matchMedia?.(
            "(pointer: coarse)"
          ).matches
        )

      : value==="on";

  } catch(e) {}

  // DISEÑO DE LOS BOTONES TÁCTILES

  const style = document.createElement("style");
style.textContent = `


    .pq-touch {
      display:flex;
      justify-content:space-between;
      gap:8px;
      padding:8px 0;
      user-select:none;
      touch-action:none;
      width:100%;
      box-sizing:border-box;
    }

    .pq-touch[hidden] {
      display:none!important;
    }

    .pq-touch div {
      display:flex;
      gap:7px;
      align-items:center;
    }

    .pq-touch button {
      touch-action:none;
      user-select:none;
      min-width:46px;
      min-height:50px;
      margin:0;
      padding:10px 12px;
      font-size:16px;
      background:#344564;
      border:1px solid #7589b0;
      color:white;
      border-radius:8px;
    }

    .pq-touch button.pressed {
      background:#a48bff;
      color:#15152a;
    }

    #pq-config .pq-mobile-line {
      display:flex;
      justify-content:space-between;
      align-items:center;
      gap:10px;
      margin:18px 0;
      padding:12px;
      background:#263653;
      border-radius:6px;
    }

    #pq-config .pq-mobile-line input {
      width:22px;
      height:22px;
      accent-color:#9276ef;
    }

    .pq-mobile:fullscreen canvas {
      width:min(
        100%,
        calc((100dvh - 150px)*16/9)
      );
      max-height:calc(100dvh - 150px);
    }

    .pq-mobile:fullscreen .controls p {
      display:none;
    }

    @media(max-width:520px) {

      .pq-touch button {
        min-width:44px;
        padding:8px;
        font-size:14px;
      }

      .pq-touch div {
        gap:4px;
      }

      .pq-touch {
        gap:4px;
      }

    }

  `;

  document.head.append(style);

  // CREAR PANEL TÁCTIL

  const panel = document.createElement("div");

  panel.className = "pq-touch";
  panel.hidden = true;

  const leftGroup =
    document.createElement("div");

  const rightGroup =
    document.createElement("div");

  panel.append(leftGroup,rightGroup);

  canvas.insertAdjacentElement(
    "afterend",panel
  );

  // BOTONES MULTITÁCTILES

  function mobileButton(
    group,label,press,release
  ) {

    const b = document.createElement("button");

    b.type = "button";

    b.textContent = label;

    let pointer = null;

    function end() {

      if(pointer===null) return;

      pointer = null;

      b.classList.remove("pressed");

      release?.();

    }

    b.addEventListener("pointerdown",e=>{

      if(

        state!=="playing" ||

        pointer!==null

      ) return;

      e.preventDefault();

      pointer = e.pointerId;

      b.setPointerCapture?.(pointer);

      b.classList.add("pressed");

      press();

    });

    b.addEventListener("pointerup",end);

    b.addEventListener("pointercancel",end);

    b.addEventListener(
      "lostpointercapture",end
    );

    group.append(b);

    return end;
  }

  // CONTROLES DE MOVIMIENTO

  const release = [

    // Izquierda

    mobileButton(

      leftGroup,"←",

      ()=>{keys.arrowleft=true;},

      ()=>{keys.arrowleft=false;}

    ),

    // Derecha

    mobileButton(

      leftGroup,"→",

      ()=>{keys.arrowright=true;},

      ()=>{keys.arrowright=false;}

    ),

    // Saltar

    mobileButton(

      rightGroup,"SALTAR",

      ()=>{jumpPressed=true;}

    ),

    // Habilidad

    mobileButton(

      rightGroup,"PODER",

      ()=>{powerPressed=true;}

    )

  ];

  function syncMobile() {

    container.classList.toggle(
      "pq-mobile",mobile
    );

    const show =

      mobile &&

      state==="playing" &&

      !config?.open;

    if(!show) {

      for(const end of release) end();

    }

    panel.hidden = !show;

  }

  // AÑADIR OPCIÓN A CONFIGURACIONES

  if(config) {

    const row =
      document.createElement("label");

    row.className = "pq-mobile-line";

    const label =
      document.createElement("span");

    label.textContent =
      "Controles para celular";

    const check =
      document.createElement("input");

    check.type = "checkbox";

    check.checked = mobile;

    row.append(label,check);

    const fullscreen =
      config.querySelector("#pq-full");

    if(fullscreen) {

      config.insertBefore(row,fullscreen);

    } else {

      config.append(row);

    }

    check.addEventListener("change",()=>{

      mobile = check.checked;

      try {

        localStorage.setItem(

          "pqMobile",

          mobile?"on":"off"

        );

      } catch(e) {}

      syncMobile();

    });
  }

  window.addEventListener("blur",()=>{

    for(const end of release) end();

  });

  syncMobile();

  // =================================
  // DIBUJAR CRONÓMETRO Y RÉCORDS
  // =================================

  const oldDraw = draw;

  draw = function() {

    syncMobile();

    if(state==="trial") {

      drawTrial();

      return;

    }

    // Resultado del contrarreloj

    if(

      window.pqTimeTrialActive &&

      state==="win"

    ) {

      buttons = [];

      drawWorld();

      overlay(

        "CONTRARRELOJ",

        time(ticks/60)+" · "+

        medal(level,ticks/60)+

        (newRecord
          ? " · ¡NUEVO RÉCORD!"
          : ""),

        "OTRO INTENTO",

        ()=>startGame(level)

      );

      btn(

        358,419,244,32,

        "ELEGIR NIVEL",

        trialMenu

      );

      return;

    }

    oldDraw();

    // Cronómetro durante partida

    if(

      window.pqTimeTrialActive &&

      state==="playing"

    ) {

      R(

        W-200,51,188,53,

        "rgba(12,19,35,.92)"

      );

      T(

        time(ticks/60),

        W-106,67,20,"#ffde83"

      );

      T(

        "RÉCORD: "+time(records[level]),

        W-106,91,12,"#d1d9f0"

      );
    }
  };

})();
