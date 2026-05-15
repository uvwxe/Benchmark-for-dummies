interface ChartOpts { width: number; height: number; color?: string; }

export function createChart(opts: ChartOpts): { el: HTMLCanvasElement; update: (samples: { time: number; fps: number }[]) => void } {
  const canvas = document.createElement('canvas');
  canvas.className = 'chart-canvas';
  canvas.width = opts.width; canvas.height = opts.height;
  canvas.style.width = '100%'; canvas.style.height = opts.height + 'px';
  const color = opts.color || '#3fb950';
  const ctx = canvas.getContext('2d')!;

  function update(samples: { time: number; fps: number }[]) {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (samples.length < 2) return;

    const maxTime = samples[samples.length - 1].time;
    const minTime = samples[0].time;
    const maxFps = Math.max(60, ...samples.map(s => s.fps)) * 1.1;

    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let fps = 0; fps <= maxFps; fps += 30) {
      const y = h - (fps / maxFps) * h;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(63,185,80,0.3)'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
    const y60 = h - (60 / maxFps) * h;
    ctx.beginPath(); ctx.moveTo(0, y60); ctx.lineTo(w, y60); ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.moveTo(0, h);
    samples.forEach((s, i) => {
      const x = ((s.time - minTime) / (maxTime - minTime || 1)) * w;
      const y = h - (s.fps / maxFps) * h;
      if (i === 0) ctx.lineTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.lineTo(w, h); ctx.closePath();
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, color + '40'); grad.addColorStop(1, color + '05');
    ctx.fillStyle = grad; ctx.fill();

    ctx.beginPath();
    samples.forEach((s, i) => {
      const x = ((s.time - minTime) / (maxTime - minTime || 1)) * w;
      const y = h - (s.fps / maxFps) * h;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
  }

  return { el: canvas, update };
}
