"use client";

import { useEffect, useRef } from "react";

/**
 * Exact 361-frame sky hex palette from the Ravel rebuild specification
 * (6 hex digits per frame, frame 0..360) for seamless non-cropped mobile sky continuity.
 */
const SKY_HEX_361 =
  "e4d9d4e4d9d4e5d9d4e5d9d4e5dad4e5dad4e5dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e5d9d4e5d9d4e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d7d2e4d7d1e4d7d1e4d7d1e4d7d1e3d7d1e3d7d1e3d7d1e3d6d1e3d6d0e3d6d0e3d6d0e2d5d0e2d5cfe2d4cfe2d4cfe2d4cee1d3cee1d3cee1d2cee1d2cee1d2cde0d1cde0d1cde0d1cde0d1cde0d1cde0d1cde1d1cde1d1cde1d1cde1d1cde1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d0cde2d0cde1d0cde1d0cde1cfcce0cfcce0cfcbdfcecbdfcecadfcdcadecdc9deccc8deccc8deccc7decbc7dfcbc7dfcbc6e0cbc6e1cbc5e2cbc5e3cbc5e4ccc4e5ccc4e6ccc4e7cdc4e8cdc4e9cdc4eacec4eacec4eacec4ebcec4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebd0c4ecd0c4ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ebd0c4ebcfc4ebcfc4ebcfc4eacec3eacec3eacec3e9cdc2e9cdc2e9cdc1e8ccc1e8ccc1e7cbc0e7cabfe6c9bee3c6bbdcc0b7d2b7b1c5adacb9a3a6ad9aa1a3919d9889998c819580799174718e69698b6064895d62895f658a666b8d7072907b7a938481968d8897968e99a1949aac9b9cb7a29ec2a8a0caaea2cfb1a3d2b3a4d3b4a4d4b5a4d4b4a4d3b4a4d3b4a4d2b3a3d1b3a3cfb2a2ceb0a1ccaf9fcbae9ecaad9dcaac9dc9ac9dc9ac9dc9ad9dcaad9ecaae9fcbafa0cbb0a1ccb1a2ccb2a3cdb2a4cdb3a4cdb3a5cdb4a6cdb4a6cdb4a6cdb4a6cdb4a7ccb4a7ccb3a6cbb3a6cbb3a6cab2a6cab2a6c9b2a6c9b1a5c8b1a5c7b0a5c6b0a5c5afa4c4afa4c3aea4c2aea4c2ada4c1ada5c1aea6c1aea6c1afa7c1afa9c2b0aac3b2abc4b3adc5b5afc7b7b1c9b9b3cbbbb5cdbdb7cfbfb9d1c1bad3c3bcd5c5bed7c6c0d8c8c1dacac3dbcbc4ddcdc5decec7dfcfc8e0d0c9e1d1cae2d2cbe3d2cbe3d3cce4d4cce4d4cde5d4cde5d5cee5d5cee6d5cee6d6cee6d6cfe6d6cfe6d6cfe6d6cfe7d6cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cf";

const TIME_CURVE: [number, number][] = [
  [0, 0],
  [0.5, 0.9],
  [1.4, 4.75],
  [2.1, 5.2],
  [2.9, 6.95],
  [3.6, 7.9],
  [4.2, 10.7],
  [4.6, 11.25],
  [5.25, 14.2],
  [6, 15],
];

const ZOOM_CURVE: [number, number][] = [
  [0, 0.62],
  [8.6, 0.62],
  [10.2, 0.3],
  [11.4, 0.3],
  [13.6, 0.7],
  [15, 0.7],
];

const PAN_CURVE: [number, number][] = [
  [0, 0.6],
  [2, 0.58],
  [4.2, 0.4],
  [5.6, 0.36],
  [7, 0.66],
  [8.6, 0.68],
  [10.2, 0.56],
  [11.4, 0.56],
  [13.6, 0.5],
  [15, 0.5],
];

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function seg(s: number, a: number, b: number): number {
  if (b === a) return s >= b ? 1 : 0;
  return clamp((s - a) / (b - a), 0, 1);
}

function easeOutCubic(k: number): number {
  const r = 1 - k;
  return 1 - r * r * r;
}

function makeMonotoneHermite(pts: [number, number][]) {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    }
  }

  return (x: number): number => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1];
  };
}

const evalFilmTime = makeMonotoneHermite(TIME_CURVE);
const evalZoom = makeMonotoneHermite(ZOOM_CURVE);
const evalPan = makeMonotoneHermite(PAN_CURVE);

function getSkyColor(frameIdx: number): string {
  const idx = clamp(Math.round(frameIdx), 0, 360);
  return `#${SKY_HEX_361.slice(idx * 6, idx * 6 + 6)}`;
}

/**
 * Draws a single 16:9 frame (1600x900 virtual coordinates) of the MiAroma.top
 * sensory scroll film following Ravel's 5-act tactile choreography:
 * 0-3.5s: Cream sculpted ceramic hills & crimson essence sphere releasing a continuous scent trail
 * 3.5-6.2s: Deep cobalt cold-air micro-mist wave (#0a2a9c) with suspended dry vapor particles ("Bruma.")
 * 6.2-9.2s: Warm amber resin & botanical essential-oil dunes (#7a4a00) ("Ámbar.")
 * 9.2-12.2s: Pull-back over blown-glass nebulizer nozzle & matte ceramic chamber ("Respira.")
 * 12.2-15.0s: Architectural sunlit living/hotel console reveal where the three bands emanate from the diffuser ("Un aroma.")
 */
function renderAromaSceneToVirtual(ctx: CanvasRenderingContext2D, t: number) {
  const W = 1600;
  const H = 900;
  const frameIdx = clamp(Math.round(t * 24), 0, 360);
  const sky = getSkyColor(frameIdx);

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const pCobalt = seg(t, 2.2, 4.9) * (1 - seg(t, 5.8, 7.6));
  const pAmber = seg(t, 5.4, 7.2) * (1 - seg(t, 8.6, 10.6));
  const pPullback = seg(t, 8.2, 11.4);
  const pReveal = seg(t, 11.1, 14.3);

  // Act 0: Cream porous ceramic hills & soft botanical air contours
  const hillsAlpha = 1 - seg(t, 4.6, 7.0) * 0.85;
  if (hillsAlpha > 0.02 && pReveal < 0.95) {
    ctx.save();
    ctx.globalAlpha = hillsAlpha * (1 - pReveal * 0.85);
    const shiftX = -t * 140;

    ctx.fillStyle = "#dfd2c9";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 24) {
      const y = 515 + Math.sin((x - shiftX * 0.35) * 0.0042) * 64 + Math.cos(x * 0.0085) * 22;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#f4eae2";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y = 625 + Math.sin((x - shiftX * 0.65) * 0.0052 + 1.0) * 72;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Subtle fluted ceramic ridge lines
    ctx.strokeStyle = "rgba(16, 13, 12, 0.06)";
    ctx.lineWidth = 2;
    for (let r = 0; r < 6; r++) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 32) {
        const y = 650 + r * 36 + Math.sin((x - shiftX * 0.65) * 0.0052 + 1.0) * 58;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Act 1: Deep cobalt cold-air micro-mist wave (#0a2a9c)
  if (pCobalt > 0.01) {
    ctx.save();
    ctx.globalAlpha = pCobalt;
    const waveShift = (t - 2.5) * 180;

    const grad = ctx.createLinearGradient(0, 320, 0, H);
    grad.addColorStop(0, "#143cc4");
    grad.addColorStop(0.55, "#0a2a9c");
    grad.addColorStop(1, "#06185e");
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const crest = Math.sin((x + waveShift) * 0.0046) * 98 + Math.cos((x - waveShift * 0.5) * 0.009) * 32;
      ctx.lineTo(x, 470 + crest);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Suspended cold-air micro-droplets
    ctx.fillStyle = "rgba(236, 224, 216, 0.34)";
    for (let i = 0; i < 42; i++) {
      const px = ((i * 197 + t * 90) % (W + 80)) - 40;
      const py = 260 + Math.sin(i * 1.9 + t * 1.4) * 140 + (i % 5) * 38;
      const r = 2.5 + (i % 4) * 1.8;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Act 2: Warm amber botanical oil & cedarwood dunes (#7a4a00)
  if (pAmber > 0.01) {
    ctx.save();
    ctx.globalAlpha = pAmber;
    const duneShift = (t - 5.5) * 130;

    const amberGrad = ctx.createLinearGradient(0, 380, 0, H);
    amberGrad.addColorStop(0, "#d8a449");
    amberGrad.addColorStop(0.5, "#b87a1e");
    amberGrad.addColorStop(1, "#7a4a00");
    ctx.fillStyle = amberGrad;

    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y = 510 + Math.sin((x - duneShift) * 0.0038) * 86 + Math.cos(x * 0.0075) * 24;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Glowing golden oil droplets
    ctx.fillStyle = "rgba(255, 240, 200, 0.32)";
    for (let i = 0; i < 24; i++) {
      const cx = ((i * 233 - t * 65) % W + W) % W;
      const cy = 540 + (i % 6) * 46 + Math.sin(t + i) * 18;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 14 + (i % 3) * 8, 6 + (i % 2) * 3, -0.18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Act 3: Pull-back macro revealing ceramic & blown-glass nebulizer vessel
  if (pPullback > 0.01 && pReveal < 0.98) {
    ctx.save();
    ctx.globalAlpha = pPullback * (1 - pReveal * 0.72);
    const scale = 1.65 - pPullback * 0.65;
    ctx.translate(W * 0.5, H * 0.54);
    ctx.scale(scale, scale);

    // Stacked architectural fragrance bands inside vessel silhouette
    const bandW = 540;
    const bandH = 380;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-bandW / 2, -bandH / 2, bandW, bandH, 110);
    ctx.clip();

    ctx.fillStyle = "#f2e7df";
    ctx.fillRect(-bandW / 2, -bandH / 2, bandW, bandH * 0.36);
    ctx.fillStyle = "#0a2a9c";
    ctx.fillRect(-bandW / 2, -bandH / 2 + bandH * 0.36, bandW, bandH * 0.32);
    ctx.fillStyle = "#b87a1e";
    ctx.fillRect(-bandW / 2, -bandH / 2 + bandH * 0.68, bandW, bandH * 0.34);
    ctx.restore();

    // Dark obsidian rim detail for "Respira." contrast
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.roundRect(-bandW / 2, -bandH / 2, bandW, bandH, 110);
    ctx.stroke();
    ctx.restore();
  }

  // Act 4: Warm sunlit architectural reveal — diffuser on travertine console releasing all three scent ribbons
  if (pReveal > 0.01) {
    ctx.save();
    ctx.globalAlpha = pReveal;

    // Warm architectural wall gradient
    const wallGrad = ctx.createLinearGradient(0, 0, 0, H);
    wallGrad.addColorStop(0, "#e9ddd6");
    wallGrad.addColorStop(0.68, "#dfd1c8");
    wallGrad.addColorStop(1, "#cdbdb2");
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, W, H);

    // Soft architectural window light shaft
    ctx.fillStyle = "rgba(255, 250, 245, 0.34)";
    ctx.beginPath();
    ctx.moveTo(420, 0);
    ctx.lineTo(1180, 0);
    ctx.lineTo(1360, H);
    ctx.lineTo(240, H);
    ctx.closePath();
    ctx.fill();

    // Travertine stone console table
    ctx.fillStyle = "#c9b7aa";
    ctx.fillRect(210, 690, 1180, 210);
    ctx.fillStyle = "#b5a091";
    ctx.fillRect(210, 690, 1180, 14);

    // Rising tri-band scented mist aura behind central ceramic diffuser
    const plumeScale = 0.6 + pReveal * 0.4;
    ctx.save();
    ctx.translate(W * 0.5, 435);
    ctx.scale(plumeScale, plumeScale);

    ctx.fillStyle = "rgba(10, 42, 156, 0.14)";
    ctx.beginPath();
    ctx.ellipse(-65, -75, 195, 110, -0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(122, 74, 0, 0.14)";
    ctx.beginPath();
    ctx.ellipse(85, -45, 185, 95, 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Central sculptural matte-ceramic diffuser with tri-band decorative glaze
    const dx = W * 0.5;
    const dy = 690;

    // Soft cast shadow
    ctx.fillStyle = "rgba(16, 13, 12, 0.16)";
    ctx.beginPath();
    ctx.ellipse(dx, dy + 8, 148, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Diffuser body
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(dx - 118, dy);
    ctx.bezierCurveTo(dx - 132, dy - 140, dx - 92, dy - 265, dx - 44, dy - 312);
    ctx.lineTo(dx + 44, dy - 312);
    ctx.bezierCurveTo(dx + 92, dy - 265, dx + 132, dy - 140, dx + 118, dy);
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = "#f4ebe4";
    ctx.fillRect(dx - 150, dy - 320, 300, 120);
    ctx.fillStyle = "#0a2a9c";
    ctx.fillRect(dx - 150, dy - 200, 300, 96);
    ctx.fillStyle = "#b87a1e";
    ctx.fillRect(dx - 150, dy - 104, 300, 110);
    ctx.restore();

    // Diffuser crisp nozzle collar
    ctx.fillStyle = "#100d0c";
    ctx.beginPath();
    ctx.roundRect(dx - 46, dy - 322, 92, 16, 8);
    ctx.fill();

    // Accompanying amber oil apothecary bottle (left) and reed mikado (right)
    ctx.fillStyle = "#7a4a00";
    ctx.beginPath();
    ctx.roundRect(dx - 235, dy - 118, 64, 118, 12);
    ctx.fill();
    ctx.fillStyle = "#100d0c";
    ctx.fillRect(dx - 216, dy - 144, 26, 26);

    ctx.fillStyle = "#f3eae2";
    ctx.beginPath();
    ctx.roundRect(dx + 178, dy - 126, 74, 126, 16);
    ctx.fill();
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 4;
    for (let s = -2; s <= 2; s++) {
      ctx.beginPath();
      ctx.moveTo(dx + 215 + s * 5, dy - 126);
      ctx.lineTo(dx + 215 + s * 22, dy - 248 + Math.abs(s) * 8);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Continuous Crimson Essence Thread & Floating Botanical Drop (connecting all 5 acts)
  ctx.save();
  const threadProgress = clamp(t / 15, 0, 1);
  const ballX =
    t < 11.5
      ? 240 + Math.sin(t * 0.62) * 320 + (t / 11.5) * 760
      : 1000 + (W * 0.5 - 1000) * seg(t, 11.5, 14.2);
  const ballY =
    t < 11.5
      ? 535 - Math.abs(Math.sin(t * 1.15)) * 210
      : 470 + (342 - 470) * seg(t, 11.5, 14.2);
  const ballR = t < 11.5 ? 54 - seg(t, 6, 11.5) * 18 : 36 - seg(t, 11.5, 14.2) * 12;

  ctx.strokeStyle = "#c8101a";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 650);
  ctx.bezierCurveTo(
    ballX * 0.35,
    680 - threadProgress * 190,
    ballX * 0.7,
    ballY + 135,
    ballX,
    ballY
  );
  ctx.stroke();

  // Crimson essence sphere / drop
  const sphereGrad = ctx.createRadialGradient(
    ballX - ballR * 0.32,
    ballY - ballR * 0.32,
    ballR * 0.1,
    ballX,
    ballY,
    ballR
  );
  sphereGrad.addColorStop(0, "#ef2a35");
  sphereGrad.addColorStop(0.65, "#c8101a");
  sphereGrad.addColorStop(1, "#7d070d");
  ctx.fillStyle = sphereGrad;
  ctx.beginPath();
  ctx.arc(ballX, ballY, ballR, 0, Math.PI * 2);
  ctx.fill();

  // Five delicate curved aroma contours across the crimson sphere (Ravel visual signature)
  ctx.strokeStyle = "#7d070d";
  ctx.lineWidth = 2.2;
  for (let k = -2; k <= 2; k++) {
    ctx.beginPath();
    ctx.arc(ballX + k * ballR * 0.22, ballY, ballR * 0.78, -0.95, 0.95);
    ctx.stroke();
  }
  ctx.restore();
}

export default function RavelAromaScrollFilm() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const railDiscRef = useRef<HTMLDivElement | null>(null);
  const s0Ref = useRef<HTMLDivElement | null>(null);
  const s1Ref = useRef<HTMLDivElement | null>(null);
  const s2Ref = useRef<HTMLDivElement | null>(null);
  const s3Ref = useRef<HTMLDivElement | null>(null);
  const s4Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const virtualCanvas = document.createElement("canvas");
    virtualCanvas.width = 1600;
    virtualCanvas.height = 900;
    const vctx = virtualCanvas.getContext("2d");
    if (!vctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stageHeight = window.innerHeight || 1;
    let railTravel = 240;
    let isMobile = false;
    let cw = 1;
    let ch = 1;
    let s = 0;
    let lastDrawnS = -999;
    let lastTs = performance.now();
    let rafId = 0;

    const overlaySpecs: Array<{
      el: HTMLDivElement | null;
      timings: [number, number, number, number];
    }> = [
      { el: s0Ref.current, timings: [-1, -0.5, 0.3, 0.55] },
      { el: s1Ref.current, timings: [1.4, 1.65, 2.05, 2.25] },
      { el: s2Ref.current, timings: [2.85, 3.1, 3.55, 3.75] },
      { el: s3Ref.current, timings: [4.2, 4.32, 4.55, 4.68] },
      { el: s4Ref.current, timings: [5.15, 5.5, 9, 10] },
    ];

    function layout() {
      if (!canvas) return;
      stageHeight = Math.max(1, window.innerHeight);
      isMobile = window.innerWidth <= 760 || window.innerHeight > window.innerWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 2 : 1.5);
      cw = Math.max(1, Math.round(window.innerWidth * dpr));
      ch = Math.max(1, Math.round(stageHeight * dpr));
      canvas.width = cw;
      canvas.height = ch;

      if (railRef.current) {
        railTravel = Math.max(40, railRef.current.clientHeight - 22);
      }
      lastDrawnS = -999;
    }

    function drawFrame(currentS: number) {
      if (!ctx || !vctx) return;
      let t = evalFilmTime(clamp(currentS, 0, 6));
      if (reducedMotion) {
        if (currentS < 0.9) t = 0;
        else if (currentS < 2.5) t = 5.04;
        else if (currentS < 4.0) t = 7.62;
        else if (currentS < 5.0) t = 11.0;
        else t = 15.0;
      }
      const frameIdx = clamp(Math.round(t * 24), 0, 360);
      renderAromaSceneToVirtual(vctx, t);

      if (!isMobile) {
        const scale = Math.max(cw / 1600, ch / 900);
        const dw = 1600 * scale;
        const dh = 900 * scale;
        const dx = (cw - dw) / 2;
        const dy = (ch - dh) / 2;
        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(virtualCanvas, dx, dy, dw, dh);
      } else {
        const sky = getSkyColor(frameIdx);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, cw, ch);

        const zoom = evalZoom(t);
        const pan = evalPan(t);
        const a = cw / zoom;
        const h = (a * 900) / 1600;
        const x = clamp(cw / 2 - pan * a, cw - a, 0);
        const y = ch - h;
        ctx.drawImage(virtualCanvas, x, y, a, h);

        const fadeH = h * 0.13;
        const g = ctx.createLinearGradient(0, y, 0, y + fadeH);
        g.addColorStop(0, sky);
        g.addColorStop(1, "rgba(228,217,212,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, y - 2, cw, fadeH + 4);
      }
    }

    function updateOverlays(currentS: number) {
      for (const spec of overlaySpecs) {
        const el = spec.el;
        if (!el) continue;
        const [inFrom, inTo, outFrom, outTo] = spec.timings;
        const visible = currentS >= inFrom && currentS <= outTo + 0.1;
        el.style.visibility = visible ? "visible" : "hidden";
        if (!visible) continue;

        const lines = el.querySelectorAll<HTMLElement>(".ln > span");
        lines.forEach((span, idx) => {
          const gap = (inTo - inFrom) * 0.18 * idx;
          const a = easeOutCubic(seg(currentS, inFrom + gap, inTo + gap));
          const b = seg(currentS, outFrom, outTo);
          const ty = (1 - a - b * b) * 112;
          span.style.transform = `translate3d(0, ${ty.toFixed(2)}%, 0)`;
        });

        const fades = el.querySelectorAll<HTMLElement>("[data-fade]");
        fades.forEach((node) => {
          const a = easeOutCubic(seg(currentS, inFrom, inTo));
          const b = seg(currentS, outFrom, outTo);
          node.style.opacity = `${(a * (1 - b)).toFixed(3)}`;
        });
      }

      if (railRef.current && railDiscRef.current) {
        const p = clamp(currentS / 6, 0, 1);
        railDiscRef.current.style.transform = `translate3d(0, ${(p * railTravel).toFixed(1)}px, 0) rotate(${(p * 900).toFixed(1)}deg)`;
        railRef.current.style.opacity = currentS > 6.3 ? "0" : "1";
      }

      window.dispatchEvent(new CustomEvent("miaroma-film-scroll", { detail: { s: currentS } }));
    }

    function tick(now: number) {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;

      const goal = window.scrollY / stageHeight;
      if (reducedMotion) {
        s = goal;
      } else {
        const diff = goal - s;
        if (Math.abs(diff) < 0.0003) {
          s = goal;
        } else {
          s += diff * (1 - Math.exp(-dt / 0.1));
        }
      }

      if (Math.abs(s - lastDrawnS) > 0.0001) {
        if (s <= 7.1) {
          drawFrame(s);
        }
        updateOverlays(s);
        lastDrawnS = s;
      }

      rafId = requestAnimationFrame(tick);
    }

    layout();
    s = window.scrollY / stageHeight;
    drawFrame(s);
    updateOverlays(s);

    window.addEventListener("resize", layout, { passive: true });
    window.addEventListener("load", layout, { passive: true });
    document.fonts?.ready.then(layout).catch(() => {});
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", layout);
      window.removeEventListener("load", layout);
    };
  }, []);

  return (
    <>
      {/* Fixed Right-Edge Scent Progress Rail */}
      <div ref={railRef} className="ravel-rail" aria-hidden="true">
        <div className="ravel-rail-line" />
        <div ref={railDiscRef} className="ravel-rail-disc">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
            <circle cx="12" cy="12" r="10.5" fill="#c8101a" />
            <path d="M5 9.5C9 7.5 15 7.5 19 9.5" stroke="#7d070d" strokeWidth="1.2" />
            <path d="M4.2 12.5C9 10.6 15 10.6 19.8 12.5" stroke="#7d070d" strokeWidth="1.2" />
            <path d="M5.5 15.8C9.5 14 14.5 14 18.5 15.8" stroke="#7d070d" strokeWidth="1.2" />
            <path d="M9.5 3.6C7.5 8.5 7.5 15.5 9.5 20.4" stroke="#7d070d" strokeWidth="1.2" />
            <path d="M14.5 3.6C16.5 8.5 16.5 15.5 14.5 20.4" stroke="#7d070d" strokeWidth="1.2" />
          </svg>
        </div>
      </div>

      {/* Pinned Full-Screen Scroll-Scrubbed Aroma Film */}
      <div id="top" ref={wrapRef} className="ravel-film-wrap">
        <div className="ravel-stage">
          <canvas
            id="film"
            ref={canvasRef}
            role="img"
            aria-label="Una gota carmesí de esencia recorre paisajes de cerámica crema, bruma fría azul cobalto y dunas de ámbar hasta revelarse dentro de un difusor arquitectónico"
          />

          {/* Overlay s0 */}
          <div ref={s0Ref} id="s0" className="ravel-say">
            <div
              className="ravel-say-s0 absolute"
              style={{ left: "var(--pad)", top: "14%" }}
            >
              <h1
                className="ravel-h"
                style={{ fontSize: "clamp(48px, 7.2vw, 132px)" }}
              >
                <span className="ln">
                  <span>Todo empieza con</span>
                </span>
                <span className="ln">
                  <span>una gota.</span>
                </span>
              </h1>
              <p className="sub mt-[0.9em] text-[#100d0c]">
                <span className="ln">
                  <span>Aromatización inteligente para hogares, oficinas y hoteles.</span>
                </span>
              </p>
            </div>
          </div>

          {/* Overlay s1 */}
          <div ref={s1Ref} id="s1" className="ravel-say">
            <div
              className="ravel-say-s1 absolute"
              style={{ left: "45%", top: "34%" }}
            >
              <h2 className="big" style={{ color: "var(--cobalt)" }}>
                <span className="ln">
                  <span>Bruma.</span>
                </span>
              </h2>
              <p className="sub text-[#100d0c]">
                <span className="ln">
                  <span>Aire frío puro sin saturar ni humedecer.</span>
                </span>
              </p>
              <div data-fade="">
                <a href="#aire-frio" className="more">
                  Ver nebulizadores
                </a>
              </div>
            </div>
          </div>

          {/* Overlay s2 */}
          <div ref={s2Ref} id="s2" className="ravel-say">
            <div
              className="ravel-say-s2 absolute"
              style={{ left: "var(--pad)", top: "13%" }}
            >
              <h2 className="big" style={{ color: "var(--ochre)" }}>
                <span className="ln">
                  <span>Ámbar.</span>
                </span>
              </h2>
              <p className="sub text-[#100d0c]">
                <span className="ln">
                  <span>Notas de hotel cinco estrellas que permanecen.</span>
                </span>
              </p>
            </div>
          </div>

          {/* Overlay s3 */}
          <div ref={s3Ref} id="s3" className="ravel-say">
            <p
              className="ravel-say-s3 absolute font-black tracking-[-0.055em] text-white drop-shadow"
              style={{ left: "62%", top: "60%", fontSize: "clamp(34px, 4.6vw, 84px)", lineHeight: 0.9 }}
            >
              <span className="ln">
                <span>Respira.</span>
              </span>
            </p>
          </div>

          {/* Overlay s4 */}
          <div ref={s4Ref} id="s4" className="ravel-say">
            <h2
              className="ravel-say-s4-h2 ravel-h absolute flex items-baseline justify-between"
              style={{
                left: "var(--pad)",
                right: "calc(var(--pad) + 36px)",
                top: "11%",
                fontSize: "clamp(54px, 11vw, 200px)",
              }}
            >
              <span className="ln">
                <span>Un</span>
              </span>
              <span className="ln">
                <span>aroma.</span>
              </span>
            </h2>

            <p
              className="ravel-say-s4-sub sub absolute text-[#100d0c]"
              style={{ left: "var(--pad)", bottom: "36px", maxWidth: "14em" }}
            >
              <span className="ln">
                <span>Cada estancia afinada en</span>
              </span>
              <span className="ln">
                <span>intensidad y costo mensual.</span>
              </span>
            </p>

            <div
              data-fade=""
              className="ravel-say-s4-btn absolute"
              style={{ right: "calc(var(--pad) + 36px)", bottom: "32px" }}
            >
              <a href="#herramientas" className="btn">
                Elegir mi difusor
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
