interface ChartOpts { width: number; height: number; color?: string; }

export function createChart(opts: ChartOpts): { el: HTMLCanvasElement; update: (s: { time: number; fps: number }[]) => void } {
  const canvas = document.createElement('canvas');
  canvas.className = 'chart-canvas';
  canvas.width = opts.width;
  canvas.height = opts.height;
  canvas.style.width = '100%';
  canvas.style.height = opts.height + 'px';
  const color = opts.color || '#0071e3';
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no ctx');
  const c = ctx;

  function update(samples: { time: number; fps: number }[]) {
    const w = canvas.width, h = canvas.height;
    c.clearRect(0, 0, w, h);
    if (samples.length < 2) return;
    const maxTime = samples[samples.length - 1].time;
    const minTime = samples[0].time;
    const maxFps = Math.max(60, ...samples.map(s => s.fps)) * 1.15;

    c.strokeStyle = 'rgba(0,0,0,0.04)';
    c.lineWidth = 1;
    for (let fps = 0; fps <= maxFps; fps += 30) {
      const y = h - (fps / maxFps) * h;
      c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
    }

    const y60 = h - (60 / maxFps) * h;
    c.strokeStyle = 'rgba(0,113,227,0.2)';
    c.lineWidth = 1;
    c.setLineDash([4, 4]);
    c.beginPath(); c.moveTo(0, y60); c.lineTo(w, y60); c.stroke();
    c.setLineDash([]);

    c.fillStyle = 'rgba(245,245,247,0.85)';
    c.fillRect(6, y60 - 11, 56, 16);
    c.fillStyle = '#0071e3';
    c.font = 'bold 10px "JetBrains Mono"';
    c.fillText('60 FPS', 10, y60 + 1);

    c.beginPath();
    c.moveTo(0, h);
    samples.forEach((s, i) => {
      const x = ((s.time - minTime) / (maxTime - minTime || 1)) * w;
      const y = h - (s.fps / maxFps) * h;
      if (i === 0) c.lineTo(x, y); else c.lineTo(x, y);
    });
    c.lineTo(w, h);
    c.closePath();
    const grad = c.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, color + '30');
    grad.addColorStop(0.5, color + '08');
    grad.addColorStop(1, 'transparent');
    c.fillStyle = grad;
    c.fill();

    c.save();
    c.shadowColor = color;
    c.shadowBlur = 8;
    c.beginPath();
    samples.forEach((s, i) => {
      const x = ((s.time - minTime) / (maxTime - minTime || 1)) * w;
      const y = h - (s.fps / maxFps) * h;
      if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
    });
    c.strokeStyle = color;
    c.lineWidth = 2;
    c.stroke();
    c.restore();

    c.beginPath();
    samples.forEach((s, i) => {
      const x = ((s.time - minTime) / (maxTime - minTime || 1)) * w;
      const y = h - (s.fps / maxFps) * h;
      if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
    });
    c.strokeStyle = color;
    c.lineWidth = 1.2;
    c.stroke();
  }

  return { el: canvas, update };
}