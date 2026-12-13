/**
 * Snow kicked up by the skis: small ice-blue flecks with a few ink specks, drawn on a
 * viewport-sized canvas. Cheap: capped particle count, and nothing runs once it's empty.
 */

type Fleck = { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; ink: boolean };

const MAX_FLECKS = 90;
const GRAVITY = 900; // px/s²
const ICE = "79, 127, 168"; // --ice-deep
const INK = "13, 17, 23"; // --ink

export class SnowSpray {
  private flecks: Fleck[] = [];
  private ctx: CanvasRenderingContext2D | null;
  private carry = 0;
  private dpr = 1;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d");
    this.resize();
  }

  get active() {
    return this.flecks.length > 0;
  }

  resize = () => {
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(window.innerWidth * this.dpr);
    this.canvas.height = Math.round(window.innerHeight * this.dpr);
  };

  /**
   * Continuous spray at the ski contact point (screen px). `facing` is the skier's
   * animated mirror (1 = facing left), so snow flies out behind the skis.
   */
  emit(x: number, y: number, facing: number, intensity: number, dt: number) {
    this.carry += intensity * 70 * dt;
    while (this.carry >= 1) {
      this.carry -= 1;
      this.add(x, y, facing, 1);
    }
  }

  /** A one-off puff, e.g. on landing. */
  burst(x: number, y: number, count: number) {
    for (let i = 0; i < count; i++) this.add(x, y, Math.random() < 0.5 ? 1 : -1, 1.3);
  }

  private add(x: number, y: number, facing: number, power: number) {
    if (this.flecks.length >= MAX_FLECKS) this.flecks.shift();
    const back = facing >= 0 ? 1 : -1; // facing left → snow flies right
    const max = 0.45 + Math.random() * 0.45;
    this.flecks.push({
      x: x + back * (10 + Math.random() * 30),
      y: y - Math.random() * 6,
      vx: back * (60 + Math.random() * 170) * power,
      vy: -(90 + Math.random() * 190) * power,
      life: max,
      max,
      r: 1.2 + Math.random() * 2.6,
      ink: Math.random() < 0.12,
    });
  }

  step(dt: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    if (!this.flecks.length) return;

    const keep: Fleck[] = [];
    for (const f of this.flecks) {
      f.life -= dt;
      if (f.life <= 0) continue;
      f.vy += GRAVITY * dt;
      f.vx *= 1 - 1.8 * dt; // air drag
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      const a = Math.min(1, (f.life / f.max) * 1.4);
      ctx.fillStyle = `rgba(${f.ink ? INK : ICE}, ${(f.ink ? 0.55 : 0.75) * a})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r * (0.6 + 0.4 * a), 0, Math.PI * 2);
      ctx.fill();
      keep.push(f);
    }
    this.flecks = keep;
  }
}
