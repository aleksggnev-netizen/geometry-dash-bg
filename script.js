let canvas = document.getElementById("game");
let ctx = canvas.getContext("2d");

// FULLSCREEN
function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

// GAME STATE
let running = false;

// PLAYER
let player = {
  x: 150,
  y: 0,
  size: 30,
  dy: 0,
  gravity: 0.7,
  jump: -13,
  grounded: false,
  rotation: 0
};

let ground = canvas.height - 100;

// GAME
let obstacles = [];
let spawnTimer = 0;
let speed = 6;
let score = 0;

// AUDIO (вграден beat – няма нужда от интернет)
let audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let isPlaying = false;

function startMusic() {
  if (isPlaying) return;
  isPlaying = true;

  function beat() {
    let osc = audioCtx.createOscillator();
    let gain = audioCtx.createGain();

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.frequency.value = 200 + Math.random() * 200;
    gain.gain.value = 0.05;

    osc.start();
    osc.stop(audioCtx.currentTime + 0.1);
  }

  setInterval(beat, 200);
}

// BUTTONS
document.getElementById("startBtn").onclick = () => {
  running = true;
  reset();
};

document.getElementById("musicBtn").onclick = () => {
  audioCtx.resume();
  startMusic();
};

// CONTROL
document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && player.grounded) {
    player.dy = player.jump;
    player.grounded = false;
  }
});

// RESET
function reset() {
  obstacles = [];
  spawnTimer = 0;
  speed = 6;
  score = 0;
  player.y = ground - player.size;
  player.dy = 0;
}

// COLLISION
function collide(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.size > b.x &&
    a.y < b.y + b.h &&
    a.y + a.size > b.y
  );
}

// SPAWN
function spawnObstacle() {
  let type = Math.random();

  if (type < 0.5) {
    obstacles.push({ x: canvas.width, w: 40, h: 40, y: ground - 40 });
  } else if (type < 0.8) {
    obstacles.push({ x: canvas.width, w: 40, h: 40, y: ground - 40 });
    obstacles.push({ x: canvas.width + 70, w: 40, h: 40, y: ground - 40 });
  } else {
    obstacles.push({ x: canvas.width, w: 40, h: 60, y: ground - 60 });
  }
}

// PLAYER DRAW
function drawPlayer() {
  ctx.save();
  ctx.translate(player.x + 15, player.y + 15);
  ctx.rotate(player.rotation);
  ctx.fillStyle = "cyan";
  ctx.fillRect(-15, -15, 30, 30);
  ctx.restore();
}

// LOOP
function draw() {
  ctx.clearRect(0,0,canvas.width,canvas.height);

  ctx.fillStyle = "#111";
  ctx.fillRect(0,0,canvas.width,canvas.height);

  ctx.fillStyle = "#0f0";
  ctx.fillRect(0, ground, canvas.width, 5);

  if (!running) {
    ctx.fillStyle = "white";
    ctx.font = "40px Arial";
    ctx.fillText("PRESS START", canvas.width/2 - 150, canvas.height/2);
    requestAnimationFrame(draw);
    return;
  }

  // physics
  player.dy += player.gravity;
  player.y += player.dy;

  if (player.y + player.size >= ground) {
    player.y = ground - player.size;
    player.dy = 0;
    player.grounded = true;
  }

  // rotation
  if (!player.grounded) player.rotation += 0.1;
  else player.rotation = 0;

  drawPlayer();

  // difficulty
  score++;
  if (score % 500 === 0) speed += 0.5;

  // spawn
  spawnTimer++;
  if (spawnTimer > 70) {
    spawnObstacle();
    spawnTimer = 0;
  }

  // obstacles
  obstacles.forEach((o, i) => {
    o.x -= speed;

    ctx.fillStyle = "red";
    ctx.beginPath();
    ctx.moveTo(o.x, o.y + o.h);
    ctx.lineTo(o.x + o.w/2, o.y);
    ctx.lineTo(o.x + o.w, o.y + o.h);
    ctx.fill();

    if (collide(player, o)) {
      running = false;
    }

    if (o.x + o.w < 0) {
      obstacles.splice(i, 1);
    }
  });

  // score
  ctx.fillStyle = "white";
  ctx.font = "20px Arial";
  ctx.fillText("Score: " + score, 20, 30);

  requestAnimationFrame(draw);
}

draw();