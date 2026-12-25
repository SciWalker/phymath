(() => {
  const canvas = $("#orbit"),
    settings = $("#settings");
  const examples = {
    pair: ["1,1", 2, 43, 1, 5, "lagoon"],
    classic: ["1,1", 48, 32, 1, 2.5, "lagoon"],
    shells: ["1,1", 36, 44, 3, 2, "spectrum"],
    knot: ["2,3", 1, 41, 1, 5, "fire"],
    weave: ["3,5", 12, 36, 1, 2, "lagoon"],
  };
  const explanations = {
    "1,1": [
      "Linked circles",
      "Each pair of distinct Hopf fibres links exactly once. Change the torus angle to vary the size of the central opening.",
    ],
    "1,-1": [
      "The mirror image",
      "Reverse the second winding and the circles link with opposite handedness. Compare the two Hopf views from the same angle.",
    ],
    "1,2": [
      "Two turns around the tube",
      "Each strand travels once around the central hole and twice around the tube. A single strand is unknotted, but two distinct strands link twice.",
    ],
    "2,3": [
      "A trefoil on a torus",
      "One fibre makes two turns around the central hole and three around the tube. Even a single strand is knotted. Set Fibres to 1 and rotate it to see the crossings.",
    ],
    "3,5": [
      "A (3, 5) torus knot",
      "Each fibre circles the central hole three times and the tube five times. Reduce the count to one to see how a single curve creates the weave.",
    ],
  };
  const tau = 2 * Math.PI,
    reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let pitch,
    roll,
    phase,
    zoom,
    playing,
    last = 0,
    frame,
    drag,
    curves,
    extent,
    pixelRatio;
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
  const ctx = gl ? null : canvas.getContext("2d");
  const render = gl ? renderer(gl) : fallback;

  // Expand each closed polyline perpendicular to its projected tangent.
  // The depth buffer keeps the over/under order correct at crossings.
  function renderer(gl) {
    const program = gl.createProgram();
    function shader(type, source) {
      const s = gl.createShader(type);
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program, s);
    }
    shader(
      gl.VERTEX_SHADER,
      `
     attribute vec3 point, tangent, tint;
     attribute float side;
     uniform mat3 rotation;
     uniform vec2 resolution;
     uniform float scale, radius, bound;
     varying vec3 color;
     varying float offset;
     void main(){
       vec3 v=rotation*point;
       vec2 t=(rotation*tangent).xy;
       vec2 n=vec2(-t.y,t.x)/max(length(t),.00001);
       vec2 xy=v.xy*scale+n*side*radius;
       gl_Position=vec4((xy+vec2(0.,10.))*2./resolution,-v.z/bound,1.);
       color=tint*(.83+.32*v.z/bound);
       offset=side;
     }`,
    );
    shader(
      gl.FRAGMENT_SHADER,
      `
     precision mediump float;
     varying vec3 color;
     varying float offset;
     void main(){
       float light=1.-.36*offset*offset;
       gl_FragColor=vec4(color*light,1.);
     }`,
    );
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    for (const [attr, size, start] of [
      ["point", 3, 0],
      ["tangent", 3, 3],
      ["tint", 3, 6],
      ["side", 1, 9],
    ]) {
      const loc = gl.getAttribLocation(program, attr);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 40, start * 4);
    }
    const u = (name) => gl.getUniformLocation(program, name);
    const rotation = u("rotation"),
      resolution = u("resolution"),
      scale = u("scale"),
      radius = u("radius"),
      bound = u("bound");
    function upload() {
      const vertices = new Float32Array(
        curves.length * (curves[0].points.length + 1) * 20,
      );
      let k = 0;
      for (const { points, color } of curves) {
        const n = points.length;
        for (let i = 0; i <= n; i++) {
          const v = points[i % n],
            next = points[(i + 1) % n],
            prev = points[(i + n - 1) % n];
          for (const side of [-1, 1]) {
            for (let j = 0; j < 3; j++) vertices[k++] = v[j];
            for (let j = 0; j < 3; j++) vertices[k++] = next[j] - prev[j];
            for (const c of color) vertices[k++] = c;
            vertices[k++] = side;
          }
        }
      }
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    }
    return function (matrix, size, thickness, updated) {
      if (updated) upload();
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix3fv(rotation, false, matrix);
      gl.uniform2f(resolution, canvas.width, canvas.height);
      gl.uniform1f(scale, size);
      gl.uniform1f(bound, extent * 1.05);
      gl.uniform1f(radius, thickness / 2);
      const n = (curves[0].points.length + 1) * 2;
      for (let i = 0; i < curves.length; i++)
        gl.drawArrays(gl.TRIANGLE_STRIP, i * n, n);
    };
  }
  function fallback(m, size, thickness) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineWidth = thickness;
    ctx.lineJoin = "round";
    for (const { points, color } of curves) {
      ctx.strokeStyle =
        "rgb(" + color.map((v) => Math.round(v * 255)).join(",") + ")";
      ctx.beginPath();
      for (const [x, y, z] of points) {
        ctx.lineTo(
          canvas.width / 2 + size * (m[0] * x + m[3] * y + m[6] * z),
          canvas.height / 2 - 10 - size * (m[1] * x + m[4] * y + m[7] * z),
        );
      }
      ctx.closePath();
      ctx.stroke();
    }
  }
  function tint(i, n) {
    const t = i / n;
    const hue = {
      lagoon: 205 - 59 * Math.cos(tau * t),
      fire: 12 + 45 * Math.cos(tau * t),
      spectrum: 180 + 360 * t,
      ice: 193,
    }[$("#palette").value];
    const dim = $("#trace").checked;
    if (dim && i === 0) return [1, 0.88, 0.36];
    return [0, 240, 120].map((shift) => {
      const k = ((hue + shift + 360) % 360) / 60;
      return (
        (0.29 + 0.71 * Math.max(0, Math.min(1, Math.abs(k - 3) - 1))) *
        (dim ? 0.32 : 1)
      );
    });
  }
  function rebuild() {
    const family = $("#family").value,
      [p, q] = family.split(",").map(Number);
    const count = +$("#count").value,
      layers = Math.min(count, +$("#layers").value);
    const angle = (+$("#angle").value * Math.PI) / 180;
    const samples = 160 * Math.max(p, Math.abs(q));
    extent = (1 + Math.sin(angle)) / Math.cos(angle);
    curves = [];
    for (let layer = 0; layer < layers; layer++) {
      // Sample concentric tori, with the outermost fixed by the angle control.
      const alpha = angle * (1 - (0.8 * layer) / layers);
      const a = Math.cos(alpha),
        b = Math.sin(alpha);
      const n = Math.floor(count / layers) + (layer < count % layers ? 1 : 0);
      for (let i = 0; i < n; i++) {
        // p*arg(z2)-q*arg(z1) is invariant along an orbit.
        const shift = (tau * (i + 0.5 * (layer % 2))) / n / p;
        const points = [];
        for (let j = 0; j < samples; j++) {
          const t = (tau * j) / samples,
            s = q * t + shift,
            d = 1 - b * Math.sin(s);
          points.push([
            (a * Math.cos(p * t)) / d,
            (a * Math.sin(p * t)) / d,
            (b * Math.cos(s)) / d,
          ]);
        }
        curves.push({ points, color: tint(curves.length, count) });
      }
    }
    $("#summary").textContent =
      count +
      (count === 1 ? " fibre" : " fibres") +
      " · " +
      layers +
      (layers === 1 ? " layer" : " layers");
    $("#winding").textContent = "(" + p + ", " + q + ")";
    const hole = Math.tan(Math.PI / 4 - angle / 2);
    const positions = Array.from(
      { length: layers },
      (_, i) => Math.floor(count / layers) + (i < count % layers ? 1 : 0),
    );
    $("#geometry").textContent =
      (layers === 1
        ? "One torus. "
        : "Fibres per layer, from outside in: " + positions.join(", ") + ". ") +
      "At α = " +
      $("#angle").value +
      "°, the outer torus has an inner radius of " +
      hole.toFixed(2) +
      " and an outer radius of " +
      extent.toFixed(2) +
      " before the camera scales the scene.";
    const [title, text] = explanations[family];
    if ($("#concept").textContent !== title) {
      $("#concept").textContent = title;
      $("#description").textContent = text;
    }
    draw(true);
  }
  function draw(updated = false) {
    if (!curves || !pixelRatio) return;
    const tilt = pitch + 0.27 * Math.sin(phase - 0.2);
    const c = Math.cos(phase),
      s = Math.sin(phase),
      a = Math.cos(tilt),
      b = Math.sin(tilt),
      r = Math.cos(roll),
      d = Math.sin(roll);
    const matrix = [
      r * c - d * a * s,
      d * c + r * a * s,
      b * s,
      -r * s - d * a * c,
      -d * s + r * a * c,
      b * c,
      d * b,
      -r * b,
      a,
    ];
    const size =
      (Math.min(
        canvas.width * 0.46,
        (canvas.height - 100 * pixelRatio) * 0.49,
      ) *
        zoom) /
      extent;
    render(matrix, size, $("#width").value * pixelRatio, updated);
  }
  function magnify(value) {
    zoom = Math.max(0.5, Math.min(3, Math.round(value * 10) / 10));
    $("#magnification").value = Math.round(zoom * 100) + "%";
    $("#smaller").disabled = zoom <= 0.5;
    $("#larger").disabled = zoom >= 3;
    draw();
  }
  function resetView() {
    pitch = 0.86;
    roll = 0.44;
    phase = 0.2;
    magnify(1);
  }
  function tick(now) {
    if (!drag && now - last >= 30) {
      phase += Math.min(75, now - last) * 0.00032 * $("#speed").value;
      last = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function play(on) {
    playing = on;
    $("#motion").textContent = on ? "Ⅱ  Pause" : "▶  Play";
    cancelAnimationFrame(frame);
    if (on) frame = requestAnimationFrame(tick);
  }
  function update(id) {
    $("#layers").max = Math.min(5, +$("#count").value);
    for (const [name, unit] of Object.entries({
      count: "",
      layers: "",
      angle: "°",
      speed: "×",
      width: " px",
    })) {
      $("#" + name + "-out").value = $("#" + name).value + unit;
    }
    const keys = ["family", "count", "angle", "layers", "width", "palette"];
    for (const button of document.querySelectorAll("[data-example]")) {
      const match = examples[button.dataset.example].every(
        (v, i) => String(v) === $("#" + keys[i]).value,
      );
      button.setAttribute("aria-pressed", match);
    }
    if (id === "width" || id === "speed") draw();
    else rebuild();
  }
  function preset(name) {
    const values = examples[name];
    $("#speed").value = 1;
    $("#layers").max = 5;
    ["family", "count", "angle", "layers", "width", "palette"].forEach(
      (id, i) => ($("#" + id).value = values[i]),
    );
    $("#trace").checked = false;
    resetView();
    update();
  }
  settings.oninput = (e) => update(e.target.id);
  // Save the chosen geometry in the URL without reloading the model.
  function saveSettings(name) {
    const url = new URL(location.href);
    url.searchParams.set("example", name);
    for (const input of settings.querySelectorAll("select, input")) {
      url.searchParams.delete(input.id);
      if (name === "custom")
        url.searchParams.set(
          input.id,
          input.type === "checkbox" ? Number(input.checked) : input.value,
        );
    }
    history.replaceState(null, "", url);
  }
  settings.onchange = () => saveSettings("custom");
  settings.onsubmit = (e) => e.preventDefault();
  for (const button of document.querySelectorAll("[data-example]"))
    button.onclick = () => {
      preset(button.dataset.example);
      saveSettings(button.dataset.example);
    };
  $("#defaults").onclick = () => {
    settings.reset();
    saveSettings("classic");
    preset("classic");
    play(!reduce.matches);
  };
  $("#motion").onclick = () => play(!playing);
  $("#smaller").onclick = () => magnify(zoom - 0.2);
  $("#larger").onclick = () => magnify(zoom + 0.2);
  $("#recenter").onclick = resetView;
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = e;
  };
  canvas.onlostpointercapture = () => (drag = null);
  canvas.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    pitch += (e.clientY - drag.clientY) * 0.01;
    roll -= (e.clientX - drag.clientX) * 0.01;
    drag = e;
    draw();
  };
  canvas.onkeydown = (e) => {
    switch (e.key) {
      case " ":
        play(!playing);
        break;
      case "+":
      case "=":
        magnify(zoom + 0.2);
        break;
      case "-":
        magnify(zoom - 0.2);
        break;
      case "ArrowLeft":
        roll += 0.1;
        break;
      case "ArrowRight":
        roll -= 0.1;
        break;
      case "ArrowUp":
        pitch -= 0.1;
        break;
      case "ArrowDown":
        pitch += 0.1;
        break;
      default:
        return;
    }
    e.preventDefault();
    draw();
  };
  new ResizeObserver(() => {
    pixelRatio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * pixelRatio);
    canvas.height = Math.round(canvas.clientHeight * pixelRatio);
    draw(true);
  }).observe(canvas);
  const query = new URLSearchParams(location.search);
  const initial = query.get("example");
  preset(Object.hasOwn(examples, initial) ? initial : "classic");
  if (initial === "custom") {
    for (const input of settings.querySelectorAll("select, input")) {
      const value = query.get(input.id);
      if (value === null) continue;
      if (input.type === "checkbox") input.checked = value === "1";
      else if (
        input.type === "range" ||
        Array.from(input.options).some((o) => o.value === value)
      )
        input.value = value;
    }
    update();
  }
  play(!reduce.matches);
})();
