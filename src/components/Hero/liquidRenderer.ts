/**
 * Metaball "liquid" background for the hero.
 *
 * A handful of blobs drift on Lissajous paths. Their summed field is rendered
 * into a small offscreen buffer, lit as a glossy surface (diffuse + specular),
 * then scaled up with a blur onto the visible canvas. Rendering is capped at
 * ~30fps and the buffer is at most 260px wide (170px on mobile), so the cost
 * stays low.
 */

type Blob = { px: number; py: number; sx: number; sy: number; ax: number; ay: number; r: number };

const FRAME_INTERVAL_MS = 32;
// Light direction and the Blinn-Phong half vector derived from it.
const LX = -0.35;
const LY = -0.55;
const LZ = 0.76;
const HALF = (() => {
  const hx = LX;
  const hy = LY;
  const hz = LZ + 1;
  const inv = 1 / Math.hypot(hx, hy, hz);
  return { x: hx * inv, y: hy * inv, z: hz * inv };
})();

export class LiquidRenderer {
  private ctx: CanvasRenderingContext2D | null = null;
  private off: HTMLCanvasElement | null = null;
  private offCtx: CanvasRenderingContext2D | null = null;
  private image: ImageData | null = null;
  private field: Float32Array | null = null;
  private blobs: Blob[] | null = null;
  private width = 0;
  private height = 0;
  private lw = 0;
  private lh = 0;
  private lastFrame = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly startTime: number,
  ) {}

  resize(width: number, height: number) {
    if (!width) return;
    this.width = width;
    this.height = height;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = width * dpr;
    this.canvas.height = height * dpr;
    const ctx = this.canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    this.ctx = ctx;

    const mobile = width < 700;
    const cap = mobile ? 170 : 260;
    const scale = Math.min(cap / width, cap / height, 0.22);
    this.lw = Math.max(40, Math.round(width * scale));
    this.lh = Math.max(40, Math.round(height * scale));

    this.off = document.createElement("canvas");
    this.off.width = this.lw;
    this.off.height = this.lh;
    this.offCtx = this.off.getContext("2d");
    this.image = this.offCtx?.createImageData(this.lw, this.lh) ?? null;
    this.field = new Float32Array(this.lw * this.lh);

    // Blobs are created once so resizing doesn't make the liquid jump.
    if (!this.blobs) {
      const count = mobile ? 4 : 5;
      this.blobs = Array.from({ length: count }, () => ({
        px: Math.random() * 6.28,
        py: Math.random() * 6.28,
        sx: 0.1 + Math.random() * 0.16,
        sy: 0.1 + Math.random() * 0.16,
        ax: 0.22 + Math.random() * 0.3,
        ay: 0.22 + Math.random() * 0.3,
        r: 0.22 + Math.random() * 0.16,
      }));
    }
  }

  render(now: number) {
    const { ctx, offCtx, off, image, field: f, blobs } = this;
    if (!ctx || !offCtx || !off || !image || !f || !blobs) return;
    if (this.lastFrame && now - this.lastFrame < FRAME_INTERVAL_MS) return;
    this.lastFrame = now;

    const t = (now - this.startTime) / 1000;
    const { lw, lh } = this;
    const cx: number[] = [];
    const cy: number[] = [];
    const cr: number[] = [];
    for (const b of blobs) {
      cx.push((0.5 + Math.cos(b.px + t * b.sx) * b.ax) * lw);
      cy.push((0.5 + Math.sin(b.py + t * b.sy) * b.ay) * lh);
      cr.push(b.r * lw);
    }

    // Metaball field.
    for (let y = 0; y < lh; y++) {
      for (let x = 0; x < lw; x++) {
        let s = 0;
        for (let k = 0; k < cx.length; k++) {
          const dx = x - cx[k];
          const dy = y - cy[k];
          s += (cr[k] * cr[k]) / (dx * dx + dy * dy + 1);
        }
        f[y * lw + x] = s;
      }
    }

    // Shade: surface normal from the field gradient, then diffuse + specular.
    const d = image.data;
    for (let y = 0; y < lh; y++) {
      for (let x = 0; x < lw; x++) {
        const i = y * lw + x;
        const l = f[x > 0 ? i - 1 : i];
        const r = f[x < lw - 1 ? i + 1 : i];
        const u = f[y > 0 ? i - lw : i];
        const dn = f[y < lh - 1 ? i + lw : i];
        let nx = (l - r) * 3.4;
        let ny = (u - dn) * 3.4;
        let nz = 1;
        const inv = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
        nx *= inv;
        ny *= inv;
        nz *= inv;

        const diff = Math.max(0, nx * LX + ny * LY + nz * LZ);
        const sd = Math.max(0, nx * HALF.x + ny * HALF.y + nz * HALF.z);
        const sp = Math.pow(sd, 120) * 1.1 + Math.pow(sd, 18) * 0.28;

        let mm = (f[i] - 0.55) / 0.5;
        mm = mm < 0 ? 0 : mm > 1 ? 1 : mm;
        const m = mm * mm * (3 - 2 * mm);

        const base = 0.16 + 0.84 * diff;
        const R = (6 + base * 40) * m + 5 * (1 - m) + sp * 230 * m;
        const G = (20 + base * 80) * m + 12 * (1 - m) + sp * 236 * m;
        const B = (150 + base * 105) * m + 70 * (1 - m) + sp * 246 * m;

        const o = i * 4;
        d[o] = R > 255 ? 255 : R;
        d[o + 1] = G > 255 ? 255 : G;
        d[o + 2] = B > 255 ? 255 : B;
        d[o + 3] = 255;
      }
    }

    offCtx.putImageData(image, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.filter = "blur(5px)";
    ctx.drawImage(off, 0, 0, this.width, this.height);
    ctx.filter = "none";
  }
}
