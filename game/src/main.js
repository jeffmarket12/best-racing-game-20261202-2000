import { World } from './world.js';
import { Renderer } from './render.js';
import { InputHandler } from './input.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const urlParams = new URLSearchParams(window.location.search);
const shotMode = urlParams.get('shot');
const seedParam = parseInt(urlParams.get('seed')) || 1;

const input = new InputHandler();
const world = new World(seedParam, shotMode);
const renderer = new Renderer(ctx);

let raceTime = shotMode ? 45.0 : 0;
let countdown = shotMode ? 0 : 3.9;
let isPaused = false;

function update(dt) {
  if (input.pause) isPaused = !isPaused;
  if (isPaused && !shotMode) return;

  if (countdown > 0 && !shotMode) {
    countdown -= dt;
    return;
  }

  if (input.restart || (world.cars[0].finished && input.keys['r'])) {
    window.location.reload();
  }

  raceTime += dt;
  world.update(input, dt, raceTime);
}

function render() {
  renderer.clear();
  renderer.drawWorld(world);
  
  const player = world.cars.find(c => c.isPlayer);
  const countdownState = countdown > 0 ? Math.ceil(countdown) : 0;
  
  if (shotMode === 'start') {
    ctx.fillStyle = "rgba(15, 23, 42, 0.75)";
    ctx.fillRect(100, 60, canvas.width - 200, 160);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.strokeRect(100, 60, canvas.width - 200, 160);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 32px monospace";
    ctx.textAlign = "center";
    ctx.fillText("EMBER CIRCUIT", canvas.width / 2, 110);
    ctx.font = "bold 16px monospace";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("PRESS ARROWS / WASD TO DRIVE | PRESS ANY KEY TO START", canvas.width / 2, 165);
  } else {
    renderer.drawHUD(player, world, raceTime, countdownState);
    if (player.finished || shotMode === 'finish') {
      renderer.drawResults(player, world);
    }
  }
}

let lastTime = performance.now();
function gameLoop(now) {
  const dt = (now - lastTime) / 1000;
  lastTime = now;

  update(Math.min(dt, 0.1));
  render();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
