// G1701 - Monsoon Solenoid
const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = canvas.width;
const GAME_HEIGHT = canvas.height;

const rainDrops = Array.from({ length: 85 }, () => ({
  x: Math.random() * GAME_WIDTH,
  y: Math.random() * GAME_HEIGHT,
  len: 10 + Math.random() * 14,
  speed: 280 + Math.random() * 180
}));

let lastTime = 0;

const player = {
  x: 80,
  y: 380,
  w: 28,
  h: 42,
  vx: 0,
  vy: 0,
  speed: 240,
  facing: 1,
  onGround: false
};

const keys = new Set();

window.addEventListener("keydown", (e) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(e.code)) {
    e.preventDefault();
  }
  keys.add(e.code);
});

window.addEventListener("keyup", (e) => {
  keys.delete(e.code);
});

const GRAVITY = 1150;
const JUMP_FORCE = -490;
const GROUND_Y = 470;

function updatePlayer(dt) {
  let moveDir = 0;
  if (keys.has("ArrowLeft") || keys.has("KeyA")) moveDir -= 1;
  if (keys.has("ArrowRight") || keys.has("KeyD")) moveDir += 1;

  player.vx = moveDir * player.speed;
  if (moveDir !== 0) player.facing = moveDir;

  const jumpPressed = keys.has("ArrowUp") || keys.has("KeyW") || keys.has("Space");
  if (jumpPressed && player.onGround) {
    player.vy = JUMP_FORCE;
    player.onGround = false;
  }

  player.vy += GRAVITY * dt;
  player.x += player.vx * dt;
  player.y += player.vy * dt;

  if (player.x < 0) player.x = 0;
  if (player.x + player.w > GAME_WIDTH) player.x = GAME_WIDTH - player.w;

  if (player.y + player.h >= GROUND_Y) {
    player.y = GROUND_Y - player.h;
    player.vy = 0;
    player.onGround = true;
  }
}

function drawPlayer() {
  const { x, y, w, h, facing } = player;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(facing, 1);

  // Legs
  ctx.fillStyle = "#1d2b30";
  ctx.fillRect(-8, 10, 6, 11);
  ctx.fillRect(2, 10, 6, 11);

  // Raincoat body
  ctx.fillStyle = "#e5a93c";
  ctx.beginPath();
  ctx.moveTo(-10, -8);
  ctx.lineTo(10, -8);
  ctx.lineTo(13, 12);
  ctx.lineTo(-13, 12);
  ctx.closePath();
  ctx.fill();

  // Glowing pulse satchel
  ctx.fillStyle = "#48e0e8";
  ctx.fillRect(-13, -1, 6, 9);

  // Head
  ctx.fillStyle = "#f2cfa6";
  ctx.beginPath();
  ctx.arc(0, -11, 7, 0, Math.PI * 2);
  ctx.fill();

  // Bamboo conical hat
  ctx.fillStyle = "#c9a66b";
  ctx.beginPath();
  ctx.moveTo(-16, -13);
  ctx.lineTo(0, -25);
  ctx.lineTo(16, -13);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#8a6835";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Eye
  ctx.fillStyle = "#1a2226";
  ctx.beginPath();
  ctx.arc(3, -11, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawEnvironment(dt) {
  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  sky.addColorStop(0, "#1c3f4d");
  sky.addColorStop(0.5, "#32666e");
  sky.addColorStop(1, "#5c8c85");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Soft monsoon glow behind clouds
  const mist = ctx.createRadialGradient(740, 110, 20, 740, 110, 240);
  mist.addColorStop(0, "rgba(220, 240, 232, 0.25)");
  mist.addColorStop(1, "rgba(220, 240, 232, 0)");
  ctx.fillStyle = mist;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Distant mountain ridges
  ctx.fillStyle = "#264e54";
  ctx.beginPath();
  ctx.moveTo(0, 320);
  ctx.lineTo(140, 200);
  ctx.lineTo(310, 270);
  ctx.lineTo(480, 175);
  ctx.lineTo(680, 260);
  ctx.lineTo(840, 190);
  ctx.lineTo(GAME_WIDTH, 250);
  ctx.lineTo(GAME_WIDTH, GAME_HEIGHT);
  ctx.lineTo(0, GAME_HEIGHT);
  ctx.closePath();
  ctx.fill();

  // Midground paddy terrace hills
  const terraces = [
    { y: 310, color: "#2d6a54", amp: 18 },
    { y: 360, color: "#367e5c", amp: 14 },
    { y: 415, color: "#3f8e60", amp: 10 }
  ];
  for (const t of terraces) {
    ctx.fillStyle = t.color;
    ctx.beginPath();
    ctx.moveTo(0, t.y);
    for (let x = 0; x <= GAME_WIDTH; x += 48) {
      const wave = Math.sin(x * 0.008 + t.y) * t.amp;
      ctx.lineTo(x, t.y + wave);
    }
    ctx.lineTo(GAME_WIDTH, GAME_HEIGHT);
    ctx.lineTo(0, GAME_HEIGHT);
    ctx.closePath();
    ctx.fill();

    // Terraced rim highlight
    ctx.strokeStyle = "rgba(170, 224, 180, 0.25)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= GAME_WIDTH; x += 48) {
      const wave = Math.sin(x * 0.008 + t.y) * t.amp;
      if (x === 0) ctx.moveTo(x, t.y + wave);
      else ctx.lineTo(x, t.y + wave);
    }
    ctx.stroke();
  }

  // Animated monsoon rain streaks
  ctx.strokeStyle = "rgba(210, 240, 248, 0.28)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (const d of rainDrops) {
    d.x -= d.speed * 0.18 * dt;
    d.y += d.speed * dt;
    if (d.y > GAME_HEIGHT) {
      d.y = -d.len;
      d.x = Math.random() * (GAME_WIDTH + 100);
    }
    ctx.moveTo(d.x, d.y);
    ctx.lineTo(d.x - 3, d.y + d.len);
  }
  ctx.stroke();
}

function gameLoop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.05) || 0.016;
  lastTime = timestamp;

  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  drawEnvironment(dt);
  updatePlayer(dt);
  drawPlayer();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
