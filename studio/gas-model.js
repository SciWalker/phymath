// Distances and time use display units. Wall and pair impacts are elastic.
class GasChamber {
  constructor({ temperature, amount, volume, gravity, collide }) {
    this.width = (760 * volume) / 100;
    this.height = 360;
    this.radius = 7;
    this.gravity = gravity;
    this.collide = collide;
    this.time = this.pairs = this.walls = 0;
    this.atoms = [];
    // Reproducible placement lets students replay a trial with collisions disabled.
    let seed = 9473;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const columns = Math.floor(this.width / 20),
      rows = Math.floor(this.height / 20);
    const cells = Array.from({ length: columns * rows }, (_, i) => i);
    for (let i = 0; i < amount; i++) {
      const index = Math.floor(random() * cells.length),
        cell = cells[index];
      cells[index] = cells[cells.length - 1];
      cells.pop();
      const theta = 2 * Math.PI * random(),
        speed = Math.sqrt(-Math.log(random()));
      const atom = {
        x: (((cell % columns) + 0.4 + 0.2 * random()) * this.width) / columns,
        y:
          ((Math.floor(cell / columns) + 0.4 + 0.2 * random()) * this.height) /
          rows,
        vx: speed * Math.cos(theta),
        vy: speed * Math.sin(theta),
        flash: 0,
      };
      if (amount === 2) {
        atom.x = this.width * (i ? 0.75 : 0.25);
        atom.y = this.height / 2;
        atom.vx = i ? -1 : 1;
        atom.vy = 0;
      }
      this.atoms.push(atom);
    }
    this.heat(temperature);
  }
  heat(kelvin) {
    const mean =
      this.atoms.reduce((sum, a) => sum + a.vx * a.vx + a.vy * a.vy, 0) /
      this.atoms.length;
    if (mean === 0)
      this.atoms.forEach((a, i) => {
        a.vx = Math.cos(i);
        a.vy = Math.sin(i);
      });
    const ratio = 130 * Math.sqrt(kelvin / 300 / (mean || 1));
    for (const a of this.atoms) {
      a.vx *= ratio;
      a.vy *= ratio;
    }
  }
  gust() {
    for (const a of this.atoms) a.vx -= 260;
  }
  impact(a, b) {
    const diameter = 2 * this.radius;
    const dx = b.x - a.x,
      dy = b.y - a.y;
    const squared = dx * dx + dy * dy;
    if (squared >= diameter * diameter) return;
    const distance = Math.sqrt(squared);
    const nx = distance ? dx / distance : 1,
      ny = distance ? dy / distance : 0;
    const overlap = (diameter - distance) / 2;
    a.x -= nx * overlap;
    a.y -= ny * overlap;
    b.x += nx * overlap;
    b.y += ny * overlap;
    const closing = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (closing <= 0) return;
    a.vx -= nx * closing;
    a.vy -= ny * closing;
    b.vx += nx * closing;
    b.vy += ny * closing;
    this.pairs++;
    a.flash = b.flash = 0.055;
  }
  reflect(a) {
    const r = this.radius;
    if (a.x < r || a.x > this.width - r) {
      if ((a.x < r && a.vx < 0) || (a.x > this.width - r && a.vx > 0)) {
        a.vx = -a.vx;
        this.walls++;
      }
      a.x = Math.max(r, Math.min(this.width - r, a.x));
    }
    if (a.y < r || a.y > this.height - r) {
      if ((a.y < r && a.vy < 0) || (a.y > this.height - r && a.vy > 0)) {
        a.vy = -a.vy;
        this.walls++;
      }
      a.y = Math.max(r, Math.min(this.height - r, a.y));
    }
  }
  advance(seconds) {
    const atoms = this.atoms,
      g = this.gravity * 360;
    // Limit travel per step so even fast opposing particles meet between frames.
    while (seconds > 0) {
      let fastest = 0;
      for (const a of atoms)
        fastest = Math.max(fastest, a.vx * a.vx + a.vy * a.vy);
      const dt = Math.min(
        seconds,
        1 / 120,
        this.radius / (2 * Math.sqrt(fastest + 1)),
      );
      seconds -= dt;
      this.time += dt;
      for (const a of atoms) {
        a.flash = Math.max(0, a.flash - dt);
        a.x += a.vx * dt;
        if (a.x < this.radius || a.x > this.width - this.radius) {
          const wall =
            a.x < this.radius ? this.radius : this.width - this.radius;
          a.x = 2 * wall - a.x;
          a.vx = -a.vx;
          this.walls++;
        }
        const y = a.y + (a.vy + (g * dt) / 2) * dt;
        const vy = a.vy + g * dt;
        if (y < this.radius || y > this.height - this.radius) {
          // Reflect at the time of contact, then integrate the rest of the step.
          const wall =
            y < this.radius ? this.radius : this.height - this.radius;
          const impact =
            Math.sign(vy) *
            Math.sqrt(Math.max(0, vy * vy + 2 * g * (wall - y)));
          const rest = (2 * (y - wall)) / (vy + impact);
          a.y = wall + (-impact + (g * rest) / 2) * rest;
          a.vy = -impact + g * rest;
          this.walls++;
          if (a.y > this.height - this.radius) {
            a.y = this.height - this.radius;
            a.vy = 0;
          }
        } else {
          a.y = y;
          a.vy = vy;
        }
      }
      if (!this.collide) continue;
      for (let i = 0; i < atoms.length; i++) {
        const a = atoms[i];
        for (let j = i + 1; j < atoms.length; j++) {
          const b = atoms[j];
          if (
            Math.abs(a.x - b.x) < 2 * this.radius &&
            Math.abs(a.y - b.y) < 2 * this.radius
          )
            this.impact(a, b);
        }
      }
      for (const a of atoms) this.reflect(a);
    }
  }
}
