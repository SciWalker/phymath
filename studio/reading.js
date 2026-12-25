if ($("#term")) {
  const terms = [0, 1];
  for (let n = 2; n <= 35; n++) terms.push(terms[n - 1] + terms[n - 2]);
  function showTerm() {
    const n = Number($("#term").value);
    $("#termValue").value = n;
    $("#series").textContent = terms.slice(0, n + 1).join(", ");
    $("#addition").textContent =
      terms[n - 2] + " + " + terms[n - 1] + " = " + terms[n];
    $("#ratio").textContent =
      "Ratio   " +
      terms[n] +
      " / " +
      terms[n - 1] +
      " ≈ " +
      (terms[n] / terms[n - 1]).toFixed(7);
  }
  $("#term").oninput = showTerm;
  showTerm();
} else {
  const gravity = [9.81, 1.62];
  const bodies = ["earth", "moon"];
  const speed = $("#speed"),
    lengthInput = $("#length");
  let frame;
  function jump(t = 0) {
    const u = Number(speed.value);
    $("#speedValue").value = u + " m/s";
    bodies.forEach((body, i) => {
      const flight = (2 * u) / gravity[i];
      const height = Math.max(0, u * t - (gravity[i] * t * t) / 2);
      $("#" + body).style.transform =
        "translateY(" + (-142 * height) / ((u * u) / 3.24) + "px)";
      $("#" + body + "Time").value = flight.toFixed(2) + " s";
    });
  }
  speed.oninput = () => {
    cancelAnimationFrame(frame);
    jump();
  };
  $("#jump").onclick = () => {
    cancelAnimationFrame(frame);
    const start = performance.now();
    function animate(now) {
      const t = (now - start) / 1000;
      jump(t);
      if (t < (2 * speed.value) / gravity[1])
        frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  };
  jump();
  const rods = document.querySelectorAll(".pendulum span");
  let swinging = false;
  function setPeriod() {
    const length = Number(lengthInput.value);
    $("#lengthValue").value = length.toFixed(2) + " m";
    $("#massValue").value = $("#mass").value + " kg";
    $("#angleValue").value = $("#angle").value + "°";
    rods.forEach((rod, i) => {
      const period = 2 * Math.PI * Math.sqrt(length / gravity[i]);
      rod.style.setProperty("--angle", $("#angle").value + "deg");
      rod.style.setProperty(
        "--diameter",
        10 + 2.5 * Math.sqrt($("#mass").value) + "px",
      );
      rod.style.height = length * 40 + 10 + "px";
      rod.style.animationDuration = period + "s";
      rod.style.animationPlayState = swinging ? "running" : "paused";
      rod.parentElement.parentElement.querySelector("output").value =
        period.toFixed(2) + " s";
    });
  }
  lengthInput.oninput = $("#angle").oninput = $("#mass").oninput = setPeriod;
  $("#swing").onclick = () => {
    swinging = !swinging;
    $("#swing").textContent = swinging ? "Pause pendulums" : "Start pendulums";
    setPeriod();
  };
  setPeriod();
}
