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

let pulseEffects = [];
const PULSE_RANGE = 95;
let pulseCooldown = 0;
let activationCount = 0;
let rhythmClock = 0;
let reversalBannerTimer = 0;

function reverseConveyors() {
  for (const p of platforms) {
    if (p.type === "conveyor") {
      p.dir *= -1;
    }
  }
  reversalBannerTimer = 2.0;
}

function triggerPulse() {
  if (pulseCooldown > 0) return;
  pulseCooldown = currentLevelNum === 2 ? 0.25 : 0.2;

  const px = player.x + player.w / 2;
  const py = player.y + player.h / 2;

  pulseEffects.push({ x: px, y: py, r: 10, maxR: PULSE_RANGE, alpha: 0.9 });

  for (const s of solenoids) {
    if (s.active) continue;
    const sx = s.x + s.w / 2;
    const sy = s.y + s.h / 2;
    const dist = Math.hypot(px - sx, py - sy);
    if (dist <= PULSE_RANGE) {
      s.active = true;
      s.pulseTimer = 0.6;
      activationCount += 1;
      if (s.lockId) unlockLinkedPinLock(s.lockId);
      if (currentLevelNum === 2 && activationCount % 3 === 0) {
        reverseConveyors();
      }
      pulseEffects.push({ x: sx, y: sy, r: 8, maxR: 70, alpha: 1, color: "#48f0a0" });
    }
  }
}

function drawPulseEffects(dt) {
  rhythmClock += dt;
  if (pulseCooldown > 0) pulseCooldown = Math.max(0, pulseCooldown - dt);

  for (const s of solenoids) {
    if (!s.active && currentLevelNum === 2) {
      const beat = 0.5 + 0.5 * Math.sin(rhythmClock * 7.5);
      ctx.save();
      ctx.strokeStyle = `rgba(72, 224, 232, ${0.25 + beat * 0.45})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(s.x + s.w / 2, s.y + s.h / 2, 24 + beat * 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  for (let i = pulseEffects.length - 1; i >= 0; i--) {
    const p = pulseEffects[i];
    p.r += 220 * dt;
    p.alpha -= 2.1 * dt;
    if (p.alpha <= 0 || p.r >= p.maxR) {
      pulseEffects.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.strokeStyle = p.color || "#48e0e8";
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

window.addEventListener("keydown", (e) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(e.code)) {
    e.preventDefault();
  }
  if (!e.repeat && (e.code === "KeyP" || e.code === "Escape")) {
    togglePause();
  }
  if (!e.repeat && e.code === "KeyR" && gameState !== "menu") {
    restartCurrentLevel();
  }
  if (!e.repeat && (e.code === "KeyE" || e.code === "KeyF" || e.code === "ShiftLeft" || e.code === "ShiftRight")) {
    if (gameState === "playing") triggerPulse();
  }
  keys.add(e.code);
});

window.addEventListener("keyup", (e) => {
  keys.delete(e.code);
});

const GRAVITY = 1150;
const JUMP_FORCE = -490;

const LEVELS = {
  1: {
    name: "Level 1 – Guided Starter",
    skyTop: "#1c3f4d",
    skyMid: "#32666e",
    skyBot: "#5c8c85",
    spawn: { x: 60, y: 410 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 140, y: 400, w: 145, h: 24 },
      { x: 330, y: 345, w: 110, h: 22 },
      { x: 480, y: 295, w: 165, h: 24 },
      { x: 310, y: 235, w: 120, h: 22 },
      { x: 690, y: 245, w: 230, h: 26 }
    ],
    solenoids: [
      { id: "S1", x: 195, y: 352, w: 34, h: 48, active: false, pulseTimer: 0, lockId: "L1" },
      { id: "S2", x: 540, y: 247, w: 34, h: 48, active: false, pulseTimer: 0, lockId: "L2" },
      { id: "S3", x: 350, y: 187, w: 34, h: 48, active: false, pulseTimer: 0, lockId: "L3" }
    ],
    pinLocks: [
      { id: "L1", x: 472, y: 207, w: 18, h: 88, unlocked: false, openOffset: 0 },
      { id: "L2", x: 682, y: 157, w: 18, h: 88, unlocked: false, openOffset: 0 },
      { id: "L3", x: 800, y: 157, w: 18, h: 88, unlocked: false, openOffset: 0 }
    ],
    exit: { x: 850, y: 181, w: 46, h: 64 }
  },
  2: {
    name: "Level 2 – Advanced Challenge",
    skyTop: "#11222c",
    skyMid: "#1e3e4b",
    skyBot: "#356066",
    spawn: { x: 48, y: 410 },
    platforms: [
      { x: 0, y: 470, w: 220, h: 70 },
      { x: 260, y: 425, w: 150, h: 22, type: "conveyor", dir: 1, speed: 95 },
      { x: 460, y: 380, w: 150, h: 22, type: "conveyor", dir: -1, speed: 95 },
      { x: 660, y: 335, w: 170, h: 22 },
      { x: 470, y: 265, w: 160, h: 22, type: "conveyor", dir: 1, speed: 105 },
      { x: 240, y: 225, w: 160, h: 22 },
      { x: 60, y: 180, w: 140, h: 22 },
      { x: 700, y: 180, w: 220, h: 26 }
    ],
    solenoids: [
      { id: "S1", x: 315, y: 377, w: 34, h: 48, active: false, pulseTimer: 0, lockId: "L1" },
      { id: "S2", x: 725, y: 287, w: 34, h: 48, active: false, pulseTimer: 0, lockId: "L2" },
      { id: "S3", x: 530, y: 217, w: 34, h: 48, active: false, pulseTimer: 0, lockId: "L3" },
      { id: "S4", x: 300, y: 177, w: 34, h: 48, active: false, pulseTimer: 0, lockId: "L4" },
      { id: "S5", x: 112, y: 132, w: 34, h: 48, active: false, pulseTimer: 0, lockId: "L5" }
    ],
    pinLocks: [
      { id: "L1", x: 590, y: 292, w: 18, h: 88, unlocked: false, openOffset: 0 },
      { id: "L2", x: 472, y: 177, w: 18, h: 88, unlocked: false, openOffset: 0 },
      { id: "L3", x: 242, y: 137, w: 18, h: 88, unlocked: false, openOffset: 0 },
      { id: "L4", x: 702, y: 92, w: 18, h: 88, unlocked: false, openOffset: 0 },
      { id: "L5", x: 775, y: 92, w: 18, h: 88, unlocked: false, openOffset: 0 }
    ],
    exit: { x: 845, y: 116, w: 46, h: 64 }
  }
};

let currentLevelNum = 1;
let currentLevel = LEVELS[1];
let platforms = [];
let solenoids = [];
let pinLocks = [];

function loadLevel(num) {
  currentLevelNum = num;
  const tpl = LEVELS[num];
  currentLevel = tpl;
  platforms = tpl.platforms.map((p) => ({ ...p }));
  solenoids = tpl.solenoids.map((s) => ({ ...s, active: false, pulseTimer: 0 }));
  pinLocks = tpl.pinLocks.map((l) => ({ ...l, unlocked: false, openOffset: 0 }));
  player.x = tpl.spawn.x;
  player.y = tpl.spawn.y;
  player.vx = 0;
  player.vy = 0;
  player.onGround = false;
  pulseEffects = [];
  activationCount = 0;
  pulseCooldown = 0;
  reversalBannerTimer = 0;
  waterLevelY = currentLevelNum === 2 ? 515 : 518;
}

loadLevel(1);

function getLockProgress() {
  const total = pinLocks.length;
  const unlocked = pinLocks.filter((l) => l.unlocked).length;
  return { unlocked, total, complete: total > 0 && unlocked === total };
}

const victoryOverlay = document.getElementById("victory-overlay");
const victoryTitle = document.getElementById("victory-title");
const victoryMessage = document.getElementById("victory-message");
const btnNextLevel = document.getElementById("btn-next-level");
const btnVictoryRestart = document.getElementById("btn-victory-restart");

const startOverlay = document.getElementById("start-overlay");
const pauseOverlay = document.getElementById("pause-overlay");
const btnStart = document.getElementById("btn-start");
const btnPause = document.getElementById("btn-pause");
const btnResume = document.getElementById("btn-resume");
const btnRestart = document.getElementById("btn-restart");
const btnPauseRestart = document.getElementById("btn-pause-restart");
const hudLevel = document.getElementById("hud-level");
const hudLocks = document.getElementById("hud-locks");
const hudActivations = document.getElementById("hud-activations");
const hudWater = document.getElementById("hud-water");

let gameState = "menu";

function startGame() {
  startOverlay.classList.add("hidden");
  pauseOverlay.classList.add("hidden");
  victoryOverlay.classList.add("hidden");
  loadLevel(1);
  gameState = "playing";
}

function togglePause() {
  if (gameState === "playing") {
    gameState = "paused";
    pauseOverlay.classList.remove("hidden");
    btnPause.textContent = "Resume";
  } else if (gameState === "paused") {
    gameState = "playing";
    pauseOverlay.classList.add("hidden");
    btnPause.textContent = "Pause";
  }
}

function restartCurrentLevel() {
  pauseOverlay.classList.add("hidden");
  victoryOverlay.classList.add("hidden");
  btnPause.textContent = "Pause";
  btnNextLevel.classList.remove("hidden");
  loadLevel(currentLevelNum);
  gameState = "playing";
}

btnStart.addEventListener("click", startGame);
btnPause.addEventListener("click", togglePause);
btnResume.addEventListener("click", togglePause);
btnRestart.addEventListener("click", restartCurrentLevel);
btnPauseRestart.addEventListener("click", restartCurrentLevel);

function updateHUD() {
  const prog = getLockProgress();
  hudLevel.textContent = currentLevelNum;
  hudLocks.textContent = `${prog.unlocked}/${prog.total}`;
  hudActivations.textContent = activationCount;
  const waterPct =
    currentLevelNum === 2
      ? Math.round(Math.max(0, Math.min(100, ((515 - waterLevelY) / (515 - 150)) * 100)))
      : 0;
  hudWater.textContent = `${waterPct}%`;
}

function checkExitReached() {
  const exit = currentLevel.exit;
  if (!exit || !getLockProgress().complete) return;
  if (rectsOverlap(player, exit)) {
    gameState = "victory";
    if (currentLevelNum === 1) {
      victoryTitle.textContent = "Level 1 Complete!";
      victoryMessage.textContent = "All pin-locks opened. Ready for the rising monsoon challenge?";
      btnNextLevel.textContent = "Play Level 2";
      btnNextLevel.classList.remove("hidden");
    } else {
      victoryTitle.textContent = "Monsoon Mastered!";
      victoryMessage.textContent = "You cleared both levels before the monsoon runoff overflowed!";
      btnNextLevel.textContent = "Play Again";
      btnNextLevel.classList.remove("hidden");
    }
    victoryOverlay.classList.remove("hidden");
  }
}

btnNextLevel.addEventListener("click", () => {
  victoryOverlay.classList.add("hidden");
  btnNextLevel.classList.remove("hidden");
  if (currentLevelNum === 1) {
    loadLevel(2);
  } else {
    loadLevel(1);
  }
  gameState = "playing";
});

btnVictoryRestart.addEventListener("click", () => {
  victoryOverlay.classList.add("hidden");
  btnNextLevel.classList.remove("hidden");
  loadLevel(currentLevelNum);
  gameState = "playing";
});

let waterLevelY = 515;
let waterTime = 0;

function checkWaterCollision() {
  if (currentLevelNum === 2 && player.y + player.h > waterLevelY + 6) {
    triggerGameOver("Swept away by rising monsoon runoff!");
  }
}

function triggerGameOver(reason) {
  if (gameState === "gameover") return;
  gameState = "gameover";
  victoryTitle.textContent = "Runoff Overflow!";
  victoryMessage.textContent = reason;
  btnNextLevel.classList.add("hidden");
  victoryOverlay.classList.remove("hidden");
}

function updateWater(dt) {
  if (currentLevelNum === 2 && gameState === "playing") {
    waterLevelY = Math.max(150, waterLevelY - 8.5 * dt);
  }
}

function drawWaterIndicator() {
  if (currentLevelNum !== 2) return;
  const maxRise = 515 - 150;
  const pct = Math.max(0, Math.min(1, (515 - waterLevelY) / maxRise));
  const barW = 14;
  const barH = 120;
  const bx = GAME_WIDTH - 28;
  const by = 60;

  ctx.save();
  ctx.fillStyle = "rgba(11, 28, 34, 0.8)";
  ctx.fillRect(bx, by, barW, barH);
  ctx.fillStyle = pct > 0.7 ? "#ff6b6b" : "#2ca8c8";
  const fillH = Math.round(barH * pct);
  ctx.fillRect(bx, by + (barH - fillH), barW, fillH);
  ctx.strokeStyle = "rgba(229, 184, 75, 0.7)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(bx, by, barW, barH);
  ctx.fillStyle = "#eef7f4";
  ctx.font = "600 10px 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("H₂O", bx + barW / 2, by - 6);
  ctx.restore();
}

function drawWater(dt) {
  waterTime += dt;
  const grad = ctx.createLinearGradient(0, waterLevelY, 0, GAME_HEIGHT);
  grad.addColorStop(0, "rgba(44, 168, 200, 0.68)");
  grad.addColorStop(1, "rgba(14, 62, 86, 0.92)");

  ctx.save();
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, GAME_HEIGHT);
  for (let x = 0; x <= GAME_WIDTH; x += 24) {
    const wave =
      Math.sin(x * 0.02 + waterTime * 3.2) * 4 +
      Math.cos(x * 0.045 - waterTime * 2.1) * 2;
    ctx.lineTo(x, waterLevelY + wave);
  }
  ctx.lineTo(GAME_WIDTH, GAME_HEIGHT);
  ctx.closePath();
  ctx.fill();

  // Foam highlight crest
  ctx.strokeStyle = "rgba(215, 248, 255, 0.65)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= GAME_WIDTH; x += 24) {
    const wave =
      Math.sin(x * 0.02 + waterTime * 3.2) * 4 +
      Math.cos(x * 0.045 - waterTime * 2.1) * 2;
    if (x === 0) ctx.moveTo(x, waterLevelY + wave);
    else ctx.lineTo(x, waterLevelY + wave);
  }
  ctx.stroke();
  ctx.restore();
}

function drawExitGate(time) {
  const exit = currentLevel.exit;
  if (!exit) return;
  const open = getLockProgress().complete;

  ctx.save();
  // Stone arch frame
  ctx.fillStyle = "#2b3b3d";
  ctx.fillRect(exit.x - 6, exit.y - 8, exit.w + 12, exit.h + 8);

  // Portal interior
  if (open) {
    const pulse = 0.65 + 0.35 * Math.sin(time * 0.006);
    ctx.fillStyle = `rgba(72, 240, 160, ${pulse})`;
  } else {
    ctx.fillStyle = "#3f2e2e";
  }
  ctx.fillRect(exit.x, exit.y, exit.w, exit.h);

  // Label
  ctx.font = "700 11px 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = open ? "#eafff3" : "#e5b84b";
  ctx.fillText(open ? "EXIT OPEN" : "LOCKED", exit.x + exit.w / 2, exit.y - 14);
  ctx.restore();
}

function drawProgressBadge() {
  const prog = getLockProgress();
  ctx.save();
  ctx.fillStyle = "rgba(11, 28, 34, 0.78)";
  ctx.fillRect(16, 16, 175, 34);
  ctx.strokeStyle = prog.complete ? "#48f0a0" : "rgba(229, 184, 75, 0.6)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(16, 16, 175, 34);
  ctx.fillStyle = prog.complete ? "#48f0a0" : "#e5b84b";
  ctx.font = "600 14px 'Segoe UI', sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`Locks: ${prog.unlocked} / ${prog.total}`, 28, 38);
  ctx.restore();
}

function unlockLinkedPinLock(lockId) {
  const lock = pinLocks.find((l) => l.id === lockId);
  if (lock) lock.unlocked = true;
}

function drawTutorialHints() {
  if (currentLevelNum !== 1) return;
  const hints = [
    { x: 105, y: 345, text: "A / D or ← / → to move" },
    { x: 105, y: 365, text: "W / ↑ / Space to jump" },
    { x: 212, y: 318, text: "Press E / F near solenoid to pulse!" }
  ];
  ctx.save();
  ctx.font = "600 13px 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  for (const h of hints) {
    const pad = 8;
    const width = ctx.measureText(h.text).width + pad * 2;
    ctx.fillStyle = "rgba(11, 28, 34, 0.72)";
    ctx.fillRect(h.x - width / 2, h.y - 14, width, 20);
    ctx.strokeStyle = "rgba(229, 184, 75, 0.55)";
    ctx.lineWidth = 1;
    ctx.strokeRect(h.x - width / 2, h.y - 14, width, 20);
    ctx.fillStyle = "#eef7f4";
    ctx.fillText(h.text, h.x, h.y);
  }
  ctx.restore();
}

function drawPinLocks(dt) {
  for (const lock of pinLocks) {
    if (lock.unlocked && lock.openOffset < lock.h - 10) {
      lock.openOffset = Math.min(lock.h - 10, lock.openOffset + 120 * dt);
    }
    const drawY = lock.y - lock.openOffset;
    const drawH = Math.max(10, lock.h - lock.openOffset);

    // Sluice gate bar
    ctx.fillStyle = lock.unlocked ? "#48b878" : "#c85648";
    ctx.fillRect(lock.x, drawY, lock.w, drawH);
    ctx.strokeStyle = "#1b282b";
    ctx.lineWidth = 2;
    ctx.strokeRect(lock.x, drawY, lock.w, drawH);

    // Brass pin indicator
    ctx.fillStyle = lock.unlocked ? "#b8ffcf" : "#e5b84b";
    ctx.beginPath();
    ctx.arc(lock.x + lock.w / 2, drawY + 12, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSolenoids(dt) {
  for (const s of solenoids) {
    if (s.pulseTimer > 0) s.pulseTimer = Math.max(0, s.pulseTimer - dt);

    // Circuit tether line to linked pin-lock
    if (s.lockId) {
      const lock = pinLocks.find((l) => l.id === s.lockId);
      if (lock) {
        ctx.save();
        ctx.strokeStyle = s.active ? "rgba(72, 240, 160, 0.5)" : "rgba(229, 184, 75, 0.25)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(s.x + s.w / 2, s.y + s.h / 2);
        ctx.lineTo(lock.x + lock.w / 2, lock.y + lock.h / 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Proximity prompt glow when player is in pulse range
    const distToPlayer = Math.hypot(
      player.x + player.w / 2 - (s.x + s.w / 2),
      player.y + player.h / 2 - (s.y + s.h / 2)
    );
    if (!s.active && distToPlayer <= PULSE_RANGE) {
      ctx.save();
      ctx.strokeStyle = "rgba(72, 240, 160, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(s.x + s.w / 2, s.y + s.h / 2, 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#eafff3";
      ctx.font = "700 11px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("[E] PULSE", s.x + s.w / 2, s.y - 14);
      ctx.restore();
    }

    // Pedestal base
    ctx.fillStyle = "#2b393d";
    ctx.fillRect(s.x - 4, s.y + s.h - 10, s.w + 8, 10);

    // Brass coil body
    ctx.fillStyle = s.active ? "#e5b84b" : "#9c7b38";
    ctx.fillRect(s.x, s.y + 12, s.w, s.h - 22);

    // Copper windings
    ctx.strokeStyle = s.active ? "#fff2c2" : "#61471e";
    ctx.lineWidth = 2;
    for (let wy = s.y + 16; wy < s.y + s.h - 12; wy += 6) {
      ctx.beginPath();
      ctx.moveTo(s.x + 2, wy);
      ctx.lineTo(s.x + s.w - 2, wy);
      ctx.stroke();
    }

    // Plunger rod
    const plungerLift = s.active ? 8 : 0;
    ctx.fillStyle = "#c9d6d8";
    ctx.fillRect(s.x + s.w / 2 - 4, s.y - plungerLift, 8, 14 + plungerLift);

    // Status cap lamp
    ctx.fillStyle = s.active ? "#48f0a0" : "#ff6b6b";
    ctx.beginPath();
    ctx.arc(s.x + s.w / 2, s.y - plungerLift, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

let activeConveyor = null;

function resolvePlatformCollisions() {
  player.onGround = false;
  activeConveyor = null;
  for (const p of platforms) {
    if (!rectsOverlap(player, p)) continue;

    const overlapLeft = player.x + player.w - p.x;
    const overlapRight = p.x + p.w - player.x;
    const overlapTop = player.y + player.h - p.y;
    const overlapBottom = p.y + p.h - player.y;

    const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);
    if (minOverlap === overlapTop && player.vy >= 0) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.onGround = true;
      if (p.type === "conveyor") activeConveyor = p;
    } else if (minOverlap === overlapBottom && player.vy < 0) {
      player.y = p.y + p.h;
      player.vy = 0;
    } else if (minOverlap === overlapLeft) {
      player.x = p.x - player.w;
    } else if (minOverlap === overlapRight) {
      player.x = p.x + p.w;
    }
  }
}

function drawPlatforms() {
  for (const p of platforms) {
    if (p.type === "conveyor") {
      // Conveyor frame
      ctx.fillStyle = "#2b3840";
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = "#e5b84b";
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.w, p.h);

      // Animated directional chevrons
      const offset = ((rhythmClock * 42 * p.dir) % 24 + 24) % 24;
      ctx.strokeStyle = "rgba(72, 224, 232, 0.85)";
      ctx.lineWidth = 2;
      for (let cx = p.x + offset; cx < p.x + p.w - 8; cx += 24) {
        ctx.beginPath();
        if (p.dir > 0) {
          ctx.moveTo(cx - 4, p.y + 6);
          ctx.lineTo(cx + 4, p.y + p.h / 2);
          ctx.lineTo(cx - 4, p.y + p.h - 6);
        } else {
          ctx.moveTo(cx + 4, p.y + 6);
          ctx.lineTo(cx - 4, p.y + p.h / 2);
          ctx.lineTo(cx + 4, p.y + p.h - 6);
        }
        ctx.stroke();
      }
      continue;
    }

    // Stone terrace base
    ctx.fillStyle = "#485956";
    ctx.fillRect(p.x, p.y, p.w, p.h);

    // Grassy paddy lip on top
    ctx.fillStyle = "#5cb36f";
    ctx.fillRect(p.x, p.y, p.w, Math.min(7, p.h));

    // Rim highlight
    ctx.strokeStyle = "#2b3b38";
    ctx.lineWidth = 2;
    ctx.strokeRect(p.x, p.y, p.w, p.h);
  }
}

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
  if (activeConveyor) {
    player.x += activeConveyor.dir * activeConveyor.speed * dt;
  }
  player.y += player.vy * dt;

  if (player.x < 0) player.x = 0;
  if (player.x + player.w > GAME_WIDTH) player.x = GAME_WIDTH - player.w;

  resolvePlatformCollisions();

  if (player.y > GAME_HEIGHT + 40) {
    player.x = 80;
    player.y = 380;
    player.vy = 0;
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
  sky.addColorStop(0, currentLevel.skyTop || "#1c3f4d");
  sky.addColorStop(0.5, currentLevel.skyMid || "#32666e");
  sky.addColorStop(1, currentLevel.skyBot || "#5c8c85");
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
  drawPlatforms();
  drawExitGate(timestamp);
  drawPinLocks(dt);
  drawSolenoids(dt);
  drawTutorialHints();
  drawPulseEffects(dt);
  if (gameState === "playing") {
    updatePlayer(dt);
    checkExitReached();
    checkWaterCollision();
  }
  drawPlayer();
  if (reversalBannerTimer > 0) {
    reversalBannerTimer = Math.max(0, reversalBannerTimer - dt);
    ctx.save();
    ctx.fillStyle = "rgba(229, 184, 75, 0.92)";
    ctx.fillRect(GAME_WIDTH / 2 - 145, 16, 290, 32);
    ctx.fillStyle = "#102026";
    ctx.font = "700 13px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CONVEYORS REVERSED (3rd Activation)!", GAME_WIDTH / 2, 37);
    ctx.restore();
  }

  updateWater(dt);
  drawWater(dt);
  drawWaterIndicator();
  drawProgressBadge();
  updateHUD();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
