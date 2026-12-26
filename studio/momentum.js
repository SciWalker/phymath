(() => {
  const canvas = $("#scene"),
    ctx = canvas.getContext("2d"),
    mode = canvas.dataset.mode;
  const linear = mode === "collision";
  const sliders = [
    ...document.querySelectorAll(".parameters input[type=range]"),
  ];
  const inputs = linear
    ? [...document.querySelectorAll(".exact input[type=number]")]
    : sliders;
  const scrub = $("#scrub"),
    play = $("#run"),
    tau = 2 * Math.PI;
  const mint = "#71eedf",
    gold = "#ffb65b",
    blue = "#70acff",
    white = "#e4efff";
  ctx.scale(2, 2);
  const presets = {
    collision: [
      null,
      [2, 3, 4, -1, 0, 4],
      [2, 2, 3, 0, 1, 4],
      [60000, 90000, 1.5, 0, 0, 10],
      [1500, 1200, 25, 18, 0.25, 35],
      [0.06, 500, 45, 0, 0.8, 5],
      [1, 1, 200, -200, 0.95, 10],
    ],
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
  const fmt = (n) => {
    if (n === null) return "None";
    if (!linear) return (Math.abs(n) < 0.005 ? 0 : n).toFixed(2);
    if (Math.abs(n) < 1e-12) return "0.00";
    if (Math.abs(n) < 0.01 || Math.abs(n) >= 1e6) return n.toExponential(3);
    return n.toFixed(Math.abs(n) < 1 ? 4 : 2);
  };
  const clockText = (n) =>
    linear && model.duration < 1 ? n.toFixed(5) : fmt(n);
  let timeFactor = 1;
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
    const [m, n, u, v, e, gap] = values;
    const noHit = model.hit === null;
    // Follow the pair only when a fixed camera would clip either body.
    const scale = (noHit ? 260 : 500) / gap;
    const offset = Math.max(s.y - 285 / scale, Math.min(s.x + 285 / scale, 0));
    const peak = Math.max(
      Math.abs(u),
      Math.abs(v),
      Math.abs(s.blue),
      Math.abs(s.orange),
      0.1,
    );
    line(0, 239, 800, 239, "#94b4df", 3);
    const step = gap / 5;
    const middle = Math.round(offset / step);
    for (let j = middle - 8; j <= middle + 8; j++) {
      const x = 400 + scale * (j * step - offset);
      line(x, 241, x, 261, "#94b4df", 2);
      for (let k = 1; k < 5; k++)
        line(
          x + (k * scale * step) / 5,
          241,
          x + (k * scale * step) / 5,
          249,
          "#94b4df",
          1,
        );
    }
    const distance = Math.max(0, s.y - s.x);
    text("Gap   " + Number(distance.toFixed(4)) + " m", 400, 319, white, 26);
    text(
      "Major tick   " + Number(step.toFixed(3)) + " m",
      400,
      361,
      "#b8c9e9",
      19,
    );
    for (const [x, velocity, mass, color, sign] of [
      [364 + scale * (s.x - offset), s.blue, m, blue, -1],
      [436 + scale * (s.y - offset), s.orange, n, gold, 1],
    ]) {
      sphere(x, 202, 36, color);
      const name =
        mass >= 1000 ? Number((mass / 1000).toFixed(5)) + " t" : mass + " kg";
      const labelX = Math.max(78, Math.min(722, x + sign * 34));
      text(name, labelX, 151, color, 22);
      const length = 16 + (Math.abs(velocity) / peak) * 114;
      const start = Math.min(786 - length, Math.max(14, x - length / 2));
      if (Math.abs(velocity) > 1e-12)
        arrow(
          velocity > 0 ? start : start + length,
          sign < 0 ? 65 : 107,
          Math.sign(velocity) * length,
          color,
        );
    }
    $("#event").textContent = noHit
      ? u === v
        ? "Constant gap"
        : "Moving apart"
      : !s.after
        ? "Approaching"
        : e === 0
          ? "Coupled"
          : "After impact";
    return [s.p, s.energy, s.loss, s.blue, s.orange, model.hit];
  }
  function skater(s) {
    grid();
    ctx.save();
    ctx.translate(400, 200);
    const radius = 208 * s.r;
    const reach = (s.r - 0.25) / 0.55;
    const follow = $("#follow").checked;
    // The moving reference mark keeps rotation visible in either camera frame.
    ctx.save();
    if (follow) ctx.rotate(s.theta);
    for (const r of [52, 104, 156]) circle(0, 0, r, "#a7cbec35", 1.5);
    for (let i = 0; i < 60; i++) {
      line(0, -184, 0, i % 5 === 0 ? -172 : -179, "#89aed0a0", 2);
      ctx.rotate(tau / 60);
    }
    line(0, -193, 0, -169, white, 4);
    ctx.restore();
    ctx.setLineDash([6, 6]);
    circle(0, 0, radius, "#ffc46baa", 2);
    ctx.setLineDash([]);
    if (!follow) ctx.rotate(-s.theta);
    ctx.lineCap = "round";

    // Top view. Elbows drop toward the ribs as arms fold, shortening their
    // projected lengths. Both hand centres stay exactly r from the spin axis.
    const tuck = 1 - reach;
    const handAngle = (tuck * Math.PI) / 3;
    const handX = radius * Math.cos(handAngle);
    const handY = -radius * Math.sin(handAngle);
    const bodyScale = 0.61 + 0.39 * reach;
    const shoulder = 42 * bodyScale;
    const elbowX = (handX + shoulder) / 2 + 17 * tuck;
    const elbowY = 5 + 16 * Math.sin(Math.PI * reach);
    const sleeve = 14 + 8 * bodyScale;
    for (const sign of [-1, 1]) {
      for (const [width, color] of [
        [sleeve + 4, "#0a2740"],
        [sleeve, "#15888e"],
        [sleeve * 0.46, mint],
      ]) {
        line(sign * shoulder, 0, sign * elbowX, elbowY, color, width);
        line(sign * elbowX, elbowY, sign * handX, handY, color, width);
      }
    }
    ctx.save();
    ctx.scale(bodyScale, bodyScale);
    ctx.beginPath();
    ctx.ellipse(0, 0, 52, 34, 0, 0, tau);
    const jacket = ctx.createLinearGradient(0, -34, 0, 34);
    jacket.addColorStop(0, "#6ff6dc");
    jacket.addColorStop(1, "#087986");
    ctx.fillStyle = jacket;
    ctx.fill();
    for (const sign of [-1, 1]) {
      line(sign * 39, -11, 0, -29, "#e4fffb", 4);
      line(sign * 42, 9, 0, 26, "#125e77", 4);
    }
    ctx.restore();
    // Head size changes only slightly as the skater tucks.
    ctx.save();
    const head = 0.85 + 0.15 * reach;
    ctx.scale(head, head);
    circle(0, -6, 22, "#dd976f");
    circle(0, 1, 23, "#412f36");
    sphere(0, 19, 11, "#8b5961");
    ctx.restore();
    for (const sign of [-1, 1]) {
      sphere(sign * handX, handY, 11 + values[0], gold);
    }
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
    if (linear && model.hit === null) {
      prompt = "Will the objects collide?";
      answer =
        values[2] === values[3]
          ? "No. Equal velocities keep the starting gap constant."
          : "No. The gap grows by " +
            fmt(values[3] - values[2]) +
            " metres each second. Increase the blue velocity above the orange velocity to produce an impact.";
    } else if (mode === "collision") {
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
        fmt(end.loss) +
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
    if (linear) readings[5].nextElementSibling.hidden = model.hit === null;
    scrub.value = t;
    $("#clock").value = clockText(t) + " / " + clockText(model.duration) + " s";
    scrub.setAttribute("aria-valuetext", clockText(t) + " seconds");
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
  function configure(activeSlider) {
    pause();
    t = 0;
    values = inputs.map((input, i) => {
      if (linear) {
        const slider = sliders[i];
        if (slider !== activeSlider)
          slider.value = i < 2 ? Math.log10(+input.value) : input.value;
        slider.setAttribute(
          "aria-valuetext",
          input.value + " " + slider.dataset.unit,
        );
        return +input.value;
      }
      input.previousElementSibling.value =
        input.value + " " + input.dataset.unit;
      return Number(input.value);
    });
    model = mechanics[mode](values);
    if (linear) {
      timeFactor = model.duration / 4;
      $("#impact").disabled = model.hit === null;
      $("#impact").textContent =
        model.hit === null ? "No collision" : "Jump to impact";
      $("#time-scale").textContent =
        "At 1×, 4 s of playback = " +
        clockText(model.duration) +
        " s simulated";
    }
    // Show the endpoint being adjusted. Starting playback from the final
    // preview replays the complete motion, just like reaching the end.
    if (mode === "skater" && activeSlider === inputs[3]) t = model.duration;
    scrub.max = model.duration;
    question();
    draw();
  }
  function step(now) {
    if (!playing) return;
    t = Math.min(
      model.duration,
      t +
        Math.min(0.08, (now - last) / 1000) *
          Number($("#rate").value) *
          timeFactor,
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
    if (mode === "skater") $("#follow").checked = false;
    preset();
  };
  $("#preset").onchange = preset;
  function custom(activeSlider) {
    $("#preset").value = "custom";
    configure(activeSlider);
  }
  if (linear) {
    $("#impact").onclick = () => {
      pause();
      t = model.hit;
      draw();
    };
    sliders.forEach((slider, i) => {
      const input = inputs[i];
      if (i < 2) {
        slider.min = -2;
        slider.max = 5;
        slider.step = "any";
      }
      slider.oninput = () => {
        input.value =
          i < 2
            ? Number((10 ** Number(slider.value)).toPrecision(3)).toFixed(2)
            : slider.value;
        custom(slider);
      };
      input.onchange = () => {
        const raw = input.valueAsNumber;
        const clamped = Number.isFinite(raw)
          ? Math.min(+input.max, Math.max(+input.min, raw))
          : values[i];
        input.value = Number(
          (Math.round(clamped / +input.step) * +input.step).toFixed(2),
        );
        custom();
      };
      input.onkeydown = (e) => {
        if (e.key === "Enter") input.blur();
      };
    });
  } else inputs.forEach((input) => (input.oninput = () => custom(input)));
  if (mode === "skater") {
    $("#follow").onchange = draw;
    $("#pose-start").onclick = () => {
      pause();
      t = 0;
      draw();
    };
    $("#pose-end").onclick = () => {
      pause();
      t = model.duration;
      draw();
    };
  }
  configure();
})();
