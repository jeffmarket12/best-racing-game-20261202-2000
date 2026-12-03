import { RNG } from './random.js';
import { CONFIG } from './config.js';

export class World {
  constructor(seed = 1, shotMode = null) {
    this.rng = new RNG(seed);
    this.shotMode = shotMode;
    this.trackPoints = [
      {x: 400, y: 700}, {x: 800, y: 700}, {x: 1050, y: 550},
      {x: 1100, y: 300}, {x: 950, y: 150}, {x: 650, y: 150},
      {x: 450, y: 250}, {x: 250, y: 200}, {x: 150, y: 350},
      {x: 180, y: 550}, {x: 280, y: 680}
    ];
    this.cars = [];
    this.skids = [];
    this.particles = [];
    this.checkpointCount = this.trackPoints.length;
    this.initCars();
  }

  initCars() {
    const silhouettes = ['f1', 'gt', 'muscle', 'buggy', 'wedge', 'hatch'];
    const colors = ['#38bdf8', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
    const trackAngle = Math.atan2(this.trackPoints[1].y - this.trackPoints[0].y, this.trackPoints[1].x - this.trackPoints[0].x);
    
    // Player (spread grid)
    this.cars.push({
      id: 0,
      name: CONFIG.gameName,
      isPlayer: true,
      x: this.trackPoints[0].x - 60,
      y: this.trackPoints[0].y - 20,
      vx: 0, vy: 0,
      angle: trackAngle,
      targetNode: 1,
      speed: 0,
      maxSpeed: CONFIG.maxSpeed,
      accel: CONFIG.acceleration,
      steer: CONFIG.turnSpeed,
      color: colors[0],
      silhouette: silhouettes[0],
      lap: 1,
      checkpoint: 0,
      distance: 0,
      finished: false,
      finishTime: 0,
      bestLap: 0,
      lastLapTime: 0,
      lapStartTime: 0,
      drift: 0,
      skill: 1
    });

    // AI Opponents (spread grid)
    for (let i = 1; i <= CONFIG.aiCount; i++) {
      const offsetX = (i % 2 === 0 ? 1 : -1) * 55 - 40;
      const offsetY = Math.floor((i - 1) / 2) * 70 - 35;
      this.cars.push({
        id: i,
        name: `AI ${i}`,
        isPlayer: false,
        x: this.trackPoints[0].x + offsetX,
        y: this.trackPoints[0].y + offsetY,
        vx: 0, vy: 0,
        angle: trackAngle,
        speed: 0,
        maxSpeed: CONFIG.maxSpeed * (0.92 + this.rng.next() * 0.12),
        accel: CONFIG.acceleration * 0.95,
        steer: CONFIG.turnSpeed * 1.1,
        color: colors[i],
        silhouette: silhouettes[i],
        lap: 1,
        checkpoint: 0,
        distance: 0,
        targetNode: 1,
        finished: false,
        finishTime: 0,
        bestLap: 0,
        lastLapTime: 0,
        lapStartTime: 0,
        drift: 0,
        skill: 0.85 + this.rng.next() * 0.2
      });
    }

    // Apply deterministic initial states for shots
    if (this.shotMode === 'play') {
      const p = this.cars[0];
      p.lap = 2;
      p.checkpoint = 5;
      p.x = 900; p.y = 150;
      p.speed = 7.2;
      p.angle = Math.PI;
      p.targetNode = 6;

      for (let i = 1; i < this.cars.length; i++) {
        const ai = this.cars[i];
        ai.lap = 2;
        ai.checkpoint = 5;
        ai.x = 900 - (i * 70);
        ai.y = 150;
        ai.speed = 7.0;
        ai.angle = Math.PI;
        ai.targetNode = 6;
      }
    } else if (this.shotMode === 'battle') {

      this.skids = [
        {x: 770, y: 155, angle: -3.0, len: 35},
        {x: 790, y: 158, angle: -3.1, len: 40},
        {x: 810, y: 162, angle: -3.14, len: 38},
        {x: 835, y: 165, angle: -3.05, len: 42},
        {x: 860, y: 170, angle: -2.8, len: 30},
        {x: 885, y: 175, angle: -2.6, len: 32},
        {x: 750, y: 140, angle: -2.9, len: 28},
        {x: 820, y: 145, angle: -3.0, len: 36}
      ];
      const p = this.cars[0];
      p.lap = 2;
      p.checkpoint = 4;
      p.x = 820; p.y = 150;
      p.speed = 8.5;
      p.angle = -3.14;
      p.isDrifting = true;

      for (let i = 1; i < this.cars.length; i++) {
        const ai = this.cars[i];
        ai.lap = 2;
        ai.checkpoint = 4;
        ai.isDrifting = true;
        if (i === 1) {
          ai.x = 740; ai.y = 150;
          ai.speed = 8.8;
          ai.angle = -3.0;
        } else if (i === 2) {
          ai.x = 900; ai.y = 180;
          ai.speed = 7.9;
          ai.angle = -2.6;
        } else if (i === 3) {
          ai.x = 650; ai.y = 190;
          ai.speed = 7.6;
          ai.angle = -2.4;
        } else {
          ai.x = 980; ai.y = 250;
          ai.speed = 7.2;
          ai.angle = -1.8;
        }
      }
    } else if (this.shotMode === 'finish') {
      this.cars.forEach((c, idx) => {
        c.lap = 3;
        c.finished = true;
        c.finishTime = 65.4 + idx * 2.1;
      });
    }
  }

  update(input, dt, raceTime) {
    const player = this.cars.find(c => c.isPlayer);

    if (this.shotMode === 'start') {
      player.speed = 0;
      return;
    }
    if (this.shotMode === 'finish') {
      player.speed = 0;
      return;
    }

    // Player driving physics
    if (!player.finished) {
      if (input.up) {
        player.speed = Math.min(player.maxSpeed, player.speed + player.accel);
      } else if (input.down) {
        player.speed = Math.max(-2, player.speed - CONFIG.braking);
      } else {
        player.speed *= (1 - CONFIG.friction);
      }

      if (input.left && Math.abs(player.speed) > 0.5) {
        player.angle -= player.steer * (player.speed / player.maxSpeed);
      }
      if (input.right && Math.abs(player.speed) > 0.5) {
        player.angle += player.steer * (player.speed / player.maxSpeed);
      }

      player.vx = Math.cos(player.angle) * player.speed;
      player.vy = Math.sin(player.angle) * player.speed;
      player.x += player.vx;
      player.y += player.vy;

      if (!this.isOnTrack(player.x, player.y)) {
        player.speed *= (1 - CONFIG.offroadFriction);
      }
    }

    // AI update
    for (let i = 0; i < this.cars.length; i++) {
      const ai = this.cars[i];
      if (ai.isPlayer || ai.finished) continue;

      const target = this.trackPoints[ai.targetNode];
      const dx = target.x - ai.x;
      const dy = target.y - ai.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 120) {
        ai.targetNode = (ai.targetNode + 1) % this.trackPoints.length;
      }

      const desiredAngle = Math.atan2(dy, dx);
      let angleDiff = desiredAngle - ai.angle;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

      ai.angle += Math.max(-0.05, Math.min(0.05, angleDiff));
      // Brake into corners: target speed drops when the steering demand is large
      const cornerFactor = 1 - Math.min(0.45, Math.abs(angleDiff) * 0.35);
      // Rubber-banding: ease off when far ahead of the player, push when far behind (clamped +-8%)
      const gap = player.finished ? 0 : player.distance - ai.distance;
      const rubberFactor = Math.max(0.92, Math.min(1.08, 1 + gap * 0.00004));
      const targetSpeed = ai.maxSpeed * ai.skill * cornerFactor * rubberFactor;
      if (ai.speed < targetSpeed) {
        ai.speed = Math.min(targetSpeed, ai.speed + ai.accel);
      } else {
        ai.speed = Math.max(targetSpeed, ai.speed - CONFIG.braking);
      }

      ai.x += Math.cos(ai.angle) * ai.speed;
      ai.y += Math.sin(ai.angle) * ai.speed;

      if (!this.isOnTrack(ai.x, ai.y)) {
        ai.speed *= (1 - CONFIG.offroadFriction);
      }
      this.updateCarProgress(ai, raceTime);
    }

    // Car-to-car contact: push overlapping cars apart, exchange a little speed
    for (let i = 0; i < this.cars.length; i++) {
      for (let j = i + 1; j < this.cars.length; j++) {
        const a = this.cars[i];
        const b = this.cars[j];
        if (a.finished || b.finished) continue;
        const cdx = b.x - a.x;
        const cdy = b.y - a.y;
        const cdist = Math.hypot(cdx, cdy);
        const minDist = 28;
        if (cdist > 0 && cdist < minDist) {
          const overlap = (minDist - cdist) / 2;
          const nx = cdx / cdist;
          const ny = cdy / cdist;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;
          const speedDiff = (a.speed - b.speed) * 0.1;
          a.speed -= speedDiff;
          b.speed += speedDiff;
        }
      }
    }

    this.updateCarProgress(player, raceTime);
    this.sortStandings();
  }

  isOnTrack(x, y) {
    for (let i = 0; i < this.trackPoints.length; i++) {
      const p1 = this.trackPoints[i];
      const p2 = this.trackPoints[(i + 1) % this.trackPoints.length];
      const dist = this.pointToSegmentDist(x, y, p1.x, p1.y, p2.x, p2.y);
      if (dist < CONFIG.trackWidth / 2) return true;
    }
    return false;
  }

  pointToSegmentDist(px, py, x1, y1, x2, y2) {
    const l2 = (x2 - x1)**2 + (y2 - y1)**2;
    if (l2 === 0) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1)*(x2 - x1) + (py - y1)*(y2 - y1)) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t*(x2 - x1)), py - (y1 + t*(y2 - y1)));
  }

  updateCarProgress(car, raceTime) {
    if (car.finished) return;
    const targetNode = this.trackPoints[car.checkpoint];
    const dist = Math.hypot(car.x - targetNode.x, car.y - targetNode.y);
    if (dist < 150) {
      car.checkpoint = (car.checkpoint + 1) % this.checkpointCount;
      if (car.checkpoint === 0) {
        if (car.lap < CONFIG.laps) {
          const lapTime = raceTime - car.lapStartTime;
          if (car.bestLap === 0 || lapTime < car.bestLap) car.bestLap = lapTime;
          car.lastLapTime = lapTime;
          car.lapStartTime = raceTime;
          car.lap++;
        } else {
          car.finished = true;
          car.finishTime = raceTime;
        }
      }
    }
    const currentNode = this.trackPoints[car.checkpoint];
    car.distance = car.lap * 10000 + car.checkpoint * 1000 - Math.hypot(car.x - currentNode.x, car.y - currentNode.y);
  }

  sortStandings() {
    this.cars.sort((a, b) => {
      if (a.finished && b.finished) return a.finishTime - b.finishTime;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.distance - a.distance;
    });
  }
}
