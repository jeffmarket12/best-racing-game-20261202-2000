import { CONFIG } from './config.js';

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  clear() {
    this.ctx.fillStyle = CONFIG.grassColor;
    this.ctx.fillRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
  }

  drawWorld(world) {
    const ctx = this.ctx;

    // Grass runoff details & grandstands
    ctx.fillStyle = "#166534";
    ctx.fillRect(120, 120, 280, 160);
    ctx.fillRect(780, 380, 260, 220);

    // Track asphalt
    ctx.lineWidth = CONFIG.trackWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = CONFIG.asphaltColor;

    ctx.beginPath();
    world.trackPoints.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.stroke();

    // Red/white curbs
    ctx.lineWidth = CONFIG.trackWidth + 12;
    ctx.strokeStyle = CONFIG.curbRed;
    ctx.setLineDash([22, 22]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Start/finish checkered line & gantry
    const p0 = world.trackPoints[0];
    const p1 = world.trackPoints[1];
    ctx.save();
    ctx.translate(p0.x, p0.y);
    const angle = Math.atan2(p1.y - p0.y, p1.x - p0.x) + Math.PI / 2;
    ctx.rotate(angle);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-CONFIG.trackWidth / 2, -6, CONFIG.trackWidth, 12);
    ctx.fillStyle = "#000000";
    for (let i = -CONFIG.trackWidth / 2; i < CONFIG.trackWidth / 2; i += 20) {
      ctx.fillRect(i, -6, 10, 12);
    }
    ctx.restore();

    // Draw cars
    world.cars.forEach(car => this.drawCar(car));
  }

  drawCar(car) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle);

    ctx.fillStyle = car.color;
    if (car.silhouette === 'f1') {
      ctx.fillRect(-22, -10, 44, 20);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-15, -14, 8, 28);
      ctx.fillRect(10, -16, 12, 32);
    } else if (car.silhouette === 'gt') {
      ctx.fillRect(-20, -12, 40, 24);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(-5, -10, 18, 20);
    } else if (car.silhouette === 'muscle') {
      ctx.fillRect(-24, -14, 48, 28);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-8, -12, 20, 24);
    } else if (car.silhouette === 'buggy') {
      ctx.fillRect(-18, -10, 36, 20);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
    } else if (car.silhouette === 'wedge') {
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(-20, -12);
      ctx.lineTo(-20, 12);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(-18, -11, 36, 22);
    }

    // Wheels
    ctx.fillStyle = "#000000";
    ctx.fillRect(-14, -16, 10, 6);
    ctx.fillRect(-14, 10, 10, 6);
    ctx.fillRect(6, -16, 10, 6);
    ctx.fillRect(6, 10, 10, 6);

    ctx.restore();
  }

  drawHUD(player, world, raceTime, countdownState) {
    const ctx = this.ctx;
    ctx.save();
    ctx.font = "bold 20px monospace";
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(0,0,0,0.8)";
    ctx.shadowBlur = 6;

    ctx.fillText(`LAP ${Math.min(player.lap, CONFIG.laps)}/${CONFIG.laps}`, 30, 40);
    const speedKmh = Math.round(Math.abs(player.speed) * 22);
    ctx.fillText(`SPEED ${speedKmh} KM/H`, 30, 75);

    const rank = world.cars.findIndex(c => c.id === player.id) + 1;
    const suffix = rank === 1 ? 'ST' : rank === 2 ? 'ND' : rank === 3 ? 'RD' : 'TH';
    ctx.fillText(`POS ${rank}${suffix}/${world.cars.length}`, 30, 110);

    const mins = Math.floor(raceTime / 60);
    const secs = (raceTime % 60).toFixed(1).padStart(4, '0');
    ctx.fillText(`TIME ${mins}:${secs}`, ctx.canvas.width - 200, 40);

    this.drawMinimap(world);

    if (countdownState > 0) {
      ctx.font = "bold 64px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = countdownState === 4 ? "#10b981" : "#f59e0b";
      const text = countdownState === 4 ? "GO!" : countdownState;
      ctx.fillText(text, ctx.canvas.width / 2, ctx.canvas.height / 2);
    }

    ctx.restore();
  }

  drawMinimap(world) {
    const ctx = this.ctx;
    const mapX = ctx.canvas.width - 180;
    const mapY = ctx.canvas.height - 180;
    const mapW = 150;
    const mapH = 150;

    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.fillRect(mapX, mapY, mapW, mapH);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    ctx.strokeRect(mapX, mapY, mapW, mapH);

    const scaleX = mapW / 1200;
    const scaleY = mapH / 800;

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    world.trackPoints.forEach((p, idx) => {
      const mx = mapX + p.x * scaleX;
      const my = mapY + p.y * scaleY;
      if (idx === 0) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    });
    ctx.closePath();
    ctx.stroke();

    world.cars.forEach(car => {
      ctx.fillStyle = car.isPlayer ? "#38bdf8" : "#ef4444";
      ctx.beginPath();
      ctx.arc(mapX + car.x * scaleX, mapY + car.y * scaleY, car.isPlayer ? 4 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  drawResults(player, world) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.95)";
    ctx.fillRect(200, 100, ctx.canvas.width - 400, ctx.canvas.height - 200);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 4;
    ctx.strokeRect(200, 100, ctx.canvas.width - 400, ctx.canvas.height - 200);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 36px monospace";
    ctx.textAlign = "center";
    ctx.fillText("RACE RESULTS", ctx.canvas.width / 2, 170);

    const rank = world.cars.findIndex(c => c.id === player.id) + 1;
    ctx.font = "bold 24px monospace";
    ctx.fillText(`FINAL POSITION: ${rank} / ${world.cars.length}`, ctx.canvas.width / 2, 230);
    ctx.fillText(`TOTAL TIME: ${player.finishTime.toFixed(2)}s`, ctx.canvas.width / 2, 280);
    ctx.fillText(`BEST LAP: ${player.bestLap.toFixed(2)}s`, ctx.canvas.width / 2, 330);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "18px monospace";
    ctx.fillText("PRESS 'R' TO RESTART", ctx.canvas.width / 2, 420);

    ctx.restore();
  }
}
