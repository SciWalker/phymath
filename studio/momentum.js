(() => {
  const canvas = $("#scene"),
    ctx = canvas.getContext("2d"),
    mode = canvas.dataset.mode;
  const inputs = [...document.querySelectorAll(".parameters input")];
  const scrub = $("#scrub"),
    play = $("#run"),
    tau = 2 * Math.PI;
  const mint = "#71eedf",
    gold = "#ffb65b",
    blue = "#70acff",
    white = "#e4efff";
  ctx.scale(2, 2);
  const presets = {
    collision: [null, [2, 3, 4, -1, 0], [2, 2, 3, 0, 1]],
    skater: [null, [2, 2, 0.3, 0.75, 2], [2, 2, 0.75, 0.3, -2]],
    satellite: [null, [4, 0.5, -1, 2], [10, 0.5, 1, 2]],
  };
  const fields = {
    collision: [
      ["Total momentum", "kg·m/s"],
      ["Kinetic energy", "J"],
      ["Energy lost", "J"],
      ["Blue velocity", "m/s"],
      ["Orange velocity", "m/s"],
      ["Impact time", "s"],
    ],
    skater: [
      ["Angular momentum", "kg·m²/s"],
      ["Moment of inertia", "kg·m²"],
      ["Angular velocity", "rad/s"],
      ["Radius", "m"],
      ["Spin rate", "rpm"],
      ["Rotational energy", "J"],
    ],
    satellite: [
      ["Body momentum L", "kg·m²/s"],
      ["Wheel momentum L", "kg·m²/s"],
      ["Total momentum L", "kg·m²/s"],
      ["Body rotation", "°"],
      ["Body velocity ω", "rad/s"],
      ["Wheel velocity ω", "rad/s"],
    ],
  };
  const readings = fields[mode].map(([title, unit]) => {
    const group = document.createElement("div");
    group.innerHTML =
      "<dt>" + title + "</dt><dd><b></b> <span>" + unit + "</span></dd>";
    $("#metrics").append(group);
    return group.querySelector("b");
  });
  let values,
    model,
    t = 0,
    playing = false,
    last = 0,
    frame;
  const fmt = (n) => (Math.abs(n) < 0.005 ? 0 : n).toFixed(2);
  function line(x, y, u, v, color, width = 2) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(u, v);
    ctx.stroke();
  }
  function circle(x, y, r, color, stroke = 0) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    if (stroke) {
      ctx.strokeStyle = color;
      ctx.lineWidth = stroke;
      ctx.stroke();
    } else {
      ctx.fillStyle = color;
      ctx.fill();
    }
  }
  function text(s, x, y, color = white, size = 23) {
    ctx.font = "550 " + size + "px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = color;
    ctx.fillText(s, x, y);
  }
  function sphere(x, y, r, color) {
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.42, 0, x, y, r);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.46, color);
    g.addColorStop(1, "#172648");
    circle(x, y, r, g);
  }
  function arrow(x, y, dx, color) {
    if (Math.abs(dx) < 0.01) return;
    line(x, y, x + dx, y, color, 4);
    for (const sign of [-1, 1])
      line(x + dx, y, x + dx - Math.sign(dx) * 10, y + sign * 8, color, 4);
  }
  function grid() {
    const g = ctx.createRadialGradient(400, 192, 20, 400, 192, 440);
    g.addColorStop(0, "#1b3864");
    g.addColorStop(1, "#08162c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 800, 400);
    for (let x = 0; x <= 800; x += 40) line(x, 0, x, 400, "#93c5fd14", 1);
    for (let y = 0; y <= 400; y += 40) line(0, y, 800, y, "#93c5fd14", 1);
  }
  function collision(s) {
    grid();
    const [m, n, , , e] = values;
    line(0, 239, 800, 239, "#94b4df", 3);
    for (let j = -50; j <= 50; j++) {
      const x = 400 + 7.8 * j;
      line(x, 241, x, j % 10 === 0 ? 265 : 250, "#94b4df", 2);
      if (j % 10 === 0) text(j / 10 + "", x, 288, "#b8c9e9", 18);
    }
    text("Position (m)", 400, 334);
    for (const [x, v, mass, color] of [
      [364 + 78 * s.x, s.blue, m, blue],
      [436 + 78 * s.y, s.orange, n, gold],
    ]) {
      sphere(x, 202, 36, color);
      text(mass + " kg", x, 157, color, 22);
      const length = Math.min(15 + Math.abs(v) * 23, 132);
      const start = Math.min(786 - length, Math.max(14, x - length / 2));
      arrow(
        v > 0 ? start : start + length,
        color === blue ? 85 : 112,
        Math.sign(v) * length,
        color,
      );
    }
    $("#event").textContent = !s.after
      ? "Approaching"
      : e === 0
        ? "Coupled"
        : "After impact";
    return [
      s.p,
      s.energy,
      model.initial - s.energy,
      s.blue,
      s.orange,
      model.hit,
    ];
  }
  function skater(s) {
    grid();
    ctx.save();
    ctx.translate(400, 200);
    const radius = 208 * s.r;
    for (const r of [52, 104, 156]) circle(0, 0, r, "#a7cbec35", 1.5);
    for (let i = 0; i < 60; i++) {
      ctx.rotate(tau / 60);
      line(0, -184, 0, i % 5 === 0 ? -171 : -179, "#89aed0a0", 2);
    }
    ctx.setLineDash([6, 6]);
    circle(0, 0, radius, "#ffc46baa", 2);
    ctx.setLineDash([]);
    ctx.rotate(-s.theta);
    ctx.lineCap = "round";
    for (const sign of [-1, 1]) {
      // Two equal-length arm segments fold as the hands move inward.
      const shoulder = 36,
        handY = -Math.min(47, (167 - radius) * 0.5);
      const handX = Math.sqrt(radius ** 2 - handY ** 2),
        dx = handX - shoulder;
      const reach = Math.hypot(dx, handY);
      const bend = Math.sqrt(66 ** 2 - reach ** 2 / 4) / reach;
      const mid = shoulder + dx / 2 - handY * bend,
        elbow = handY / 2 + dx * bend;
      for (const [width, color] of [
        [25, "#08213b"],
        [19, "#26969b"],
        [7, mint],
      ]) {
        line(sign * shoulder, 0, sign * mid, elbow, color, width);
        line(sign * mid, elbow, sign * handX, handY, color, width);
      }
      sphere(sign * handX, handY, 11 + values[0], gold);
    }
    ctx.beginPath();
    ctx.ellipse(0, 0, 47, 30, 0, 0, tau);
    ctx.fillStyle = "#29bcb4";
    ctx.fill();
    line(-29, -12, 0, -24, "#e4fffb", 4);
    line(29, -12, 0, -24, "#e4fffb", 4);
    circle(0, -6, 22, "#dd976f");
    circle(0, 1, 23, "#412f36");
    sphere(0, 19, 11, "#8b5961");
    ctx.restore();
    text("Radius", 107, 175, gold);
    text(fmt(s.r) + " m", 107, 213, white, 28);
    text("Spin", 693, 175, mint);
    text(fmt((s.omega * 60) / tau), 693, 213, white, 28);
    text("rpm", 693, 244);
    $("#event").textContent =
      values[2] === values[3]
        ? "Fixed radius"
        : t < 1
          ? "Initial spin"
          : t >= 3
            ? "Final spin"
            : values[2] > values[3]
              ? "Pulling in"
              : "Extending";
    return [s.L, s.I, s.omega, s.r, (s.omega * 60) / tau, s.energy];
  }
  function satellite(s) {
    ctx.fillStyle = "#07132b";
    ctx.fillRect(0, 0, 800, 400);
    for (let j = 1; j <= 150; j++)
      circle(
        (j * 137.09) % 800,
        (j * j * 17.7) % 400,
        j % 4 ? 0.95 : 1.9,
        "#c1dcff99",
      );
    ctx.save();
    ctx.translate(400, 200);
    circle(0, 0, 183, "#5884b855", 1);
    for (let i = 0; i < 36; i++) {
      ctx.rotate(tau / 36);
      line(0, -185, 0, i % 9 === 8 ? -169 : -179, "#aec5e766", 2);
    }
    // Stationary guide star, 45° clockwise from the starting heading.
    ctx.save();
    ctx.rotate(Math.PI / 4);
    ctx.setLineDash([4, 7]);
    line(0, -68, 0, -202, "#fff9", 2);
    ctx.setLineDash([]);
    circle(0, -210, 13, "#fff3");
    line(-11, -210, 11, -210, white, 3);
    line(0, -221, 0, -199, white, 3);
    circle(0, -210, 5, white);
    ctx.restore();
    ctx.rotate(-s.bodyAngle);
    for (const sign of [-1, 1]) {
      line(0, 0, sign * 128, 0, "#849cba", 12);
      ctx.save();
      ctx.scale(sign, 1);
      ctx.fillStyle = "#aac7ec";
      ctx.fillRect(85, -43, 90, 86);
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 5; j++) {
          ctx.fillStyle = (i + j) % 2 ? "#28509e" : "#173c83";
          ctx.fillRect(88 + 21 * i, -40 + 16 * j, 19, 14);
        }
      ctx.restore();
    }
    ctx.fillStyle = "#9eb2c9";
    ctx.fillRect(-62, -63, 124, 126);
    ctx.fillStyle = "#293e5a";
    ctx.fillRect(-56, -57, 112, 114);
    for (const x of [-49, 49])
      for (const y of [-49, 49]) circle(x, y, 3, white);
    line(0, -62, 0, -130, mint, 6);
    line(-10, -119, 0, -134, mint, 5);
    line(10, -119, 0, -134, mint, 5);
    circle(0, 0, 48, "#0a1d33");
    circle(0, 0, 43, gold, 6);
    ctx.rotate(s.bodyAngle - s.wheelAngle);
    for (let i = 0; i < 5; i++) {
      ctx.rotate(tau / 5);
      line(0, 0, 0, -39, "#c18443", 7);
    }
    circle(0, -39, 7, "white");
    circle(0, 0, 10, gold);
    ctx.restore();
    const error = Math.abs((s.bodyAngle * 360) / tau + 45);
    $("#aim").textContent =
      t >= model.duration
        ? (error <= 1 ? "Target reached · " : "Missed by ") +
          fmt(error) +
          "°" +
          (error <= 1 ? " error" : "")
        : "Aim within 1° of the star";
    text("−45°", 610, 48, white, 22);
    text("Body", 102, 175, mint);
    text(fmt((s.bodyAngle * 360) / tau) + "°", 102, 215, white, 27);
    text("Wheel", 698, 175, gold);
    text(fmt(s.wheelSpin), 698, 215, white, 27);
    text("rad/s", 698, 245);
    $("#event").textContent =
      t >= model.duration || !values[2]
        ? "At rest"
        : t < values[3]
          ? "Accelerating"
          : "Braking";
    return [
      s.bodyL,
      s.wheelL,
      s.bodyL + s.wheelL,
      (s.bodyAngle * 360) / tau,
      s.bodySpin,
      s.wheelSpin,
    ];
  }
  function question() {
    const begin = model.state(0),
      end = model.state(model.duration);
    let prompt, answer;
    if (mode === "collision") {
      prompt = "How fast will each object move after impact?";
      answer =
        "The total momentum is " +
        fmt(begin.p) +
        " kg·m/s. The separation speed is " +
        fmt(values[4] * (values[2] - values[3])) +
        " m/s. Solving both equations gives blue " +
        fmt(end.blue) +
        " m/s and orange " +
        fmt(end.orange) +
        " m/s. The kinetic energy decreases by " +
        fmt(begin.energy - end.energy) +
        " J.";
    } else if (mode === "skater") {
      prompt = "What will the final angular velocity be?";
      answer =
        "The inertia changes from " +
        fmt(begin.I) +
        " to " +
        fmt(end.I) +
        " kg·m². Divide the conserved angular momentum of " +
        fmt(begin.L) +
        " kg·m²/s by the final inertia to get " +
        fmt(end.omega) +
        " rad/s.";
    } else {
      prompt = "Where will the satellite point after braking?";
      answer =
        "The angle in radians is −(" +
        values[2] +
        ") × " +
        values[3] +
        "² / " +
        values[0] +
        " = " +
        fmt(end.bodyAngle) +
        ". That is " +
        fmt((end.bodyAngle * 360) / tau) +
        "° from the starting direction. Both angular velocities return to zero.";
    }
    $("#challenge").textContent = prompt;
    $("#answer").textContent = answer;
    $("#solution").open = false;
  }
  function draw() {
    const valuesNow = { collision, skater, satellite }[mode](model.state(t));
    readings.forEach((el, i) => (el.textContent = fmt(valuesNow[i])));
    scrub.value = t;
    $("#clock").value = fmt(t) + " / " + fmt(model.duration) + " s";
    scrub.setAttribute("aria-valuetext", fmt(t) + " seconds");
    play.textContent = playing
      ? "Pause"
      : t === 0
        ? "Start"
        : t >= model.duration
          ? "Replay"
          : "Resume";
  }
  function pause() {
    playing = false;
    cancelAnimationFrame(frame);
  }
  function configure() {
    pause();
    t = 0;
    values = inputs.map((input) => {
      input.previousElementSibling.value =
        input.value + " " + input.dataset.unit;
      return Number(input.value);
    });
    model = mechanics[mode](values);
    scrub.max = model.duration;
    question();
    draw();
  }
  function step(now) {
    if (!playing) return;
    t = Math.min(
      model.duration,
      t + Math.min(0.08, (now - last) / 1000) * Number($("#rate").value),
    );
    last = now;
    if (t >= model.duration) playing = false;
    draw();
    if (playing) frame = requestAnimationFrame(step);
  }
  play.onclick = () => {
    if (playing) pause();
    else {
      if (t >= model.duration) t = 0;
      playing = true;
      last = performance.now();
      frame = requestAnimationFrame(step);
    }
    draw();
  };
  scrub.oninput = () => {
    pause();
    t = Math.min(model.duration, +scrub.value);
    draw();
  };
  $("#rewind").onclick = () => {
    pause();
    t = 0;
    draw();
  };
  function preset() {
    const params = presets[mode][$("#preset").value];
    inputs.forEach(
      (input, i) => (input.value = params ? params[i] : input.defaultValue),
    );
    configure();
  }
  $("#restart").onclick = () => {
    $("#preset").value = "0";
    $("#rate").value = "1";
    preset();
  };
  $("#preset").onchange = preset;
  inputs.forEach(
    (input) =>
      (input.oninput = () => {
        $("#preset").value = "custom";
        configure();
      }),
  );
  configure();
})();
