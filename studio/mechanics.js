// All states are evaluated at absolute time in SI units so seeking never accumulates integration error.
const mechanics = {
  collision([a, b, u, v, e]) {
    const p = a * u + b * v,
      relative = e * (u - v),
      hit = 4 / (u - v);
    const left = (p - b * relative) / (a + b),
      right = (p + a * relative) / (a + b);
    const initial = (a * u * u + b * v * v) / 2;
    const duration =
      hit + Math.min(4, 3.85 / Math.max(Math.abs(left), Math.abs(right)));
    return {
      duration,
      hit,
      initial,
      state(t) {
        const after = t >= hit,
          blue = after ? left : u,
          orange = after ? right : v;
        return {
          after,
          blue,
          orange,
          x: blue * (t - hit),
          y: orange * (t - hit),
          p: a * blue + b * orange,
          energy: (a * blue * blue + b * orange * orange) / 2,
        };
      },
    };
  },
  skater([m, core, start, end, spin]) {
    const inertia = (r) => core + 2 * m * r * r;
    const L = inertia(start) * spin;
    // Integrate L/(core + 2 m r²) exactly during the constant radial speed interval.
    const k = Math.sqrt((2 * m) / core),
      slope = (end - start) / 2;
    return {
      duration: 6,
      state(t) {
        const moving = Math.max(0, Math.min(t - 1, 2));
        const r = start + moving * slope,
          I = inertia(r),
          omega = L / I;
        const swept =
          slope === 0
            ? moving * spin
            : (L * (Math.atan(k * r) - Math.atan(k * start))) /
              (core * k * slope);
        const theta =
          spin * Math.min(t, 1) + swept + omega * Math.max(0, t - 3);
        return { r, I, omega, L, theta, energy: (L * omega) / 2 };
      },
    };
  },
  satellite([body, wheel, torque, T]) {
    // A pair of equal and opposite motor pulses. Integrate the triangular momentum profile.
    return {
      duration: 2 * T,
      state(t) {
        const remaining = 2 * T - t;
        const L = torque * Math.min(t, remaining);
        const integral =
          torque * (t < T ? (t * t) / 2 : T * T - (remaining * remaining) / 2);
        return {
          bodyL: -L,
          wheelL: L,
          bodySpin: -L / body,
          wheelSpin: L / wheel,
          bodyAngle: -integral / body,
          wheelAngle: integral / wheel,
        };
      },
    };
  },
};
