"use client";

import { type CSSProperties, useEffect, useRef } from "react";

const VERT = `
attribute vec2 a;
void main(){ gl_Position = vec4(a, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;   // 0..1, y up, smoothed
uniform float uSpeed;
uniform float uDark;   // 0.0 = light mode, 1.0 = dark mode

float hash(vec2 p){
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x),
             mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for(int i = 0; i < 4; i++){ v += a * noise(p); p *= 2.0; a *= 0.5; }
  return v;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * asp, uv.y);
  vec2 m = vec2(uMouse.x * asp, uMouse.y);
  float t = uTime * uSpeed;

  // organic waving: domain warp
  vec2 w = vec2(fbm(p * 1.5 + vec2(t * 0.30, -t * 0.20)),
                fbm(p * 1.5 + vec2(-t * 0.25, t * 0.28) + 5.2));
  p += (w - 0.5) * 0.45;

  // cursor: ripples radiate from the pointer and push the field away
  vec2 dm = p - m;
  float dist = length(dm);
  float pull = exp(-dist * dist * 5.0);
  p += normalize(dm + 1e-4) * pull * (0.05 + 0.03 * sin(dist * 20.0 - uTime * 1.2));

  // the glow's anchor drifts slightly toward the cursor
  vec2 anchor = vec2(asp, 0.0) + (m - vec2(asp, 0.0)) * 0.12;

  float d = length((p - anchor) * vec2(0.82, 0.95));
  d += sin(p.x * 3.2 + t * 2.0) * 0.03 + sin(p.y * 4.5 - t * 1.6) * 0.025;

  float R = 0.5 + 0.3 * asp;
  float f = clamp(1.0 - d / R, 0.0, 1.0);
  f = pow(f, 1.15);

  // grain: breaks up the gradient so edges feel stippled
  float fr = floor(uTime * 20.0);
  float g = hash(floor(gl_FragCoord.xy) + vec2(fr * 37.0, fr * 91.0)) - 0.5;
  float grainStrength = mix(0.14, 0.08, uDark);
  f = clamp(f + g * grainStrength * smoothstep(0.0, 0.25, f), 0.0, 1.0);

  // Light mode stops (pastel lavender -> medium purple)
  vec3 l1 = vec3(0.953, 0.929, 1.0);
  vec3 l2 = vec3(0.831, 0.725, 1.0);
  vec3 l3 = vec3(0.667, 0.502, 1.0);
  vec3 l4 = vec3(0.482, 0.298, 0.902);

  // Dark mode stops (deep indigo -> rich violet -> vibrant #996cf8)
  vec3 d1 = vec3(0.220, 0.145, 0.420);
  vec3 d2 = vec3(0.345, 0.215, 0.675);
  vec3 d3 = vec3(0.482, 0.298, 0.902);
  vec3 d4 = vec3(0.600, 0.424, 0.973);

  vec3 c1 = mix(l1, d1, uDark);
  vec3 c2 = mix(l2, d2, uDark);
  vec3 c3 = mix(l3, d3, uDark);
  vec3 c4 = mix(l4, d4, uDark);

  vec3 col = c1;
  col = mix(col, c2, smoothstep(0.15, 0.40, f));
  col = mix(col, c3, smoothstep(0.35, 0.70, f));
  col = mix(col, c4, smoothstep(0.65, 1.00, f));

  // fine film grain over everything the gradient touches
  col += g * mix(0.10, 0.05, uDark) * smoothstep(0.0, 0.2, f);

  // Wider, softer alpha falloff in dark mode so edges melt into #22242a
  float lightAlpha = smoothstep(0.02, 0.18, f);
  float darkAlpha = smoothstep(0.02, 0.48, f) * 0.85;
  float alpha = mix(lightAlpha, darkAlpha, uDark);

  gl_FragColor = vec4(col * alpha, alpha);
}
`;

interface GradientBackgroundProps {
  className?: string;
  style?: CSSProperties;
}

export default function GradientBackground({
  className = "",
  style = {},
}: GradientBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", { antialias: false, alpha: true });
    if (!gl) return;

    const compile = (type: GLenum, src: string): WebGLShader | null => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };

    const prog = gl.createProgram();
    const vertShader = compile(gl.VERTEX_SHADER, VERT);
    const fragShader = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!prog || !vertShader || !fragShader) return;

    gl.attachShader(prog, vertShader);
    gl.attachShader(prog, fragShader);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (n: string): WebGLUniformLocation | null =>
      gl.getUniformLocation(prog, n);
    const uRes = u("uRes"),
      uTime = u("uTime"),
      uMouse = u("uMouse"),
      uSpeed = u("uSpeed"),
      uDark = u("uDark");

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    gl.uniform1f(uSpeed, reduced ? 0.1 : 0.4);

    // Sync uDark with <html class="dark"> automatically
    let targetDark = document.documentElement.classList.contains("dark")
      ? 1
      : 0;
    let currentDark = targetDark;
    gl.uniform1f(uDark, currentDark);

    const observer = new MutationObserver(() => {
      targetDark = document.documentElement.classList.contains("dark") ? 1 : 0;
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(canvas.clientWidth * dpr);
      canvas.height = Math.floor(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    const target = { x: 0.8, y: 0.2 };
    const mid = { x: 0.8, y: 0.2 };
    const current = { x: 0.8, y: 0.2 };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      target.x = (e.clientX - r.left) / r.width;
      target.y = 1 - (e.clientY - r.top) / r.height;
    };
    window.addEventListener("pointermove", onMove);

    let raf: number;
    const start = performance.now();
    let last = start;
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const k = 1 - Math.exp(-dt * 9);
      mid.x += (target.x - mid.x) * k;
      mid.y += (target.y - mid.y) * k;
      current.x += (mid.x - current.x) * k;
      current.y += (mid.y - current.y) * k;

      // Smoothly interpolate theme colors when toggling
      currentDark += (targetDark - currentDark) * k;

      gl.uniform1f(uTime, (now - start) / 1000);
      gl.uniform2f(uMouse, current.x, current.y);
      gl.uniform1f(uDark, currentDark);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        zIndex: -20,
        pointerEvents: "none",
        ...style,
      }}
    />
  );
}
