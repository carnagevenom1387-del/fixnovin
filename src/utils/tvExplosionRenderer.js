/**
 * Procedural 6-layer 3D isometric TV explosion renderer for FixNovin.
 * Pre-renders high-detail hardware layer textures onto offscreen canvases once,
 * then projects all layers + extruded metallic edges + CAD guide rails at 60fps.
 */

const TEX_W = 960;
const TEX_H = 540;
const MODEL_W = 1.62;
const MODEL_H = 0.911;

function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function createOffscreen(w = TEX_W, h = TEX_H) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

/* ---------- Layer 06: Rear Chassis / Back Cover ---------- */
function buildRearCoverTexture() {
  const c = createOffscreen();
  const ctx = c.getContext('2d');

  // Sculpted matte graphite aluminum composite shell
  const baseGrad = ctx.createLinearGradient(0, 0, TEX_W, TEX_H);
  baseGrad.addColorStop(0, '#1e2430');
  baseGrad.addColorStop(0.42, '#131720');
  baseGrad.addColorStop(0.75, '#0d1017');
  baseGrad.addColorStop(1, '#1a202c');
  roundRectPath(ctx, 10, 10, TEX_W - 20, TEX_H - 20, 26);
  ctx.fillStyle = baseGrad;
  ctx.fill();

  // Subtle brushed metal horizontal grain
  ctx.save();
  roundRectPath(ctx, 10, 10, TEX_W - 20, TEX_H - 20, 26);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.025)';
  ctx.lineWidth = 1;
  for (let y = 14; y < TEX_H - 14; y += 4) {
    ctx.beginPath();
    ctx.moveTo(10, y);
    ctx.lineTo(TEX_W - 10, y);
    ctx.stroke();
  }

  // Molded recessed center electronics bay
  roundRectPath(ctx, 110, 100, TEX_W - 220, TEX_H - 155, 22);
  ctx.fillStyle = '#0e1219';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148,163,184,0.16)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Subtle geometric stamped stiffening ribs
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 1.5;
  for (let x = 150; x < TEX_W - 150; x += 68) {
    ctx.beginPath();
    ctx.moveTo(x, 120);
    ctx.lineTo(x, TEX_H - 75);
    ctx.stroke();
  }

  // Upper horizontal thermal ventilation grille slots
  for (let row = 0; row < 4; row += 1) {
    const gy = 48 + row * 11;
    for (let x = 150; x < TEX_W - 150; x += 28) {
      roundRectPath(ctx, x, gy, 20, 5, 2.5);
      ctx.fillStyle = '#05070a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(148,163,184,0.12)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  }

  // Bottom speaker acoustic grille vents
  for (const sx of [125, TEX_W - 315]) {
    for (let row = 0; row < 3; row += 1) {
      for (let i = 0; i < 12; i += 1) {
        ctx.beginPath();
        ctx.arc(sx + i * 16, TEX_H - 42 + row * 8, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = '#050608';
        ctx.fill();
      }
    }
  }

  // VESA 400x400 mounting plate & 4 machined bosses
  const vSize = 180;
  const vx = (TEX_W - vSize) / 2;
  const vy = (TEX_H - vSize) / 2 + 12;
  roundRectPath(ctx, vx - 24, vy - 24, vSize + 48, vSize + 48, 16);
  ctx.fillStyle = 'rgba(15,23,42,0.55)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148,163,184,0.22)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const bosses = [
    [vx, vy],
    [vx + vSize, vy],
    [vx, vy + vSize],
    [vx + vSize, vy + vSize],
  ];
  for (const [bx, by] of bosses) {
    ctx.beginPath();
    ctx.arc(bx, by, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#263042';
    ctx.fill();
    ctx.strokeStyle = 'rgba(226,232,240,0.3)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(bx, by, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#070a10';
    ctx.fill();
  }

  // Minimal rear laser-etched service mark
  ctx.font = '600 18px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = 'rgba(148,163,184,0.35)';
  ctx.textAlign = 'center';
  ctx.fillText('FIXNOVIN · PRO CHASSIS · VESA 400×400', TEX_W / 2, TEX_H / 2 + 18);

  // Corner mounting screw recesses
  for (const [cx, cy] of [
    [36, 36],
    [TEX_W - 36, 36],
    [36, TEX_H - 36],
    [TEX_W - 36, TEX_H - 36],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#06080c';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148,163,184,0.28)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Rear chamfer border
  ctx.restore();
  roundRectPath(ctx, 10, 10, TEX_W - 20, TEX_H - 20, 26);
  ctx.strokeStyle = 'rgba(148,163,184,0.32)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  return c;
}

/* ---------- Layer 05: Power Supply Board (SMPS PSU) ---------- */
function buildPowerBoardTexture() {
  const c = createOffscreen();
  const ctx = c.getContext('2d');

  // Transparent outer frame with realistic offset mounted PSU sub-chassis
  const bx = 92;
  const by = 92;
  const bw = 420;
  const bh = 356;

  // Translucent anodized mounting rail outline hinting full TV mount geometry
  roundRectPath(ctx, 20, 20, TEX_W - 40, TEX_H - 40, 20);
  ctx.strokeStyle = 'rgba(251,191,36,0.16)';
  ctx.setLineDash([10, 8]);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.setLineDash([]);

  // Thin power cable harness running toward mainboard zone
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(bx + bw, by + 115);
  ctx.lineTo(bx + bw + 120, by + 115);
  ctx.stroke();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bx + bw, by + 126);
  ctx.lineTo(bx + bw + 120, by + 126);
  ctx.stroke();

  // Industrial matte charcoal-amber PCB substrate
  const pcbGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
  pcbGrad.addColorStop(0, '#2a2417');
  pcbGrad.addColorStop(0.5, '#1b1811');
  pcbGrad.addColorStop(1, '#12100b');
  roundRectPath(ctx, bx, by, bw, bh, 14);
  ctx.fillStyle = pcbGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(251,191,36,0.52)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // High-voltage copper traces
  ctx.strokeStyle = 'rgba(245,158,11,0.34)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i += 1) {
    const ty = by + 36 + i * 36;
    ctx.beginPath();
    ctx.moveTo(bx + 22, ty);
    ctx.lineTo(bx + 110 + (i % 3) * 28, ty);
    ctx.lineTo(bx + 145 + (i % 3) * 28, ty + 14);
    ctx.lineTo(bx + bw - 26, ty + 14);
    ctx.stroke();
  }

  // Isolation barrier dashed silkscreen (HOT / COLD side)
  ctx.strokeStyle = 'rgba(253,224,71,0.58)';
  ctx.setLineDash([7, 5]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx + 225, by + 16);
  ctx.lineTo(bx + 225, by + bh - 16);
  ctx.stroke();
  ctx.setLineDash([]);

  // Large high-voltage switching transformer (yellow tape core)
  roundRectPath(ctx, bx + 172, by + 92, 108, 126, 8);
  const trGrad = ctx.createLinearGradient(bx + 172, by + 92, bx + 280, by + 218);
  trGrad.addColorStop(0, '#f59e0b');
  trGrad.addColorStop(0.55, '#b45309');
  trGrad.addColorStop(1, '#78350f');
  ctx.fillStyle = trGrad;
  ctx.fill();
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Transformer ferrite E-core cap
  roundRectPath(ctx, bx + 188, by + 112, 76, 86, 4);
  ctx.fillStyle = '#18181b';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.stroke();

  // Large primary electrolytic capacitors (with vented aluminum tops)
  const bigCaps = [
    [bx + 68, by + 100, 26],
    [bx + 68, by + 166, 26],
    [bx + 68, by + 232, 26],
    [bx + 340, by + 228, 18],
    [bx + 382, by + 228, 18],
    [bx + 340, by + 278, 18],
  ];
  for (const [cx, cy, r] of bigCaps) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Brushed cap top + K vent lines
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
    ctx.fillStyle = '#cbd5e1';
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.48, cy);
    ctx.lineTo(cx + r * 0.48, cy);
    ctx.moveTo(cx, cy - r * 0.48);
    ctx.lineTo(cx, cy + r * 0.48);
    ctx.stroke();
  }

  // Finned aluminum heatsinks
  for (const [hx, hy, hw, hh] of [
    [bx + 114, by + 32, 92, 34],
    [bx + 306, by + 40, 86, 98],
  ]) {
    roundRectPath(ctx, hx, hy, hw, hh, 4);
    ctx.fillStyle = '#334155';
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    for (let s = 10; s < hw - 6; s += 11) {
      ctx.beginPath();
      ctx.moveTo(hx + s, hy + 2);
      ctx.lineTo(hx + s, hy + hh - 2);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  // AC inlet socket & glass fuse
  roundRectPath(ctx, bx + 20, by + 292, 54, 40, 5);
  ctx.fillStyle = '#09090b';
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.stroke();
  roundRectPath(ctx, bx + 98, by + 300, 62, 16, 6);
  ctx.fillStyle = 'rgba(226,232,240,0.45)';
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.stroke();

  // Silkscreen labels
  ctx.font = '700 14px ui-monospace, SFMono-Regular, monospace';
  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'left';
  ctx.fillText('SMPS PSU · 400V PFC', bx + 22, by + 28);
  ctx.fillStyle = 'rgba(253,230,138,0.85)';
  ctx.fillText('LED DRV OUT', bx + 290, by + bh - 20);
  ctx.fillText('AC IN', bx + 22, by + 284);

  // Subtle corner power screw rings
  for (const [sx, sy] of [
    [bx + 14, by + 14],
    [bx + bw - 14, by + 14],
    [bx + 14, by + bh - 14],
    [bx + bw - 14, by + bh - 14],
  ]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#eab308';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(sx, sy, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#18181b';
    ctx.fill();
  }

  return c;
}

/* ---------- Layer 04: Mainboard / SoC & Logic ---------- */
function buildMainboardTexture() {
  const c = createOffscreen();
  const ctx = c.getContext('2d');

  // Subtle frame footprint so the layer aligns cleanly in the TV silhouette
  roundRectPath(ctx, 20, 20, TEX_W - 40, TEX_H - 40, 20);
  ctx.strokeStyle = 'rgba(52,211,153,0.16)';
  ctx.setLineDash([10, 8]);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.setLineDash([]);

  const bx = 456;
  const by = 104;
  const bw = 412;
  const bh = 336;

  // Deep emerald/teal matte logic PCB
  const pcbGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
  pcbGrad.addColorStop(0, '#0c3532');
  pcbGrad.addColorStop(0.55, '#072424');
  pcbGrad.addColorStop(1, '#041718');
  roundRectPath(ctx, bx, by, bw, bh, 14);
  ctx.fillStyle = pcbGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(52,211,153,0.58)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // High-speed differential copper traces
  ctx.strokeStyle = 'rgba(52,211,153,0.28)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 14; i += 1) {
    const startY = by + 40 + i * 20;
    ctx.beginPath();
    ctx.moveTo(bx + 18, startY);
    ctx.lineTo(bx + 120 + (i % 4) * 14, startY);
    ctx.lineTo(bx + 150 + (i % 4) * 14, startY + (i % 2 === 0 ? -12 : 12));
    ctx.lineTo(bx + bw - 34, startY + (i % 2 === 0 ? -12 : 12));
    ctx.stroke();
  }

  // Central SoC processor with brushed aluminum heatsink
  const sx = bx + 136;
  const sy = by + 94;
  roundRectPath(ctx, sx, sy, 126, 126, 10);
  const hsGrad = ctx.createLinearGradient(sx, sy, sx + 126, sy + 126);
  hsGrad.addColorStop(0, '#64748b');
  hsGrad.addColorStop(0.45, '#1e293b');
  hsGrad.addColorStop(1, '#475569');
  ctx.fillStyle = hsGrad;
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Heatsink cross slots
  ctx.strokeStyle = 'rgba(2,6,23,0.75)';
  ctx.lineWidth = 4;
  for (let k = 18; k < 120; k += 18) {
    ctx.beginPath();
    ctx.moveTo(sx + k, sy + 10);
    ctx.lineTo(sx + k, sy + 116);
    ctx.stroke();
  }

  // Chip label badge
  roundRectPath(ctx, sx + 22, sy + 44, 82, 38, 6);
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.font = '700 12px ui-monospace, SFMono-Regular, monospace';
  ctx.fillStyle = '#5eead4';
  ctx.textAlign = 'center';
  ctx.fillText('4K SoC', sx + 63, sy + 62);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 9px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText('AI-ENGINE', sx + 63, sy + 75);

  // DDR RAM & eMMC IC packages
  const chips = [
    [bx + 44, by + 100, 62, 42, 'DDR4'],
    [bx + 44, by + 160, 62, 42, 'DDR4'],
    [bx + 292, by + 98, 52, 46, 'eMMC'],
    [bx + 150, by + 244, 48, 34, 'AUDIO'],
    [bx + 220, by + 244, 52, 34, 'WIFI'],
  ];
  for (const [cx, cy, cw, ch, lbl] of chips) {
    roundRectPath(ctx, cx, cy, cw, ch, 4);
    ctx.fillStyle = '#090d14';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148,163,184,0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.font = '600 10px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = '#cbd5e1';
    ctx.textAlign = 'center';
    ctx.fillText(lbl, cx + cw / 2, cy + ch / 2 + 4);
  }

  // Right-side HDMI / USB / LAN / Optical port bank
  const ports = ['HDMI 2.1', 'HDMI eARC', 'HDMI 3', 'USB 3.0', 'LAN', 'OPTICAL'];
  ports.forEach((p, idx) => {
    const py = by + 44 + idx * 44;
    roundRectPath(ctx, bx + bw - 34, py, 32, 30, 4);
    ctx.fillStyle = idx < 3 ? '#cbd5e1' : '#94a3b8';
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    roundRectPath(ctx, bx + bw - 26, py + 7, 18, 16, 2);
    ctx.fillStyle = '#020617';
    ctx.fill();

    ctx.font = '600 8px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = '#a7f3d0';
    ctx.textAlign = 'right';
    ctx.fillText(p, bx + bw - 42, py + 19);
  });

  // LVDS / V-by-One ribbon socket along top
  roundRectPath(ctx, bx + 114, by + 16, 174, 22, 4);
  ctx.fillStyle = '#111827';
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  for (let gx = bx + 124; gx < bx + 280; gx += 6) {
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(gx, by + 20, 3, 14);
  }

  // Small gold mounting holes
  for (const [mx, my] of [
    [bx + 16, by + 16],
    [bx + bw - 50, by + 16],
    [bx + 16, by + bh - 16],
    [bx + bw - 50, by + bh - 16],
  ]) {
    ctx.beginPath();
    ctx.arc(mx, my, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#34d399';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(mx, my, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#020617';
    ctx.fill();
  }

  ctx.font = '700 13px ui-monospace, SFMono-Regular, monospace';
  ctx.fillStyle = '#6ee7b7';
  ctx.textAlign = 'left';
  ctx.fillText('MAINBOARD · LOGIC & I/O', bx + 22, by + 318);

  return c;
}

/* ---------- Layer 03: Backlight / Optical Diffuser Matrix ---------- */
function buildBacklightTexture() {
  const c = createOffscreen();
  const ctx = c.getContext('2d');

  // Optical light guide & frosted sheet
  const bg = ctx.createRadialGradient(TEX_W / 2, TEX_H / 2, 40, TEX_W / 2, TEX_H / 2, 540);
  bg.addColorStop(0, '#e0f7ff');
  bg.addColorStop(0.45, '#bae6fd');
  bg.addColorStop(0.85, '#38bdf8');
  bg.addColorStop(1, '#0284c7');
  roundRectPath(ctx, 18, 18, TEX_W - 36, TEX_H - 36, 18);
  ctx.fillStyle = bg;
  ctx.fill();

  // Horizontal aluminum LED strips behind diffuser
  const rows = 5;
  const cols = 10;
  for (let r = 0; r < rows; r += 1) {
    const ry = 76 + r * 96;
    ctx.fillStyle = 'rgba(15,23,42,0.12)';
    ctx.fillRect(58, ry - 8, TEX_W - 116, 16);

    for (let col = 0; col < cols; col += 1) {
      const lx = 96 + col * ((TEX_W - 192) / (cols - 1));
      const lensGlow = ctx.createRadialGradient(lx, ry, 2, lx, ry, 42);
      lensGlow.addColorStop(0, 'rgba(255,255,255,0.98)');
      lensGlow.addColorStop(0.32, 'rgba(224,242,254,0.82)');
      lensGlow.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = lensGlow;
      ctx.beginPath();
      ctx.arc(lx, ry, 42, 0, Math.PI * 2);
      ctx.fill();

      // Optical dome ring
      ctx.beginPath();
      ctx.arc(lx, ry, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = 'rgba(14,165,233,0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  // Optical prism grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1;
  for (let x = 72; x < TEX_W - 72; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 26);
    ctx.lineTo(x, TEX_H - 26);
    ctx.stroke();
  }
  for (let y = 52; y < TEX_H - 52; y += 48) {
    ctx.beginPath();
    ctx.moveTo(26, y);
    ctx.lineTo(TEX_W - 26, y);
    ctx.stroke();
  }

  roundRectPath(ctx, 18, 18, TEX_W - 36, TEX_H - 36, 18);
  ctx.strokeStyle = 'rgba(224,242,254,0.9)';
  ctx.lineWidth = 3;
  ctx.stroke();

  return c;
}

/* ---------- Layer 02: Display Panel (OLED / QLED Glass) ---------- */
function buildDisplayPanelTexture() {
  const c = createOffscreen();
  const ctx = c.getContext('2d');

  // Deep obsidian glass surface
  const bg = ctx.createLinearGradient(0, 0, TEX_W, TEX_H);
  bg.addColorStop(0, '#040812');
  bg.addColorStop(0.5, '#070f20');
  bg.addColorStop(1, '#02050c');
  roundRectPath(ctx, 16, 16, TEX_W - 32, TEX_H - 32, 16);
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.save();
  roundRectPath(ctx, 16, 16, TEX_W - 32, TEX_H - 32, 16);
  ctx.clip();

  // Apple Pro-inspired luminous abstract wallpaper ribbon
  const orb1 = ctx.createRadialGradient(TEX_W * 0.34, TEX_H * 0.44, 10, TEX_W * 0.34, TEX_H * 0.44, 340);
  orb1.addColorStop(0, 'rgba(56,189,248,0.68)');
  orb1.addColorStop(0.45, 'rgba(14,165,233,0.22)');
  orb1.addColorStop(1, 'rgba(2,6,23,0)');
  ctx.fillStyle = orb1;
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  const orb2 = ctx.createRadialGradient(TEX_W * 0.72, TEX_H * 0.56, 10, TEX_W * 0.72, TEX_H * 0.56, 300);
  orb2.addColorStop(0, 'rgba(34,211,238,0.52)');
  orb2.addColorStop(0.5, 'rgba(99,102,241,0.26)');
  orb2.addColorStop(1, 'rgba(2,6,23,0)');
  ctx.fillStyle = orb2;
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // Flowing sculpted optical wave bands
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-20, TEX_H * (0.64 - i * 0.06));
    ctx.bezierCurveTo(
      TEX_W * 0.25,
      TEX_H * (0.18 + i * 0.08),
      TEX_W * 0.62,
      TEX_H * (0.88 - i * 0.07),
      TEX_W + 20,
      TEX_H * (0.3 + i * 0.05)
    );
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(125,211,252,0.52)' : 'rgba(56,189,248,0.34)';
    ctx.lineWidth = 28 - i * 5;
    ctx.stroke();
  }

  // Subtle ultra-fine pixel matrix
  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  ctx.lineWidth = 1;
  for (let x = 32; x < TEX_W - 16; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 16);
    ctx.lineTo(x, TEX_H - 16);
    ctx.stroke();
  }

  // Diagonal glass reflection
  const sheen = ctx.createLinearGradient(0, 0, TEX_W * 0.65, TEX_H);
  sheen.addColorStop(0, 'rgba(255,255,255,0.12)');
  sheen.addColorStop(0.28, 'rgba(255,255,255,0.03)');
  sheen.addColorStop(0.55, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // Subtle on-screen minimal badge
  ctx.font = '600 18px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = 'rgba(224,242,254,0.72)';
  ctx.textAlign = 'center';
  ctx.fillText('4K UHD · QUANTUM MATRIX', TEX_W / 2, TEX_H * 0.52);

  // Bottom COF flex ribbon tabs (iconic real LCD/OLED teardown detail!)
  ctx.restore();
  for (let i = 0; i < 6; i += 1) {
    const fx = 148 + i * 116;
    roundRectPath(ctx, fx, TEX_H - 22, 68, 22, 3);
    ctx.fillStyle = '#b45309';
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(fx + 22, TEX_H - 16, 24, 9);
  }

  roundRectPath(ctx, 16, 16, TEX_W - 32, TEX_H - 32, 16);
  ctx.strokeStyle = 'rgba(125,211,252,0.72)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  return c;
}

/* ---------- Layer 01: Front Bezel / Anodized Aluminum Frame ---------- */
function buildFrontBezelTexture() {
  const c = createOffscreen();
  const ctx = c.getContext('2d');

  // Outer sleek metallic frame with transparent interior window
  const frameGrad = ctx.createLinearGradient(0, 0, TEX_W, TEX_H);
  frameGrad.addColorStop(0, '#475569');
  frameGrad.addColorStop(0.28, '#0f172a');
  frameGrad.addColorStop(0.55, '#334155');
  frameGrad.addColorStop(0.82, '#0b1018');
  frameGrad.addColorStop(1, '#64748b');

  ctx.save();
  roundRectPath(ctx, 8, 8, TEX_W - 16, TEX_H - 16, 26);
  ctx.moveTo(30, 26);
  // Punch hollow viewport opening using evenodd rule
  const ix = 28;
  const iy = 28;
  const iw = TEX_W - 56;
  const ih = TEX_H - 66;
  const ir = 12;
  ctx.moveTo(ix + ir, iy);
  ctx.lineTo(ix + iw - ir, iy);
  ctx.quadraticCurveTo(ix + iw, iy, ix + iw, iy + ir);
  ctx.lineTo(ix + iw, iy + ih - ir);
  ctx.quadraticCurveTo(ix + iw, iy + ih, ix + iw - ir, iy + ih);
  ctx.lineTo(ix + ir, iy + ih);
  ctx.quadraticCurveTo(ix, iy + ih, ix, iy + ih - ir);
  ctx.lineTo(ix, iy + ir);
  ctx.quadraticCurveTo(ix, iy, ix + ir, iy);
  ctx.closePath();

  ctx.fillStyle = frameGrad;
  ctx.fill('evenodd');
  ctx.restore();

  // Outer precision specular rim highlight
  roundRectPath(ctx, 8, 8, TEX_W - 16, TEX_H - 16, 26);
  ctx.strokeStyle = 'rgba(186,230,253,0.58)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Inner aperture chamfer line
  roundRectPath(ctx, 28, 28, TEX_W - 56, TEX_H - 66, 12);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Bottom chin IR sensor & soft cyan status LED bar
  roundRectPath(ctx, TEX_W / 2 - 42, TEX_H - 25, 84, 12, 6);
  ctx.fillStyle = '#090d14';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148,163,184,0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(TEX_W / 2, TEX_H - 19, 3, 0, Math.PI * 2);
  ctx.fillStyle = '#22d3ee';
  ctx.fill();
  const ledGlow = ctx.createRadialGradient(TEX_W / 2, TEX_H - 19, 1, TEX_W / 2, TEX_H - 19, 18);
  ledGlow.addColorStop(0, 'rgba(34,211,238,0.85)');
  ledGlow.addColorStop(1, 'rgba(34,211,238,0)');
  ctx.fillStyle = ledGlow;
  ctx.beginPath();
  ctx.arc(TEX_W / 2, TEX_H - 19, 18, 0, Math.PI * 2);
  ctx.fill();

  return c;
}

const LAYER_META = [
  { key: 'rear-cover', baseZ: -0.10, explodeZ: -1.42, thickness: 0.068, sideTop: '#2b3446', sideRight: '#111622', accent: '#94a3b8' },
  { key: 'power-board', baseZ: -0.055, explodeZ: -0.84, thickness: 0.032, sideTop: '#92400e', sideRight: '#451a03', accent: '#fbbf24' },
  { key: 'mainboard', baseZ: -0.015, explodeZ: -0.26, thickness: 0.032, sideTop: '#059669', sideRight: '#064e3b', accent: '#34d399' },
  { key: 'backlight', baseZ: 0.02, explodeZ: 0.30, thickness: 0.044, sideTop: '#7dd3fc', sideRight: '#0284c7', accent: '#22d3ee' },
  { key: 'display-panel', baseZ: 0.06, explodeZ: 0.88, thickness: 0.032, sideTop: '#38bdf8', sideRight: '#0c4a6e', accent: '#38bdf8' },
  { key: 'front-bezel', baseZ: 0.095, explodeZ: 1.46, thickness: 0.048, sideTop: '#64748b', sideRight: '#1e293b', accent: '#7dd3fc' },
];

export function createTVExplosionRenderer() {
  const textures = {
    'rear-cover': buildRearCoverTexture(),
    'power-board': buildPowerBoardTexture(),
    mainboard: buildMainboardTexture(),
    backlight: buildBacklightTexture(),
    'display-panel': buildDisplayPanelTexture(),
    'front-bezel': buildFrontBezelTexture(),
  };

  function render(ctx, width, height, progress, timeSec = 0) {
    const p = Math.max(0, Math.min(1, progress));
    const isDesktop = width >= 1024;
    const isCompact = width < 640;

    // Smooth easing curves for camera orbit and layer separation
    const smooth = (t) => t * t * (3 - 2 * t);
    const orbitT = smooth(Math.max(0, Math.min(1, (p - 0.04) / 0.30)));
    const explodeT = smooth(Math.max(0, Math.min(1, (p - 0.08) / 0.64)));

    // Yaw brings front bezel slightly right-forward so rear fans diagonally toward bottom-left
    const yaw = 0.14 + orbitT * 0.44;
    const pitch = 0.06 + orbitT * 0.22;

    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    // Subtle floating idle motion when exploded
    const floatAmp = 0.012 + explodeT * 0.014;
    const floatOffset = Math.sin(timeSec * 1.1) * floatAmp;

    // Exact responsive safe-zone framing for assembled hero (orbitT=0) -> exploded stage (orbitT=1)
    const lerp = (a, b, t) => a + (b - a) * t;

    // Assembled TV safe zone strictly between top Hero copy/CTAs and bottom stepper rail
    const heroSafeTop = isDesktop
      ? Math.min(358, Math.max(305, height * 0.405))
      : isCompact
        ? Math.min(356, Math.max(326, height * 0.43))
        : Math.min(360, Math.max(320, height * 0.415));
    const heroSafeBottom = isDesktop ? 116 : 112;
    const heroAvailH = Math.max(148, height - heroSafeTop - heroSafeBottom);
    const heroAvailW = isDesktop ? width * 0.56 : width * (isCompact ? 0.86 : 0.72);

    const cx0 = width * 0.50;
    const cy0 = heroSafeTop + heroAvailH * 0.455;
    const unit0 = Math.min(heroAvailW / (MODEL_W * 2), (heroAvailH * 0.82) / (MODEL_H * 2.18));

    // Exploded showcase safe zone: keeps clear of RTL right-side glass card (desktop)
    // and clear of bottom callout sheet (mobile/tablet)
    const rightCardReserve = isDesktop ? (width >= 1280 ? 456 : 420) : 0;
    const leftEdgePad = isDesktop ? 56 : 20;
    const explodedAvailW = isDesktop
      ? Math.max(320, width - rightCardReserve - leftEdgePad)
      : width - 40;
    const explodedTopPad = isDesktop ? 92 : 76;
    const explodedBottomPad = isDesktop ? 104 : isCompact ? 344 : 330;
    const explodedAvailH = Math.max(170, height - explodedTopPad - explodedBottomPad);

    const cx1 = isDesktop
      ? leftEdgePad + explodedAvailW * 0.50
      : width * 0.50;
    const cy1 = explodedTopPad + explodedAvailH * 0.50;
    const unit1 = Math.min(explodedAvailW / 4.85, explodedAvailH / 2.78);

    const cx = lerp(cx0, cx1, orbitT);
    const cy = lerp(cy0, cy1, orbitT);
    const unit = lerp(unit0, unit1, explodeT);

    function project(x, y, z) {
      const x1 = x * cosY + z * sinY;
      const z1 = -x * sinY + z * cosY;
      const y2 = y * cosP - z1 * sinP;
      const z2 = y * sinP + z1 * cosP;
      // Subtle foreshortening factor keeps parallel edges sleek like CAD while giving true depth
      const depthScale = 1 + z2 * 0.055;
      return {
        x: cx + x1 * unit * depthScale,
        y: cy - y2 * unit * depthScale,
        z: z2,
      };
    }

    // Clear transparent canvas (background glow rendered cleanly by CSS + subtle radial here)
    ctx.clearRect(0, 0, width, height);

    // Studio floor ambient glow directly underneath the suspended hardware
    const glowGrad = ctx.createRadialGradient(cx, cy + unit * 0.22, unit * 0.12, cx, cy, unit * 2.15);
    glowGrad.addColorStop(0, `rgba(56,189,248,${0.14 + explodeT * 0.08})`);
    glowGrad.addColorStop(0.45, 'rgba(14,165,233,0.06)');
    glowGrad.addColorStop(1, 'rgba(4,5,7,0)');
    ctx.fillStyle = glowGrad;
    ctx.fillRect(0, 0, width, height);

    // Compute active spotlight layer index (0 = front-bezel .. 5 = rear-cover)
    let activeOrderIdx = -1;
    if (p >= 0.14 && p <= 0.96) {
      const seg = Math.min(5, Math.floor(((p - 0.14) / 0.82) * 6));
      activeOrderIdx = seg;
    }
    const activeLayerKeys = [
      'front-bezel',
      'display-panel',
      'backlight',
      'mainboard',
      'power-board',
      'rear-cover',
    ];
    const activeKey = activeOrderIdx >= 0 ? activeLayerKeys[activeOrderIdx] : null;

    // Precompute layer positions
    const layerStates = LAYER_META.map((meta, idx) => {
      const z = meta.baseZ + (meta.explodeZ - meta.baseZ) * explodeT + Math.sin(timeSec * 1.1 + idx * 0.45) * 0.008 * explodeT + floatOffset;
      return { ...meta, z };
    });

    // Precision dashed CAD corner guide rails connecting rear -> front
    if (explodeT > 0.06) {
      const zMin = layerStates[0].z;
      const zMax = layerStates[layerStates.length - 1].z;
      const corners = [
        [-MODEL_W, MODEL_H],
        [MODEL_W, MODEL_H],
        [-MODEL_W, -MODEL_H],
        [MODEL_W, -MODEL_H],
      ];
      ctx.save();
      ctx.strokeStyle = `rgba(125,211,252,${0.26 * explodeT})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 6]);
      for (const [qx, qy] of corners) {
        const a = project(qx, qy, zMin);
        const b = project(qx, qy, zMax);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Draw back-to-front (rear-cover -> front-bezel)
    let activeAnchor = null;

    for (const layer of layerStates) {
      const isFocused = activeKey === layer.key;
      const dimAlpha = activeKey && !isFocused ? 0.52 : 1;
      const halfT = layer.thickness / 2;
      const zFront = layer.z + halfT;
      const zBack = layer.z - halfT;

      // Extruded metallic sides (top & right edges face our camera under positive yaw & pitch)
      const tlF = project(-MODEL_W, MODEL_H, zFront);
      const trF = project(MODEL_W, MODEL_H, zFront);
      const brF = project(MODEL_W, -MODEL_H, zFront);
      const blF = project(-MODEL_W, -MODEL_H, zFront);

      const tlB = project(-MODEL_W, MODEL_H, zBack);
      const trB = project(MODEL_W, MODEL_H, zBack);
      const brB = project(MODEL_W, -MODEL_H, zBack);
      const blB = project(-MODEL_W, -MODEL_H, zBack);

      ctx.save();
      ctx.globalAlpha = dimAlpha;

      // Ambient shadow glow for active spotlight layer
      if (isFocused) {
        ctx.shadowColor = layer.accent;
        ctx.shadowBlur = 28;
      }

      // Draw extruded top wall
      ctx.beginPath();
      ctx.moveTo(tlB.x, tlB.y);
      ctx.lineTo(trB.x, trB.y);
      ctx.lineTo(trF.x, trF.y);
      ctx.lineTo(tlF.x, tlF.y);
      ctx.closePath();
      ctx.fillStyle = layer.sideTop;
      ctx.fill();

      // Draw extruded left wall (visible under positive yaw)
      ctx.beginPath();
      ctx.moveTo(tlB.x, tlB.y);
      ctx.lineTo(tlF.x, tlF.y);
      ctx.lineTo(blF.x, blF.y);
      ctx.lineTo(blB.x, blB.y);
      ctx.closePath();
      ctx.fillStyle = layer.sideRight;
      ctx.fill();

      // Draw subtle bottom/right seam
      ctx.beginPath();
      ctx.moveTo(blB.x, blB.y);
      ctx.lineTo(brB.x, brB.y);
      ctx.lineTo(brF.x, brF.y);
      ctx.lineTo(blF.x, blF.y);
      ctx.closePath();
      ctx.fillStyle = layer.sideRight;
      ctx.fill();

      ctx.shadowBlur = 0;

      // Draw high-detail front face using exact basis transform (razor sharp, zero seams)
      const center = project(0, 0, zFront);
      const px = project(MODEL_W, 0, zFront);
      const py = project(0, -MODEL_H, zFront);
      const ux = (px.x - center.x) / (TEX_W / 2);
      const uy = (px.y - center.y) / (TEX_W / 2);
      const vx = (py.x - center.x) / (TEX_H / 2);
      const vy = (py.y - center.y) / (TEX_H / 2);

      const dpr = ctx.getTransform().a; // preserve current DPR matrix cleanly
      ctx.save();
      ctx.transform(ux, uy, vx, vy, center.x, center.y);
      const tex = textures[layer.key];
      ctx.drawImage(tex, -TEX_W / 2, -TEX_H / 2, TEX_W, TEX_H);

      // Dynamic animated sheen on display panel and backlight pulse
      if (layer.key === 'display-panel') {
        const sweep = ((timeSec * 0.16 + p * 1.1) % 1.8) - 0.4;
        const gx = -TEX_W / 2 + sweep * TEX_W;
        const sheen = ctx.createLinearGradient(gx - 120, -TEX_H / 2, gx + 120, TEX_H / 2);
        sheen.addColorStop(0, 'rgba(255,255,255,0)');
        sheen.addColorStop(0.5, 'rgba(224,242,254,0.16)');
        sheen.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sheen;
        ctx.fillRect(-TEX_W / 2 + 20, -TEX_H / 2 + 20, TEX_W - 40, TEX_H - 40);
      }

      if (layer.key === 'backlight' && isFocused) {
        const pulse = 0.08 + Math.sin(timeSec * 3) * 0.04;
        ctx.fillStyle = `rgba(224,242,254,${pulse})`;
        ctx.fillRect(-TEX_W / 2 + 24, -TEX_H / 2 + 24, TEX_W - 48, TEX_H - 48);
      }

      ctx.restore();
      void dpr;

      // Focused glowing outline frame
      if (isFocused && explodeT > 0.12) {
        ctx.beginPath();
        ctx.moveTo(tlF.x, tlF.y);
        ctx.lineTo(trF.x, trF.y);
        ctx.lineTo(brF.x, brF.y);
        ctx.lineTo(blF.x, blF.y);
        ctx.closePath();
        ctx.strokeStyle = layer.accent;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Anchor dot on right-side edge pointing toward callout panel
        activeAnchor = {
          x: (trF.x + brF.x) / 2,
          y: (trF.y + brF.y) / 2,
          color: layer.accent,
        };
      }

      ctx.restore();
    }

    // Subtle CAD tether callout dot + short leader line toward RTL right-side panel
    if (activeAnchor && explodeT > 0.2) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(activeAnchor.x, activeAnchor.y, 9, 0, Math.PI * 2);
      ctx.fillStyle = `${activeAnchor.color}28`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(activeAnchor.x, activeAnchor.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = activeAnchor.color;
      ctx.fill();

      if (isDesktop) {
        const panelLeftEdge = width - (width >= 1280 ? 456 : 420);
        const lineEndX = Math.max(activeAnchor.x + 28, Math.min(panelLeftEdge - 10, activeAnchor.x + 76));
        ctx.beginPath();
        ctx.moveTo(activeAnchor.x + 6, activeAnchor.y);
        ctx.lineTo(lineEndX, activeAnchor.y);
        ctx.strokeStyle = `${activeAnchor.color}95`;
        ctx.lineWidth = 1.25;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath();
        ctx.arc(lineEndX, activeAnchor.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = activeAnchor.color;
        ctx.fill();
      }
      ctx.restore();
    }

    // When fully assembled (p near 0), render a sleek TV floor pedestal reflection
    if (explodeT < 0.35) {
      const standAlpha = 1 - explodeT / 0.35;
      const baseLeft = project(-0.62, -MODEL_H - 0.14, 0);
      const baseRight = project(0.62, -MODEL_H - 0.14, 0);
      const neckBottom = project(0, -MODEL_H - 0.14, 0);
      const neckTop = project(0, -MODEL_H, 0);

      ctx.save();
      ctx.globalAlpha = standAlpha;
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = Math.max(4, unit * 0.03);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(neckTop.x, neckTop.y);
      ctx.lineTo(neckBottom.x, neckBottom.y);
      ctx.stroke();

      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = Math.max(3, unit * 0.022);
      ctx.beginPath();
      ctx.moveTo(baseLeft.x, baseLeft.y);
      ctx.lineTo(baseRight.x, baseRight.y);
      ctx.stroke();

      // Floor reflection oval
      const floorGrad = ctx.createRadialGradient(
        neckBottom.x,
        neckBottom.y + 8,
        8,
        neckBottom.x,
        neckBottom.y + 8,
        unit * 1.4
      );
      floorGrad.addColorStop(0, 'rgba(56,189,248,0.22)');
      floorGrad.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = floorGrad;
      ctx.beginPath();
      ctx.ellipse(neckBottom.x, neckBottom.y + 10, unit * 1.4, unit * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    return activeOrderIdx;
  }

  return { render };
}
