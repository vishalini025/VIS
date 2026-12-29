// G1701 - Monsoon Solenoid
const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = canvas.width;
const GAME_HEIGHT = canvas.height;

function render() {
  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  ctx.fillStyle = "#16353f";
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  ctx.fillStyle = "#e5b84b";
  ctx.font = "600 28px 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("MONSOON SOLENOID", GAME_WIDTH / 2, GAME_HEIGHT / 2 - 8);
  ctx.fillStyle = "#9ebbc2";
  ctx.font = "15px 'Segoe UI', sans-serif";
  ctx.fillText("Canvas ready — 960 x 540", GAME_WIDTH / 2, GAME_HEIGHT / 2 + 22);
}

render();
