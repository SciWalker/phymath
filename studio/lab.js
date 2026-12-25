const scene = $("#scene"),
  pen = scene.getContext("2d"),
  kind = scene.dataset.lab;
pen.scale(2, 2);
const controls = [...document.querySelectorAll(".lab input")],
  run = $("#run");
let time, playing, previous, update, finished;
function dot(x, y, r, color) {
  const g = pen.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x, y, r);
  g.addColorStop(0, "white");
  g.addColorStop(0.45, color);
  g.addColorStop(1, "#16366d");
  pen.beginPath();
  pen.arc(x, y, r, 0, 2 * Math.PI);
  pen.fillStyle = g;
  pen.fill();
}
function label(text, x, y) {
  pen.fillStyle = "white";
  pen.font = "27px Inter, sans-serif";
  pen.textAlign = "center";
  pen.fillText(text, x, y);
}
function momentum([a, b, u, v]) {
  const p = a * u + b * v,
    hit = 4 / (u - v);
  const left = (2 * p) / (a + b) - u,
    right = (2 * p) / (a + b) - v;
  // Scale the track so the faster incoming ball always starts in view.
  const scale = 65;
  return () => {
    const t = Math.min(hit, time),
      after = Math.max(0, time - hit);
    const x = 330 + scale * (u * (t - hit) + left * after),
      y = 390 + scale * (v * (t - hit) + right * after);
    pen.fillStyle = "#6883b6";
    pen.fillRect(0, 220, 720, 2);
    for (let i = 0; i < 720; i += 13) pen.fillRect(i, 222, 1, i % 65 ? 6 : 14);
    dot(x, 190, 30, "#367aff");
    dot(y, 190, 30, "#ff8e34");
    label(a + " kg", x, 134);
    label(b + " kg", y, 134);
    label(time < hit ? "Before impact" : "After impact", 360, 60);
    label("Blue   " + (time < hit ? u : left).toFixed(2) + " m/s", 177, 305);
    label("Orange   " + (time < hit ? v : right).toFixed(2) + " m/s", 531, 305);
    if (x < 48 || y > 672 || time >= hit + 5) finish();
    return (
      "Total momentum   " +
      p +
      " kg·m/s   ·   Kinetic energy   " +
      ((a * u * u + b * v * v) / 2).toFixed(2) +
      " J"
    );
  };
}
function gravity([speed]) {
  const mu = 398600,
    dt = 2;
  let x = 7000,
    y = 0,
    vx = 0,
    vy = -speed,
    elapsed = 0;
  const trail = [[x, y]];
  return () => {
    while (elapsed < time * 600 && Math.hypot(x, y) > 6371) {
      const g = -mu / Math.hypot(x, y) ** 3;
      vx += x * g * dt;
      vy += y * g * dt;
      x += vx * dt;
      y += vy * dt;
      elapsed += dt;
      if (elapsed % 10 === 0) trail.push([x, y]);
    }
    const r = Math.hypot(x, y),
      zoom = 164 / Math.max(9500, r);
    pen.save();
    pen.translate(360, 190);
    pen.strokeStyle = "#76eee1";
    pen.lineWidth = 2;
    pen.beginPath();
    for (const [u, v] of trail) pen.lineTo(u * zoom, v * zoom);
    pen.stroke();
    dot(0, 0, 6371 * zoom, "#2371ed");
    dot(x * zoom, y * zoom, 9, "#ffab35");
    pen.restore();
    if (r <= 6371 || elapsed >= 14400) finish();
    return (
      (r <= 6371
        ? "Surface reached"
        : finished
          ? "4 hours elapsed"
          : "Altitude " + Math.round(r - 6371) + " km") +
      " · Circular speed 7.55 km/s"
    );
  };
}
function gas([temperature]) {
  const ratio = Math.sqrt(temperature / 300);
  function bounce(x, limit) {
    return (
      10 +
      limit -
      Math.abs((((x % (limit * 2)) + 2 * limit) % (limit * 2)) - limit)
    );
  }
  return () => {
    for (let i = 0; i < 54; i++) {
      const d = time * ratio * 85;
      dot(
        bounce(i * 233 + d * Math.cos(i), 700),
        bounce(i * 173 + d * Math.sin(i), 360),
        9,
        "#38e4de",
      );
    }
    return (
      "RMS speed " +
      Math.round(Math.sqrt((3 * 8.314 * temperature) / 0.02018)) +
      " m/s · Pressure " +
      (temperature / 300).toFixed(2) +
      " × pressure at 300 K"
    );
  };
}
function finish() {
  finished = true;
  playing = false;
  run.textContent = "Replay";
}
function draw() {
  pen.clearRect(0, 0, 720, 380);
  $("#reading").textContent = update();
}
function resetLab() {
  time = 0;
  finished = playing = false;
  run.textContent = "Start";
  for (const input of controls)
    input.previousElementSibling.value = input.value + " " + input.dataset.unit;
  update = { momentum, gravity, gas }[kind](
    controls.map((input) => Number(input.value)),
  );
  draw();
}
let frameId;
function step(t) {
  if (!playing) return;
  time += Math.min(50, t - previous) / 1000;
  previous = t;
  draw();
  if (playing) frameId = requestAnimationFrame(step);
}
run.onclick = () => {
  if (finished) resetLab();
  playing = !playing;
  run.textContent = playing ? "Pause" : "Resume";
  previous = performance.now();
  cancelAnimationFrame(frameId);
  if (playing) frameId = requestAnimationFrame(step);
};
$("#restart").onclick = () => {
  for (const input of controls) input.value = input.defaultValue;
  resetLab();
};
for (const input of controls) input.oninput = resetLab;
resetLab();
