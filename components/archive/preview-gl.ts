/**
 * Cursor-following cover preview for the index.
 * The distortion borrows from jogados no quarto. (the melting chrome key): the cover drips in from the
 * top when it appears and smears along the pointer's velocity while it travels. One context, one quad.
 */

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uA;
uniform sampler2D uB;
uniform float uMix;
uniform float uIn;
uniform vec2 uVel;
uniform float uTime;

float hash(float n) { return fract(sin(n) * 43758.5453123); }
float noise(float x) {
  float i = floor(x);
  float f = fract(x);
  return mix(hash(i), hash(i + 1.0), f * f * (3.0 - 2.0 * f));
}

vec3 sampleRGB(sampler2D t, vec2 uv, vec2 shift) {
  return vec3(
    texture2D(t, uv + shift).r,
    texture2D(t, uv).g,
    texture2D(t, uv - shift).b
  );
}

void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  float speed = clamp(length(uVel), 0.0, 1.0);

  // drip: columns hang down by noise, harder when moving fast
  float col = noise(uv.x * 18.0 + uTime * 0.6) * 0.65 + noise(uv.x * 47.0) * 0.35;
  uv.y -= col * speed * 0.10 * uv.y;
  // smear sideways with the pointer, strongest at mid-height
  uv.x -= uVel.x * 0.05 * sin(uv.y * 3.14159);
  uv.y -= uVel.y * 0.04 * sin(uv.x * 3.14159);

  vec2 shift = uVel * 0.018;
  vec3 a = sampleRGB(uA, uv, shift);
  vec3 b = sampleRGB(uB, uv, shift);
  vec3 c = mix(a, b, uMix);

  // entrance: the cover melts in from the top edge, column by column
  float reveal = uIn * 1.45 - uv.y - col * 0.35;
  float mask = smoothstep(0.0, 0.08, reveal);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) mask = 0.0;

  // premultiplied; white stays white so the canvas can multiply onto the page
  gl_FragColor = vec4(mix(vec3(1.0), c, mask), 1.0);
}`;

type Tex = { tex: WebGLTexture; ready: boolean };

export class CoverPreview {
  private gl: WebGLRenderingContext;
  private prog: WebGLProgram;
  private textures = new Map<string, Tex>();
  private blank: WebGLTexture;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private current: WebGLTexture;
  private previous: WebGLTexture;
  private mix = 1;
  private inside = 0;
  private target = 0;
  private vel = { x: 0, y: 0 };
  private raf = 0;
  private start = performance.now();
  private running = false;

  static create(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, alpha: false });
    if (!gl) return null;
    try {
      return new CoverPreview(canvas, gl);
    } catch {
      return null;
    }
  }

  private constructor(
    private canvas: HTMLCanvasElement,
    gl: WebGLRenderingContext,
  ) {
    this.gl = gl;
    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || 'shader');
      return sh;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
    gl.useProgram(prog);
    this.prog = prog;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    for (const name of ['uA', 'uB', 'uMix', 'uIn', 'uVel', 'uTime']) this.u[name] = gl.getUniformLocation(prog, name);
    gl.uniform1i(this.u.uA, 0);
    gl.uniform1i(this.u.uB, 1);

    this.blank = this.makeTexture();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
    this.current = this.blank;
    this.previous = this.blank;
    this.resize();
  }

  private makeTexture() {
    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  load(src: string) {
    const existing = this.textures.get(src);
    if (existing) return existing;
    const gl = this.gl;
    const entry: Tex = { tex: this.makeTexture(), ready: false };
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, entry.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      entry.ready = true;
    };
    img.src = src;
    this.textures.set(src, entry);
    return entry;
  }

  show(src: string) {
    const entry = this.load(src);
    if (entry.tex === this.current) return;
    this.previous = this.inside > 0.05 ? this.current : entry.tex;
    this.current = entry.tex;
    this.mix = 0;
    this.target = 1;
    this.loop();
  }

  hide() {
    this.target = 0;
    this.loop();
  }

  velocity(x: number, y: number) {
    this.vel.x += (x - this.vel.x) * 0.25;
    this.vel.y += (y - this.vel.y) * 0.25;
    this.loop();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = this.canvas.getBoundingClientRect();
    this.canvas.width = Math.max(1, Math.round(r.width * dpr));
    this.canvas.height = Math.max(1, Math.round(r.height * dpr));
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  private loop() {
    if (this.running) return;
    this.running = true;
    const tick = () => {
      const gl = this.gl;
      this.inside += (this.target - this.inside) * (this.target > this.inside ? 0.09 : 0.16);
      this.mix += (1 - this.mix) * 0.14;
      this.vel.x *= 0.9;
      this.vel.y *= 0.9;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.previous);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.current);
      gl.uniform1f(this.u.uMix, this.mix);
      gl.uniform1f(this.u.uIn, this.inside);
      gl.uniform2f(this.u.uVel, this.vel.x, this.vel.y);
      gl.uniform1f(this.u.uTime, (performance.now() - this.start) / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      const settled =
        Math.abs(this.target - this.inside) < 0.002 &&
        1 - this.mix < 0.002 &&
        Math.abs(this.vel.x) < 0.001 &&
        Math.abs(this.vel.y) < 0.001;
      if (settled) {
        this.running = false;
        return;
      }
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.running = false;
    const gl = this.gl;
    this.textures.forEach((t) => gl.deleteTexture(t.tex));
    gl.deleteTexture(this.blank);
    gl.deleteProgram(this.prog);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
