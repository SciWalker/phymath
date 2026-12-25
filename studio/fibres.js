const canvas = document.querySelector("#fibres"),
  ctx = canvas.getContext("2d");
const rotate = document.querySelector("#rotate");
let pitch = 0.82,
  roll = -0.46,
  phase = 0,
  drag,
  running = false,
  frame,
  last = 0;
const tau = 2 * Math.PI;
// Stereographic projection of the circles (a e^it, b e^i(t+u)) on S³.
const b = 0.54,
  a = Math.sqrt(1 - b * b);
const fibres = Array.from({ length: 96 }, (_, i) => {
  const u = (tau * i) / 96;
  return Array.from({ length: 161 }, (_, j) => {
    const t = (tau * j) / 160,
      d = 1 - b * Math.sin(t + u);
    return [
      (a * Math.cos(t)) / d,
      (a * Math.sin(t)) / d,
      (b * Math.cos(t + u)) / d,
    ];
  });
});
function draw() {
  const w = canvas.width,
    h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const scale = Math.min(w * 0.232, h * 0.25);
  ctx.setTransform(scale, 0, 0, scale, w / 2, h * 0.463);
  ctx.rotate(roll);
  const cp = Math.cos(pitch),
    sp = Math.sin(pitch),
    c = Math.cos(phase),
    s = Math.sin(phase);
  ctx.globalCompositeOperation = "lighter";
  ctx.lineWidth = 0.007;
  fibres.forEach((points, i) => {
    const f = Math.cos((tau * i) / 96 - phase);
    ctx.strokeStyle =
      "hsla(" + (210 + 52 * f) + ",100%," + (61 + 6 * f) + "%,.68)";
    ctx.beginPath();
    for (const [x, y, z] of points)
      ctx.lineTo(c * x - s * y, cp * (s * x + c * y) - sp * z);
    ctx.closePath();
    ctx.stroke();
  });
  ctx.resetTransform();
}
new ResizeObserver(() => {
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = canvas.clientWidth * ratio;
  canvas.height = canvas.clientHeight * ratio;
  draw();
}).observe(canvas);
function tick(t) {
  if (t - last > 32) {
    if (!drag && canvas.getBoundingClientRect().bottom > 0) {
      phase += Math.min(t - last, 60) * 0.00017;
      draw();
    }
    last = t;
  }
  frame = requestAnimationFrame(tick);
}
function play(on) {
  running = on;
  rotate.textContent = on ? "Ⅱ" : "▶";
  rotate.setAttribute("aria-label", on ? "Pause rotation" : "Start rotation");
  cancelAnimationFrame(frame);
  if (on) frame = requestAnimationFrame(tick);
}
play(!matchMedia("(prefers-reduced-motion: reduce)").matches);
rotate.onclick = () => play(!running);
document.querySelector("#reset").onclick = () => {
  pitch = 0.82;
  roll = -0.46;
  phase = 0;
  draw();
};
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  drag = e;
};
canvas.onlostpointercapture = () => (drag = null);
canvas.onpointermove = (e) => {
  if (!drag) return;
  pitch += (e.clientY - drag.clientY) * 0.01;
  roll += (e.clientX - drag.clientX) * 0.01;
  drag = e;
  draw();
};
canvas.onkeydown = (e) => {
  if (!e.key.startsWith("Arrow")) return;
  e.preventDefault();
  if (["ArrowLeft", "ArrowRight"].includes(e.key))
    roll += e.key === "ArrowLeft" ? -0.1 : 0.1;
  else pitch += e.key === "ArrowUp" ? -0.1 : 0.1;
  draw();
};
