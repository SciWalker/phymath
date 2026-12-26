(() => {
  const canvas = $("#scene"),
    ctx = canvas.getContext("2d");
  ctx.scale(2, 2);
  const names = ["temperature", "amount", "volume", "gravity"];
  const presets = {
    room: [300, 50, 100, 0],
    pair: [300, 2, 100, 0],
    dense: [300, 200, 50, 0],
    hot: [3000, 80, 100, 0],
    fall: [100, 80, 100, 1],
  };
  const settings = {};
  let gas,
    playing = false,
    frame,
    last;
  const run = $("#run"),
    toggle = $("#collide");
  const sprites = ["#ffb952", "#52e0e5", "#78aaff"].map((color) => {
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 36;
    const c = sprite.getContext("2d");
    const g = c.createRadialGradient(13, 12, 0, 18, 18, 15);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.55, color);
    g.addColorStop(1, color + "88");
    c.fillStyle = g;
    c.beginPath();
    c.arc(18, 18, 14, 0, Math.PI * 2);
    c.fill();
    return sprite;
  });
  function draw() {
    ctx.fillStyle = "#08162c";
    ctx.fillRect(0, 0, 800, 400);
    const left = (800 - gas.width) / 2;
    ctx.save();
    ctx.translate(left, 20);
    ctx.fillStyle = "#10284a";
    ctx.fillRect(0, 0, gas.width, 360);
    ctx.fillStyle = "#7197cc40";
    for (let x = 20; x < gas.width; x += 30)
      for (let y = 15; y < 360; y += 30) ctx.fillRect(x, y, 2, 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#5a92bf";
    ctx.strokeRect(0, 0, gas.width, 360);
    for (let i = gas.atoms.length - 1; i >= 0; i--) {
      const a = gas.atoms[i];
      if (a.flash > 0) {
        ctx.strokeStyle = "rgba(255,255,255," + a.flash / 0.06 + ")";
        ctx.beginPath();
        ctx.arc(a.x, a.y, 9, 0, 2 * Math.PI);
        ctx.stroke();
      }
      ctx.drawImage(
        sprites[i === 0 ? 0 : i % 3 === 0 ? 2 : 1],
        a.x - 9,
        a.y - 9,
        18,
        18,
      );
    }
    ctx.restore();
    $("#time").textContent = gas.time.toFixed(2);
    $("#pairs").textContent = gas.pairs.toLocaleString();
    $("#walls").textContent = gas.walls.toLocaleString();
  }
  function readouts() {
    $("#rms").textContent = Math.round(
      Math.sqrt((3 * 8.314 * settings.temperature) / 0.02018),
    ).toLocaleString();
    $("#pressure").textContent = Number(
      (
        ((((settings.amount / 50) * settings.temperature) / 300) * 100) /
        settings.volume
      ).toPrecision(4),
    );
    $("#capacity").textContent = settings.volume + "%";
    $("#event").textContent = "Collisions " + (toggle.checked ? "on" : "off");
  }
  function step(now) {
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    gas.advance(dt * Number($("#rate").value));
    draw();
    frame = requestAnimationFrame(step);
  }
  function play(on) {
    playing = on;
    cancelAnimationFrame(frame);
    run.textContent = playing ? "Pause" : gas.time > 0 ? "Resume" : "Start";
    if (on) {
      last = performance.now();
      frame = requestAnimationFrame(step);
    }
  }
  function restart() {
    gas = new GasChamber({ ...settings, collide: toggle.checked });
    play(false);
    readouts();
    draw();
  }
  function setValue(name, value) {
    settings[name] = value;
    $("#" + name).value = value;
    $("#" + name + "-slider").value = value;
  }
  function preset(key) {
    names.forEach((name, i) => setValue(name, presets[key][i]));
    $("#preset").value = key;
    toggle.checked = true;
    $("#rate").value = "1";
    restart();
  }
  for (const name of names) {
    const input = $("#" + name),
      slider = $("#" + name + "-slider");
    function change(value) {
      const clamped = Math.max(+input.min, Math.min(+input.max, value));
      const snapped = Number(
        (Math.round(clamped / input.step) * input.step).toFixed(1),
      );
      setValue(name, snapped);
      $("#preset").value = "custom";
      if (name === "amount" || name === "volume") {
        restart();
        return;
      }
      if (name === "temperature") gas.heat(snapped);
      if (name === "gravity") gas.gravity = snapped;
      readouts();
      draw();
    }
    slider.oninput = () => change(+slider.value);
    input.onchange = () =>
      change(
        Number.isFinite(input.valueAsNumber)
          ? input.valueAsNumber
          : settings[name],
      );
    input.onkeydown = (e) => {
      if (e.key === "Enter") input.blur();
    };
  }
  toggle.onchange = () => {
    gas.collide = toggle.checked;
    readouts();
  };
  $("#wind").onclick = () => {
    gas.gust();
    if (!playing) play(true);
  };
  $("#preset").onchange = (e) => preset(e.target.value);
  $("#repeat").onclick = restart;
  $("#restart").onclick = () => preset("room");
  run.onclick = () => play(!playing);
  preset("room");
})();
