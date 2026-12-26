// All states are evaluated at absolute time in SI units so seeking never accumulates integration error.
const mechanics = {
  collision([a, b, u, v, e, gap = 4]) {
    const p = a * u + b * v,
      closing = u - v;
    const hit = closing > 0 ? gap / closing : null;
    const separation = e * closing;
    const left = (p - b * separation) / (a + b),
      right = (p + a * separation) / (a + b);
    const initial = (a * u * u + b * v * v) / 2;
    // One initial gap of relative travel on either side of the contact event.
    const duration =
      hit === null
        ? gap / Math.max(Math.abs(closing), Math.abs(u), Math.abs(v), gap / 4)
        : 2 * hit;
    const loss = 0.5 * ((a * b) / (a + b)) * (1 - e * e) * closing ** 2;
    return {
      duration,
      hit,
      initial,
      state(t) {
        const after = hit !== null && t >= hit;
        const blue = after ? left : u,
          orange = after ? right : v;
        return {
          after,
          blue,
          orange,
          x: hit === null ? -gap / 2 + u * t : blue * (t - hit),
          y: hit === null ? gap / 2 + v * t : orange * (t - hit),
          p: a * blue + b * orange,
          energy: (a * blue * blue + b * orange * orange) / 2,
          loss: after ? loss : 0,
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
