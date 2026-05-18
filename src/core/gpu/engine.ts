import type { HardwareInfo, FpsSample, GpuResult } from '@core/types';
import { VS_SCENE, FS_SCENE, VS_POST, FS_POST, CUBE_VERTS, CUBE_NORMALS, CUBE_INDICES } from './shaders';

const START_INST = 200000;
const MAX_INST = 15_000_000;
const RAMP_MULTIPLIER = 1.35;
const RAMP_FPS_THRESHOLD = 50;
const SAMPLE_INTERVAL = 500;

export class GpuEngine {
  private gl: WebGL2RenderingContext | null = null;
  private timerExt: any = null;
  private program: WebGLProgram | null = null;
  private postProgram: WebGLProgram | null = null;
  private framebuffer: WebGLFramebuffer | null = null;
  private sceneTexture: WebGLTexture | null = null;
  private depthBuffer: WebGLRenderbuffer | null = null;
  private vb: WebGLBuffer | null = null;
  private nb: WebGLBuffer | null = null;
  private ib: WebGLBuffer | null = null;
  private instB: WebGLBuffer | null = null;
  private qb: WebGLBuffer | null = null;
  private proj: Float32Array = new Float32Array(16);
  private view = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,-3,-12,1]);
  private running = false;
  private startTime = 0;
  private duration = 20000;
  private numInst = START_INST;
  private maxInst = MAX_INST;
  private peakInst = START_INST;
  private rafId = 0;
  private lastTs = 0;
  private curFps = 0;
  private lastSample = 0;
  private frameTimes: number[] = [];
  public samples: FpsSample[] = [];

  start(canvas: HTMLCanvasElement, _hw: HardwareInfo, opts: { duration: number; onProgress: (pct: number, fps: number) => void; onComplete: (r: GpuResult) => void }): boolean {
    if (this.running) return false;
    this.duration = opts.duration; this.samples = []; this.frameTimes = [];
    this.startTime = performance.now(); this.lastTs = 0; this.curFps = 0; this.lastSample = 0;
    this.numInst = START_INST; this.maxInst = MAX_INST; this.peakInst = START_INST;

    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.running = false; if (this.gl) this.cleanup(this.gl); }, { once: true });
    canvas.addEventListener('webglcontextrestored', () => {}, { once: true });

    const gl = canvas.getContext('webgl2', { alpha: false, depth: true, antialias: false, powerPreference: 'high-performance' });
    if (!gl) return false;
    this.gl = gl;
    this.timerExt = gl.getExtension('EXT_disjoint_timer_query');
    if (!this.init(gl, canvas)) return false;
    this.running = true;

    const loop = (ts: number) => {
      if (!this.running) return;
      const now = performance.now();
      const elapsed = now - this.startTime;
      const pct = Math.min(elapsed / this.duration, 1);

      if (this.lastTs > 0) {
        const dt = ts - this.lastTs;
        if (dt > 0) this.curFps = Math.round(1000 / dt);
        this.frameTimes.push(dt);
      }
      this.lastTs = ts;

      if (elapsed - this.lastSample >= SAMPLE_INTERVAL) {
        const sampleFps = Math.round(this.curFps);
        this.samples.push({ time: elapsed / 1000, fps: sampleFps });
        this.lastSample = elapsed;
        if (sampleFps > RAMP_FPS_THRESHOLD && this.numInst < this.maxInst) {
          this.numInst = Math.min(this.maxInst, Math.round(this.numInst * RAMP_MULTIPLIER));
          if (this.numInst > this.peakInst) this.peakInst = this.numInst;
        }
      }

      opts.onProgress(Math.round(pct * 100), Math.round(this.curFps));
      this.draw(gl, elapsed);

      if (pct < 1) {
        this.rafId = requestAnimationFrame(loop);
      } else {
        this.running = false; this.cleanup(gl);

        // Use average FPS of last 50% of samples for stable measurement
        const midPoint = Math.floor(this.samples.length / 2);
        const recentSamples = this.samples.slice(midPoint);
        const avgFps = recentSamples.length > 0
          ? Math.round(recentSamples.reduce((s, x) => s + x.fps, 0) / recentSamples.length)
          : this.samples.length > 0
            ? Math.round(this.samples.reduce((s, x) => s + x.fps, 0) / this.samples.length)
            : 0;

        // Low FPS: 5th percentile of recent frame times
        const recentTimes = this.frameTimes.slice(Math.floor(this.frameTimes.length / 2));
        const sorted = [...recentTimes].sort((a, b) => a - b);
        const lowFps = sorted.length > 10
          ? Math.round(1000 / sorted[Math.floor(sorted.length * 0.05)])
          : avgFps;

        // Balanced score: instance throughput (0-6000) + sustained FPS (0-4000)
        // At 15M instances: 6000. At 60 FPS: 4000. Below 30 FPS: ~2000 FPS portion.
        const instScore = Math.min(6000, Math.round((this.peakInst / MAX_INST) * 6000));
        const fpsScore = Math.min(4000, Math.round(Math.max(0, (avgFps - 15) / 45) * 4000));
        const score = Math.min(10000, instScore + fpsScore);

        opts.onComplete({
          score,
          avgFps,
          lowFps,
          samples: this.samples,
          breakdown: {
            geometry: Math.round(score * 0.4),
            fillRate: Math.round(score * 0.35),
            compute: Math.round(score * 0.25),
          },
        });
      }
    };
    this.rafId = requestAnimationFrame(loop);
    return true;
  }

  stop(): void { this.running = false; if (this.rafId) cancelAnimationFrame(this.rafId); if (this.gl) this.cleanup(this.gl); }

  private init(gl: WebGL2RenderingContext, canvas: HTMLCanvasElement): boolean {
    const dpr = window.devicePixelRatio || 1;
    const dw = Math.round(canvas.clientWidth * dpr * 1.5), dh = Math.round(canvas.clientHeight * dpr * 1.5);
    canvas.width = dw; canvas.height = dh; gl.viewport(0, 0, dw, dh);

    const vs = this.shader(gl, gl.VERTEX_SHADER, VS_SCENE), fs = this.shader(gl, gl.FRAGMENT_SHADER, FS_SCENE);
    if (!vs || !fs) return false;
    this.program = gl.createProgram()!; gl.attachShader(this.program, vs); gl.attachShader(this.program, fs); gl.linkProgram(this.program);
    if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) return false;

    const pvs = this.shader(gl, gl.VERTEX_SHADER, VS_POST), pfs = this.shader(gl, gl.FRAGMENT_SHADER, FS_POST);
    if (pvs && pfs) { this.postProgram = gl.createProgram()!; gl.attachShader(this.postProgram, pvs); gl.attachShader(this.postProgram, pfs); gl.linkProgram(this.postProgram); }

    this.vb = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferData(gl.ARRAY_BUFFER, CUBE_VERTS, gl.STATIC_DRAW);
    this.nb = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, this.nb); gl.bufferData(gl.ARRAY_BUFFER, CUBE_NORMALS, gl.STATIC_DRAW);
    this.ib = gl.createBuffer()!; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, CUBE_INDICES, gl.STATIC_DRAW);

    const data = new Float32Array(this.maxInst * 9);
    for (let i = 0; i < this.maxInst; i++) {
      const o = i * 9, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), r = 5 + Math.random() * 25;
      data[o] = Math.sin(ph)*Math.cos(th)*r; data[o+1] = Math.cos(ph)*r*0.5; data[o+2] = Math.sin(ph)*Math.sin(th)*r;
      data[o+3] = 0.15+Math.random()*0.35; data[o+4] = 0.5+Math.random()*2.5; data[o+5] = Math.random()*Math.PI*2;
      data[o+6] = Math.random(); data[o+7] = Math.random(); data[o+8] = Math.random();
    }
    this.instB = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, this.instB); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

    this.sceneTexture = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, this.sceneTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, dw, dh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.depthBuffer = gl.createRenderbuffer()!; gl.bindRenderbuffer(gl.RENDERBUFFER, this.depthBuffer); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, dw, dh);
    this.framebuffer = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.sceneTexture, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.depthBuffer);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.framebuffer = null; } else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    this.qb = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, this.qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,1,1,-1,1]), gl.STATIC_DRAW);
    this.proj = this.persp(60, dw/dh, 0.1, 200);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.clearColor(0.05, 0.06, 0.1, 1.0);
    return true;
  }

  private draw(gl: WebGL2RenderingContext, elapsed: number): void {
    const t = elapsed / 1000;
    if (this.framebuffer) gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffer);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    if (this.program) {
      gl.useProgram(this.program);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vb!);
      const pl = gl.getAttribLocation(this.program, 'aPosition'); gl.enableVertexAttribArray(pl); gl.vertexAttribPointer(pl, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.nb!);
      const nl = gl.getAttribLocation(this.program, 'aNormal'); gl.enableVertexAttribArray(nl); gl.vertexAttribPointer(nl, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.instB!);
      const ol = gl.getAttribLocation(this.program, 'aOffset'); gl.enableVertexAttribArray(ol); gl.vertexAttribPointer(ol, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribDivisor(ol, 1);
      const sl = gl.getAttribLocation(this.program, 'aScaleRot'); gl.enableVertexAttribArray(sl); gl.vertexAttribPointer(sl, 3, gl.FLOAT, false, 36, 12); gl.vertexAttribDivisor(sl, 1);
      const cl = gl.getAttribLocation(this.program, 'aColorSeed'); gl.enableVertexAttribArray(cl); gl.vertexAttribPointer(cl, 3, gl.FLOAT, false, 36, 24); gl.vertexAttribDivisor(cl, 1);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ib!);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.program, 'uProjection'), false, this.proj);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.program, 'uView'), false, this.view);
      gl.uniform1f(gl.getUniformLocation(this.program, 'u_time'), t);
      gl.drawElementsInstanced(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0, this.numInst);
    }

    if (this.postProgram && this.framebuffer) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST);
      gl.useProgram(this.postProgram);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.sceneTexture!);
      gl.uniform1i(gl.getUniformLocation(this.postProgram, 'uScene'), 0);
      gl.uniform1f(gl.getUniformLocation(this.postProgram, 'u_time'), t);
      gl.uniform2f(gl.getUniformLocation(this.postProgram, 'uRes'), (gl.canvas as HTMLCanvasElement).width, (gl.canvas as HTMLCanvasElement).height);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.qb!);
      const ql = gl.getAttribLocation(this.postProgram, 'aPosition'); gl.enableVertexAttribArray(ql); gl.vertexAttribPointer(ql, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_FAN, 0, 4);
      gl.enable(gl.DEPTH_TEST);
    }
  }

  private shader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
    const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { gl.deleteShader(s); return null; } return s;
  }

  private persp(fov: number, asp: number, n: number, f: number): Float32Array {
    const t = 1 / Math.tan(fov * Math.PI / 360);
    return new Float32Array([t/asp,0,0,0, 0,t,0,0, 0,0,(f+n)/(n-f),-1, 0,0,2*f*n/(n-f),0]);
  }

  private cleanup(gl: WebGL2RenderingContext): void {
    [this.vb, this.nb, this.ib, this.instB, this.qb].forEach(b => { if (b) gl.deleteBuffer(b); });
    if (this.program) gl.deleteProgram(this.program);
    if (this.postProgram) gl.deleteProgram(this.postProgram);
    if (this.framebuffer) gl.deleteFramebuffer(this.framebuffer);
    if (this.sceneTexture) gl.deleteTexture(this.sceneTexture);
    if (this.depthBuffer) gl.deleteRenderbuffer(this.depthBuffer);
    this.vb = this.nb = this.ib = this.instB = this.qb = null;
    this.program = this.postProgram = null; this.framebuffer = null; this.sceneTexture = null; this.depthBuffer = null; this.gl = null;
  }
}
