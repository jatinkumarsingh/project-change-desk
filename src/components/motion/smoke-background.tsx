"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

/**
 * Slow, drifting smoke rendered with a domain-warped fbm shader.
 * Renders at reduced resolution (it's blurry by nature), pauses when the tab
 * is hidden, and draws a single still frame under prefers-reduced-motion.
 * Falls back to a static gradient when WebGL is unavailable.
 */
const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_res;
uniform float u_time;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 6; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res.xy) / u_res.y * 0.85;
  float t = u_time * 0.03;

  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 3.0 * q + vec2(1.7, 9.2) + 0.7 * t),
                fbm(p + 3.0 * q + vec2(8.3, 2.8) - 0.6 * t));
  float f = fbm(p + 3.0 * r);

  vec3 base  = vec3(0.039, 0.039, 0.043);
  vec3 slate = vec3(0.29, 0.32, 0.45);
  vec3 warm  = vec3(0.62, 0.52, 0.47);
  vec3 col = mix(slate, warm, smoothstep(0.4, 0.85, r.x) * 0.75);

  // body of the smoke: a tight transition gives defined edges
  float body = smoothstep(0.40, 0.70, f + 0.12 * length(q));
  // bright filament cores along the densest folds
  float core = pow(smoothstep(0.58, 0.85, f), 2.0);
  vec3 smoke = mix(base, col, body * 0.8) + vec3(0.80, 0.78, 0.80) * core * 0.4;

  // vignette and fade into the page at the bottom
  float vig = smoothstep(1.3, 0.2, length((uv - vec2(0.5, 0.6)) * vec2(1.05, 1.35)));
  smoke = mix(base, smoke, vig * smoothstep(0.0, 0.35, uv.y));
  gl_FragColor = vec4(smoke, 1.0);
}`;

const VERT = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

export function SmokeBackground({ className, scale = 0.8 }: { className?: string; scale?: number }) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!gl) return setFailed(true);

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return setFailed(true);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return setFailed(true);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "u_res");
    const uTime = gl.getUniformLocation(prog, "u_time");

    const resize = () => {
      const w = Math.max(1, Math.floor(canvas.clientWidth * scale));
      const h = Math.max(1, Math.floor(canvas.clientHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uRes, w, h);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now() - 20000; // start mid-drift, not from a blank state
    let raf = 0;
    const frame = (now: number) => {
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduced && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduced) raf = requestAnimationFrame(frame);
    };
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [scale]);

  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
      {failed ? (
        <div className="absolute inset-0 [background:radial-gradient(60%_50%_at_40%_35%,rgba(77,84,115,0.35),transparent_70%),radial-gradient(40%_40%_at_65%_45%,rgba(133,110,107,0.2),transparent_70%)]" />
      ) : (
        <canvas ref={ref} className="absolute inset-0 h-full w-full" />
      )}
      {/* film grain */}
      <div className="grain absolute inset-0 opacity-[0.07] mix-blend-overlay" />
    </div>
  );
}
