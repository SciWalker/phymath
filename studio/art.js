// Draw illustrations at double resolution, independently of the running experiments.
for (const canvas of document.querySelectorAll("[data-art]")) {
  const ctx = canvas.getContext("2d"),
    id = canvas.dataset.art;
  ctx.scale(2, 2);
  const palette = {
    momentum: ["#e4f3ff", "#b6d5ff"],
    gravity: ["#efeaff", "#ccc3ff"],
    gas: ["#ddfff8", "#9de4dc"],
    hopf: ["#21265b", "#0b1229"],
  }[id];
  const bg = ctx.createLinearGradient(0, 0, 420, 180);
  bg.addColorStop(0, palette[0]);
  bg.addColorStop(1, palette[1]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 420, 190);
  for (let x = 10; x < 420; x += 16)
    for (let y = 10; y < 190; y += 16) {
      ctx.fillStyle = "#2132642b";
      ctx.fillRect(x, y, 1.25, 1.25);
    }
  function ball(x, y, r, hue) {
    const g = ctx.createRadialGradient(x - r * 0.39, y - r * 0.5, 0, x, y, r);
    for (const [n, l] of [
      [0, 97],
      [0.29, 73],
      [0.64, 53],
      [0.94, 28],
      [1, 48],
    ])
      g.addColorStop(n, "hsl(" + (hue + 16 * n) + ",90%," + l + "%)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  function line(x, y, u, v, color) {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(u, v);
    ctx.stroke();
  }
  if (id === "momentum") {
    for (const [x, d, h, r] of [
      [157, 1, 206, 38],
      [268, -1, 16, 28],
    ]) {
      const y = 134 - r;
      for (let j = 5; j >= 0; j--) {
        ctx.globalAlpha = j ? 0.23 - 0.036 * j : 1;
        ball(x - j * 20 * d, y, r, h);
      }
      ctx.lineWidth = 2;
      const tip = x + 30 * d;
      for (const [u, v] of [
        [x - 28 * d, 0],
        [tip - 8 * d, 5],
        [tip - 8 * d, -5],
      ])
        line(u, y - r - 16 + v, tip, y - r - 16, "#263b77");
    }
    line(0, 135, 420, 135, "#26549980");
    for (let x = 0; x < 420; x += 10)
      line(x, 136, x, x % 50 ? 140 : 146, "#26549950");
  } else if (id === "gravity") {
    function orbit(front) {
      for (let j = 0; j < 3; j++) {
        ctx.beginPath();
        ctx.ellipse(
          210,
          96,
          114 + j * 37,
          32 + j * 10,
          -0.32,
          front ? 0 : Math.PI,
          front ? Math.PI : 2 * Math.PI,
        );
        ctx.strokeStyle = front ? "#ffffffed" : "#7961bc99";
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }
    orbit(false);
    ball(210, 96, 59, 239);
    orbit(true);
    ball(338, 44, 12, 28);
  } else if (id === "gas") {
    for (let j = 0; j < 18; j++) {
      const x = 33 + (j % 6) * 69 + Math.sin(j * 33) * 17,
        y = 30 + Math.floor(j / 6) * 66 + Math.cos(j * 13) * 13;
      const r = 8 + ((j * 17) % 12);
      for (let k = -1; k <= 1; k++)
        line(
          x,
          y + 5 * k,
          x + 36 * Math.cos(j * 4),
          y + 29 * Math.sin(j * 4) + 5 * k,
          "#21737780",
        );
      ball(x, y, r, [172, 194, 214][j % 3]);
    }
  } else {
    for (let j = 0; j < 64; j++) {
      ctx.strokeStyle = "hsl(" + (164 + j * 2) + ",97%,70%)";
      ctx.beginPath();
      ctx.ellipse(
        210 + 78 * Math.sin(j * 0.098),
        95 + 25 * Math.cos(j * 0.098),
        62,
        32,
        j * 0.098,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
    }
  }
}
