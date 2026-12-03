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
    ctx.fillStyle = "#047857";
    ctx.fillRect(130, 130, 260, 40);
    ctx.fillStyle = "#ffffff";
    for(let gx = 140; gx < 380; gx += 20) {
      ctx.fillRect(gx, 140, 10, 20);
    }

    ctx.fillStyle = "#166534";
    ctx.fillRect(780, 380, 260, 220);
    ctx.fillStyle = "#047857";
    ctx.fillRect(790, 390, 240, 50);
    ctx.fillStyle = "#f59e0b";
    for(let gx = 800; gx < 1010; gx += 35) {
      ctx.beginPath(); ctx.arc(gx, 415, 12, 0, Math.PI*2); ctx.fill();
    }

    // (a) Tyre-stack barriers at the 4 tightest corners
    const tyreCorners = [
      { x: 1050, y: 550 },
      { x: 950, y: 150 },
      { x: 250, y: 200 },
      { x: 180, y: 550 }
    ];
    tyreCorners.forEach(corner => {
      [[0,0], [15,10], [-10,12]].forEach(([ox, oy]) => {
        ctx.fillStyle = "#1e293b";
        ctx.beginPath(); ctx.arc(corner.x + ox, corner.y + oy, 8, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = "#64748b"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(corner.x + ox, corner.y + oy, 8, 0, Math.PI*2); ctx.stroke();
      });
    });

    // (b) Scattered trees on the grass away from the track
    const treePositions = [
      {x: 500, y: 400}, {x: 700, y: 450}, {x: 350, y: 500}, {x: 900, y: 450},
      {x: 600, y: 600}, {x: 300, y: 300}, {x: 1000, y: 350}, {x: 520, y: 120},
      {x: 880, y: 480}, {x: 80, y: 430}
    ];
    treePositions.forEach(t => {
      ctx.fillStyle = "#78350f";
      ctx.fillRect(t.x - 3, t.y - 3, 6, 6);
      ctx.fillStyle = "#15803d";
      ctx.beginPath(); ctx.arc(t.x, t.y - 6, 12, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = "#22c55e";
      ctx.beginPath(); ctx.arc(t.x - 3, t.y - 9, 7, 0, Math.PI*2); ctx.fill();
    });

    // Red curbs
    ctx.lineWidth = CONFIG.trackWidth + 16;
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = CONFIG.curbRed;
    ctx.setLineDash([26, 26]);
    ctx.beginPath();
    world.trackPoints.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);

    // White curbs (offset)
    ctx.lineWidth = CONFIG.trackWidth + 16;
    ctx.lineCap = 'butt';
    ctx.strokeStyle = CONFIG.curbWhite;
    ctx.setLineDash([26, 26]);
    ctx.lineDashOffset = 26;
    ctx.beginPath();
    world.trackPoints.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;

    // Track asphalt (clearly visible in the middle)
    ctx.lineWidth = CONFIG.trackWidth;
    ctx.lineCap = 'round';
    ctx.strokeStyle = CONFIG.asphaltColor;
    ctx.beginPath();
    world.trackPoints.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.stroke();

    // (c) Dashed white centre line along the asphalt
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(248, 250, 252, 0.55)";
    ctx.setLineDash([18, 22]);
    ctx.beginPath();
    world.trackPoints.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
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

    // (d) Start gantry posts and banner
    ctx.save();
    ctx.translate(p0.x, p0.y);
    ctx.rotate(angle);
    ctx.fillStyle = "#475569";
    ctx.fillRect(-CONFIG.trackWidth / 2 - 6, -35, 8, 70);
    ctx.fillRect(CONFIG.trackWidth / 2 - 2, -35, 8, 70);
    ctx.fillStyle = "#b91c1c";
    ctx.fillRect(-CONFIG.trackWidth / 2 - 10, -38, CONFIG.trackWidth + 20, 20);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "center";
    ctx.fillText("EMBER CIRCUIT", 0, -24);
    ctx.restore();

    // Draw skids
    if (world.skids && world.skids.length > 0) {
      world.skids.forEach(skid => {
        ctx.save();
        ctx.translate(skid.x, skid.y);
        ctx.rotate(skid.angle);
        ctx.strokeStyle = "rgba(0,0,0,0.35)";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-skid.len / 2, 0);
        ctx.lineTo(skid.len / 2, 0);
        ctx.stroke();
        ctx.restore();
      });
    }

    // Draw cars
    world.cars.forEach(car => this.drawCar(car));
  }

  drawCar(car) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle);

    if (car.isDrifting || car.speed > 6.0) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
      ctx.beginPath();
      ctx.arc(-22 - Math.random()*8, (Math.random()-0.5)*16, 10 + Math.random()*8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = car.color;
    if (car.silhouette === 'f1') {
      ctx.fillRect(-28, -13, 56, 26);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-18, -18, 10, 36);
      ctx.fillRect(12, -20, 16, 40);
    } else if (car.silhouette === 'gt') {
      ctx.fillRect(-26, -15, 52, 30);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(-6, -13, 24, 26);
    } else if (car.silhouette === 'muscle') {
      ctx.fillRect(-30, -18, 60, 36);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-10, -15, 26, 30);
    } else if (car.silhouette === 'buggy') {
      ctx.fillRect(-24, -13, 48, 26);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
    } else if (car.silhouette === 'wedge') {
      ctx.beginPath();
      ctx.moveTo(28, 0);
      ctx.lineTo(-26, -16);
      ctx.lineTo(-26, 16);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(-24, -14, 48, 28);
    }

    // Wheels
    ctx.fillStyle = "#000000";
    ctx.fillRect(-18, -20, 14, 8);
    ctx.fillRect(-18, 12, 14, 8);
    ctx.fillRect(8, -20, 14, 8);
    ctx.fillRect(8, 12, 14, 8);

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

    const bestLapStr = player.bestLap === 0 ? "BEST --.--" : `BEST ${player.bestLap.toFixed(1)}s`;
    ctx.fillText(bestLapStr, ctx.canvas.width - 200, 75);

    const barX = 30;
    const barY = 84;
    const barW = 180;
    const barH = 6;
    ctx.fillStyle = "rgba(15, 23, 42, 0.6)";
    ctx.fillRect(barX, barY, barW, barH);
    const speedRatio = Math.min(1, Math.abs(player.speed) / player.maxSpeed);
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(barX, barY, barW * speedRatio, barH);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, barH);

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
    ctx.font = "bold 22px monospace";
    ctx.fillText(`FINAL POSITION: ${rank} / ${world.cars.length}`, ctx.canvas.width / 2, 220);
    ctx.fillText(`TOTAL TIME: ${player.finishTime.toFixed(2)}s`, ctx.canvas.width / 2, 260);
    ctx.fillText(player.bestLap === 0 ? "BEST LAP: --.--" : `BEST LAP: ${player.bestLap.toFixed(2)}s`, ctx.canvas.width / 2, 300);

    // List top 3 finishers
    ctx.font = "16px monospace";
    const sortedCars = [...world.cars].sort((a, b) => a.finishTime - b.finishTime);
    sortedCars.slice(0, 3).forEach((c, idx) => {
      const lineStr = `${idx + 1}. ${c.name || (c.isPlayer ? "Player" : "AI " + c.id)} — ${c.finishTime.toFixed(2)}s`;
      ctx.fillStyle = c.isPlayer ? "#38bdf8" : "#cbd5e1";
      ctx.fillText(lineStr, ctx.canvas.width / 2, 345 + idx * 24);
    });

    ctx.fillStyle = "#38bdf8";
    ctx.font = "18px monospace";
    ctx.fillText("PRESS 'R' TO RESTART", ctx.canvas.width / 2, 435);

    ctx.restore();
  }
}
