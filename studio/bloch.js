(() => {
  const controls = ["global", "relative", "mix"].map((id) =>
    document.getElementById(id),
  );
  function vector(id, x, y, behind = false) {
    const group = document.getElementById(id + "-vector");
    const line = group.querySelector("line");
    const point = group.querySelector("circle");
    const endX = Number(line.getAttribute("x1")) + x;
    const endY = Number(line.getAttribute("y1")) + y;
    line.setAttribute("x2", endX);
    line.setAttribute("y2", endY);
    line.setAttribute("stroke-dasharray", behind ? "4 4" : "none");
    point.setAttribute("cx", endX);
    point.setAttribute("cy", endY);
  }
  function updateState() {
    const [t, phi, alpha] = controls.map((input) => {
      $("#" + input.id + "-value").value = input.value + "°";
      return (Number(input.value) * Math.PI) / 180;
    });
    const a = Math.cos(alpha),
      b = Math.sin(alpha);
    vector("first", 46 * a * Math.cos(t), -46 * a * Math.sin(t));
    vector("second", 46 * b * Math.cos(t + phi), -46 * b * Math.sin(t + phi));
    const x = 2 * a * b * Math.cos(phi),
      y = 2 * a * b * Math.sin(phi),
      z = a * a - b * b;
    // Orthographic view with the equatorial plane inclined 30 degrees.
    const depth = 0.6 * x + 0.8 * y;
    vector(
      "state",
      80 * (0.8 * x - 0.6 * y),
      40 * (depth - Math.sqrt(3) * z),
      Math.sqrt(3) * depth + z < 0,
    );
    const latitude = $("#latitude");
    latitude.setAttribute("cy", 101 - 40 * Math.sqrt(3) * z);
    latitude.setAttribute("rx", 80 * 2 * a * b);
    latitude.setAttribute("ry", 40 * 2 * a * b);
    const percent = (p) => (100 * p).toFixed(1) + "%";
    $("#coordinates").value =
      "(" + [x, y, z].map((n) => Number(n.toFixed(3))).join(", ") + ")";
    $("#zero").value = percent(a * a);
    $("#one").value = percent(b * b);
    $("#plus").value = percent((1 + x) / 2);
  }
  controls.forEach((input) => input.addEventListener("input", updateState));
  $("#phase-reset").onclick = () => {
    controls.forEach((input) => (input.value = input.defaultValue));
    updateState();
  };
  updateState();
})();
