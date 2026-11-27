const PARTICLE_KINDS = {
  leaf: {
    count: 1,
    life: [0.9, 1.8],
    size: [6, 14],
    colors: ['#c4522e', '#e8a03c', '#d97728', '#b63e2c'],
  },
  dust: {
    count: 2,
    life: [0.35, 0.78],
    size: [3, 8],
    colors: ['rgba(226,194,148,', 'rgba(180,125,76,', 'rgba(244,227,194,'],
  },
  spark: {
    count: 14,
    life: [0.45, 1.0],
    size: [2.5, 6],
    colors: ['#ffe9a3', '#f7c66a', '#fff3d7', '#d99359'],
  },
  feather: {
    count: 8,
    life: [0.55, 1.2],
    size: [3, 8],
    colors: ['#f4b450', '#e8d1ab', '#c2572e', '#e0bd4a'],
  },
};

export function createParticles(rng) {
  const pool = [];
  const rand = (min, max) => min + rng() * (max - min);
  const pick = (list) => list[Math.floor(rng() * list.length)];

  function emit(kind, x, y) {
    const spec = PARTICLE_KINDS[kind];
    if (!spec) return;
    const amount = Math.max(1, Math.round(spec.count));
    for (let i = 0; i < amount; i += 1) {
      const p = { kind, x, y, age: 0, life: rand(spec.life[0], spec.life[1]), size: rand(spec.size[0], spec.size[1]), color: pick(spec.colors) };
      if (kind === 'leaf') {
        p.vx = rand(-110, -30) + (i - amount / 2) * 22;
        p.vy = rand(-32, 18);
        p.sway = rand(26, 66);
        p.swaySpeed = rand(0.9, 2.3);
        p.spin = rand(-2.6, 2.6);
        p.phase = rng() * Math.PI * 2;
      } else if (kind === 'dust') {
        p.vx = rand(-90, -25);
        p.vy = rand(-45, 20);
        p.drag = rand(1.4, 3.2);
      } else if (kind === 'spark') {
        const angle = (i / amount) * Math.PI * 2 + rng() * 0.6;
        const speed = rand(90, 210);
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed - 50;
        p.gravity = 300;
      } else {
        const angle = -Math.PI * 0.78 + (i / Math.max(1, amount - 1)) * Math.PI * 0.62 + rand(-0.12, 0.12);
        const speed = rand(70, 175);
        p.vx = Math.cos(angle) * speed - 45;
        p.vy = Math.sin(angle) * speed - 35;
        p.sway = rand(7, 24);
        p.spin = rand(-4.5, 4.5);
        p.phase = rng() * Math.PI * 2;
      }
      pool.push(p);
      if (pool.length > 420) pool.shift();
    }
  }

  function step(dt) {
    for (let i = pool.length - 1; i >= 0; i -= 1) {
      const p = pool[i];
      p.age += dt;
      if (p.age >= p.life) {
        pool.splice(i, 1);
        continue;
      }
      if (p.kind === 'leaf') {
        p.x += p.vx * dt;
        p.y += p.vy * dt + Math.sin(p.age * p.swaySpeed + p.phase) * p.sway * dt;
        p.spin += p.swaySpeed * dt * 0.18;
      } else if (p.kind === 'dust') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= Math.max(0, 1 - p.drag * dt);
        p.vy *= Math.max(0, 1 - p.drag * dt);
      } else if (p.kind === 'spark') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt + Math.sin(p.age * 11 + p.phase) * p.sway * dt;
        p.spin += p.swaySpeed * dt * 0.2;
        p.vy -= 8 * dt;
      }
    }
  }

  function draw(ctx) {
    ctx.save();
    ctx.lineCap = 'round';
    for (const p of pool) {
      const fade = Math.max(0, 1 - p.age / p.life);
      ctx.globalAlpha = fade;
      if (p.kind === 'leaf') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.spin);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.44, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(88,46,30,0.55)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, p.size * 0.36);
        ctx.lineTo(0, -p.size * 0.36);
        ctx.stroke();
        ctx.restore();
      } else if (p.kind === 'dust') {
        ctx.fillStyle = p.color + (0.25 * fade) + ')';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.6 + fade * 0.5), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'spark') {
        const angle = Math.atan2(p.vy, p.vx);
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.7, p.size * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        drawFeatherShape(ctx, p.x, p.y, p.size, p.color, p.spin);
      }
    }
    ctx.restore();
  }

  function drawFeatherShape(ctx, x, y, size, color, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.strokeStyle = '#6f3c28';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-size * 0.92, size * 0.2);
    ctx.lineTo(size * 0.8, -size * 0.35);
    ctx.stroke();
    for (let k = -2; k <= 2; k += 1) {
      ctx.beginPath();
      ctx.moveTo(-size * 0.05, -size * 0.18 + k * size * 0.16);
      ctx.lineTo(-size * (0.62 + Math.abs(k) * 0.14), -size * 0.42 + k * size * 0.2);
      ctx.stroke();
    }
    ctx.restore();
  }

  return { emit, step, draw };
}
