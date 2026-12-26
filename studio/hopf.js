(() => {
  const canvas = $("#orbit"),
    settings = $("#settings");
  const examples = {
    pair: ["1,1", 2, 43, 1, 5, "base"],
    classic: ["1,1", 48, 32, 1, 2.5, "base"],
    shells: ["1,1", 36, 44, 3, 2, "spectrum"],
    poles: ["1,1", 2, 45, 1, 5, "base"],
    knot: ["2,3", 1, 41, 1, 5, "fire"],
    weave: ["3,5", 12, 36, 1, 2, "base"],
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
      if (updated && curves.length) upload();
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (!curves.length) return;
      gl.uniformMatrix3fv(rotation, false, matrix);
      gl.uniform2f(resolution, canvas.width, canvas.height);
      gl.uniform1f(scale, size);
      gl.uniform1f(bound, boundRadius * 1.05);
      gl.uniform1f(radius, thickness / 2);
      const n = (curves[0].points.length + 1) * 2;
      for (let i = 0; i < curves.length; i++)
        gl.drawArrays(gl.TRIANGLE_STRIP, i * n, curves[i].line ? n - 2 : n);
    };
  }
  function fallback(m, size, thickness) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineWidth = thickness;
    ctx.lineJoin = "round";
    for (const { points, color, line } of curves) {
      ctx.strokeStyle =
        "rgb(" + color.map((v) => Math.round(v * 255)).join(",") + ")";
      ctx.beginPath();
      for (const [x, y, z] of points) {
        ctx.lineTo(
          canvas.width / 2 + size * (m[0] * x + m[3] * y + m[6] * z),
          canvas.height / 2 - 10 - size * (m[1] * x + m[4] * y + m[7] * z),
        );
      }
      if (!line) ctx.closePath();
      ctx.stroke();
    }
  }
  const rad = Math.PI / 180,
    { sin, cos, sqrt } = Math;
  const el = (id) => document.getElementById(id),
    val = (id) => +el(id).value;
  const sphere = el("baseSphere"),
    base = sphere.getContext("2d"),
    screen = el("overlay"),
    ink = screen.getContext("2d");
  let mode = "explore",
    south = false,
    selected = 0,
    custom = null,
    labels = [],
    boundRadius = 1,
    clock = 0,
    spin = 0,
    picking = false;
  const engineering = () => mode === "spin" || mode === "quad";
  const classic = () => el("family").value === "1,1";
  const css = (c) => "rgb(" + c.map((v) => Math.round(v * 255)).join(",") + ")";
  function tint([lat, lon]) {
    if (mode === "flow") lon = 200 + lat * 1.7;
    let h = {
      base: lon,
      lagoon: 205 - 59 * cos(lon * rad),
      fire: 12 + 45 * cos(lon * rad),
      spectrum: 180 + lon,
      ice: 193,
    }[el("palette").value];
    const l = 0.635 + lat * 0.00165;
    return [0, 240, 120].map((shift) => {
      const k = ((h + shift + 360) % 360) / 60;
      return (
        l +
        0.9 *
          Math.min(l, 1 - l) *
          Math.max(-1, Math.min(1, Math.abs(k - 3) - 2))
      );
    });
  }
  function circle(ctx, x, y, r, fill, edge) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.stroke();
    }
  }
  function globe() {
    base.clearRect(0, 0, 300, 300);
    const shade = base.createRadialGradient(100, 80, 10, 150, 150, 134);
    shade.addColorStop(0, "#38678c");
    shade.addColorStop(1, "#08152e");
    base.lineWidth = 2;
    circle(base, 150, 150, 134, shade, "#94d8ff");
    for (let i = 0; i < 12; i++) {
      base.beginPath();
      base.moveTo(150, 150);
      base.lineTo(
        150 + 134 * cos((i * tau) / 12),
        150 + 134 * sin((i * tau) / 12),
      );
      base.strokeStyle = "#ffffff35";
      base.stroke();
    }
    for (let i = 1; i < 4; i++)
      circle(base, 150, 150, 134 * sin((i * tau) / 16), null, "#ffffff42");
    function mark(pair, active) {
      const [lat, lon] = pair;
      if (south ? lat > 0 : lat < 0) return;
      const d = 134 * cos(lat * rad);
      base.lineWidth = active ? 4 : 1;
      circle(
        base,
        150 + d * cos(lon * rad),
        150 - d * sin(lon * rad),
        active ? 11 : 6,
        css(tint(pair)),
        active ? "white" : "#041635",
      );
    }
    labels.forEach((pair, i) => {
      if (i !== selected) mark(pair, false);
    });
    if (labels[selected]) mark(labels[selected], true);
    el("flip").textContent = (south ? "S² South" : "S² North") + " ⇅";
  }
  function ring(lat, n, offset = 0) {
    return Array.from({ length: Math.abs(lat) === 90 ? 1 : n }, (_, i) => [
      lat,
      Math.abs(lat) === 90 ? 0 : (360 * (i + offset)) / n,
    ]);
  }
  function generate() {
    const n = val("count"),
      layers = Math.min(n, val("layers"));
    return Array.from({ length: layers }, (_, i) =>
      ring(
        90 - 2 * val("angle") * (1 - (0.8 * i) / layers),
        Math.floor(n / layers) + (i < n % layers ? 1 : 0),
        0.5 * (i % 2),
      ),
    ).flat();
  }
  function syncPoint() {
    const point = labels[selected];
    if (!point) return;
    el("lat").value = Math.round(point[0]);
    el("lon").value = Math.round(point[1]) % 360;
    south = point[0] < 0;
  }
  // The projected circle has centre tan(alpha) f, radius sec(alpha),
  // and orthonormal in-plane directions (a e + b k) and f.
  function fibre(pair, i) {
    const [lat, lon] = pair,
      alpha = ((90 - lat) * rad) / 2,
      phi = lon * rad,
      a = cos(alpha),
      b = sin(alpha);
    const [p, q] = el("family").value.split(",").map(Number);
    const standard = classic();
    const line = lat === -90,
      n = val("samples");
    const C = cos(phi),
      S = sin(phi);
    function point(t) {
      if (line) return [0, 0, 6 * (0.5 - t / tau)];
      if (standard) {
        const u = cos(t),
          v = (b + sin(t)) / a;
        return [C * u + S * v, -S * u + C * v, (b * u) / a];
      }
      const s = q * t + phi / p,
        d = 1 - b * sin(s);
      return [(a * cos(p * t)) / d, (a * sin(p * t)) / d, (b * cos(s)) / d];
    }
    const color = tint(pair),
      dim = el("trace").checked && i !== selected;
    return {
      line,
      point,
      a,
      color: color.map((v) => v * (dim ? 0.23 : mode === "flow" ? 0.47 : 1)),
      points: Array.from({ length: n }, (_, j) =>
        point((tau * j) / (line ? n - 1 : n)),
      ),
    };
  }
  function rebuild() {
    const eng = engineering(),
      flow = mode === "flow",
      standard = classic();
    labels = custom ?? generate();
    if (selected >= labels.length) selected = 0;
    syncPoint();
    el("picker").hidden = !standard;
    el("presets").hidden = mode !== "explore";
    el("typeLabel").hidden = mode !== "explore";
    el("actions").hidden = !standard || eng;
    el("colours").hidden = eng || flow;
    for (const id of [
      "lat",
      "lon",
      "turn",
      "yaw",
      "count",
      "angle",
      "layers",
      "density",
      "width",
      "samples",
      "trace",
      "nested",
    ]) {
      const show =
        {
          lat: standard,
          lon: standard,
          turn: mode === "spin",
          yaw: mode === "quad",
          density: flow,
          nested: flow,
          layers: !eng && !flow,
          trace: !eng && !flow,
        }[id] ?? !eng;
      el(id).closest("label").hidden = !show;
    }
    el("count").closest("label").firstChild.textContent = custom
      ? "Fibres per new ring"
      : "Fibres";
    el("angle").closest("label").hidden = eng || !!custom;
    el("layers").closest("label").hidden = eng || flow || !!custom;
    el("layers").max = Math.min(5, val("count"));
    for (const input of settings.querySelectorAll("[type=range]")) {
      const unit =
        {
          lat: "°",
          lon: "°",
          turn: "°",
          yaw: "°",
          angle: "°",
          speed: "×",
          width: " px",
        }[input.id] || "";
      el(input.id + "-out").value = input.value + unit;
    }
    curves = eng ? [] : labels.map(fibre);
    extent = Math.max(
      1,
      ...labels.map(([lat]) =>
        lat === -90 ? 1.6 : Math.tan(((90 - lat) * rad) / 4 + Math.PI / 4),
      ),
    );
    boundRadius = Math.max(3, extent);
    const layers = new Set(labels.map((pair) => pair[0])).size;
    if (flow) el("nested").checked = layers > 1;
    el("summary").textContent = eng
      ? mode === "spin"
        ? "Satellite"
        : "Quadrotor"
      : labels.length +
        (labels.length === 1 ? " fibre" : " fibres") +
        " · " +
        layers +
        (layers === 1 ? " layer" : " layers");
    el("winding").textContent = eng
      ? "S³ → S²"
      : standard
        ? "|link| = 1"
        : "(" + el("family").value.replace(",", ", ") + ")";
    const copy = {
      spin: [
        "One axis, two turns",
        "Press Play or drag fibre phase. Watch the solar panels rotate about the green axis.",
      ],
      quad: [
        "From thrust to attitude",
        "Choose thrust on S², then vary yaw. The green Z arrow shows thrust and stays fixed as yaw changes. Hover is at +90° latitude.",
      ],
      flow: [
        "Linked streamlines",
        "Press Play to follow the particles. Each latitude has its own colour. Toggle nested tori to compare lap times.",
      ],
      explore: explanations[el("family").value],
    }[mode];
    el("instruction").textContent =
      mode === "explore" && standard
        ? "Tap S² to add or select a fibre. Drag to move it. Add a ring at the selected latitude."
        : copy[1];
    el("concept").textContent = copy[0];
    el("description").textContent = copy[1];
    const line = labels.some(([l]) => l === -90);
    el("geometry").textContent = eng
      ? "Local up maps to the selected point on S². Change longitude and latitude to steer it."
      : line
        ? "The south polar fibre passes through the projection point. Its two ends meet at infinity."
        : !labels.length
          ? "Tap the sphere to place your first fibre."
          : custom
            ? "Each latitude between the poles determines one torus. Each longitude picks one circle on it."
            : "At α = " +
              val("angle") +
              "°, the outer torus has inner radius " +
              (1 / extent).toFixed(2) +
              " and outer radius " +
              extent.toFixed(2) +
              " before camera scaling.";
    el("telemetry").textContent =
      line && !eng
        ? "South pole · line through infinity"
        : flow
          ? curves.length * val("density") + " particles · equal speed"
          : standard && labels.length
            ? "Selected fibre " + (selected + 1) + " of " + labels.length
            : "";
    for (const btn of document.querySelectorAll("[data-example]"))
      btn.setAttribute(
        "aria-pressed",
        btn.dataset.example === "poles"
          ? line && labels.length === 2
          : !custom &&
              examples[btn.dataset.example].every(
                (v, i) => String(v) === el(keys[i]).value,
              ),
      );
    globe();
    draw(true);
  }
  function attitude([lat, lon], t) {
    const a = ((90 - lat) * rad) / 2,
      s = t + lon * rad;
    const w = cos(a) * cos(t),
      x = -sin(a) * sin(s),
      y = sin(a) * cos(s),
      z = -cos(a) * sin(t);
    return {
      q: [w, x, y, z],
      axes: [
        [1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y)],
        [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)],
        [2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)],
      ],
    };
  }
  function craft(project) {
    const quad = mode === "quad",
      t = quad ? (-val("yaw") * rad) / 2 : spin;
    const { q, axes } = attitude(labels[selected], t);
    // Opposite points of the phase circle represent one physical orientation.
    const cx = screen.width / pixelRatio - 57,
      cy = 84,
      R = 32;
    ink.lineWidth = 2;
    circle(ink, cx, cy, R, "#0a1935", "#688eb1");
    const hue = css(tint(labels[selected]));
    ink.strokeStyle = hue;
    ink.beginPath();
    ink.arc(cx, cy, R, 0, -t, t > 0);
    ink.stroke();
    for (const sign of [1, -1]) {
      const x = cx + sign * R * cos(t),
        y = cy - sign * R * sin(t);
      circle(ink, x, y, 5, sign === 1 ? hue : "#0a1935", "white");
    }
    ink.fillStyle = "#effaff";
    ink.font = "12px monospace";
    ink.textAlign = "center";
    ink.fillText(Math.round(t / rad) + "°", cx, cy + 4);
    ink.fillText("q  /  −q", cx, cy + 52);
    const fmt = (v) => v.map((x) => x.toFixed(2)).join(", ");
    const lat = labels[selected][0];
    el("telemetry").textContent =
      (quad ? "Thrust" : "Axis") +
      " = (" +
      fmt(axes[2]) +
      ")\nq = (" +
      fmt(q) +
      ")\n" +
      (quad
        ? lat === -90
          ? "Singularity · longitude sets the tilt axis"
          : (lat + 90).toFixed(0) + "° from singularity at straight down"
        : "q and −q give the same attitude");
    const body = ([x, y, z]) =>
      project(axes[0].map((u, i) => x * u + y * axes[1][i] + z * axes[2][i]));
    const faces = [];
    function face(vertices, fill, edge = "#10253f") {
      const pts = vertices.map(body);
      faces.push({
        pts,
        fill,
        edge,
        depth: pts.reduce((d, p) => d + p[2], 0) / pts.length,
      });
    }
    function box(x, y, z, l, w, h, color) {
      const corners = Array.from({ length: 8 }, (_, i) => [
        x + (i & 1 ? l : -l),
        y + (i & 2 ? w : -w),
        z + (i & 4 ? h : -h),
      ]);
      [
        [0, 1, 3, 2],
        [4, 5, 7, 6],
        [0, 1, 5, 4],
        [2, 3, 7, 6],
        [0, 2, 6, 4],
        [1, 3, 7, 5],
      ].forEach((ids, i) =>
        face(
          ids.map((j) => corners[j]),
          i === 1 ? color : i === 0 ? "#425575" : i < 4 ? "#86abc7" : "#53769b",
        ),
      );
    }
    if (quad) {
      for (const sign of [-1, 1]) {
        face(
          [
            [-0.71, -sign * 0.63, 0],
            [-0.63, -sign * 0.71, 0],
            [0.71, sign * 0.63, 0],
            [0.63, sign * 0.71, 0],
          ],
          "#a5bed2",
        );
        for (const side of [-1, 1]) {
          const x = sign * 0.67,
            y = side * 0.67;
          const rim = Array.from({ length: 36 }, (_, i) => [
            x + 0.31 * cos((tau * i) / 36),
            y + 0.31 * sin((tau * i) / 36),
            0.08,
          ]);
          face(rim, "#173351cf", sign > 0 ? "#ff966f" : "#63e7ea");
          box(
            x,
            y,
            0.11,
            0.265,
            0.037,
            0.018,
            sign > 0 ? "#ff9564" : "#6cece4",
          );
          box(x, y, 0.06, 0.065, 0.065, 0.095, "#eef8ff");
        }
      }
      box(0, 0, 0, 0.29, 0.21, 0.14, "#effaff");
      box(0.26, 0, 0.15, 0.05, 0.175, 0.015, "#ff714c");
    } else {
      box(0, 0, 0, 0.34, 0.31, 0.32, "#ffcc66");
      box(0, 0, 0.36, 0.24, 0.22, 0.05, "#fff0b8");
      box(0.36, 0, 0, 0.05, 0.17, 0.16, "#65d6f7");
      for (const side of [-1, 1]) {
        box(side * 0.42, 0, 0, 0.08, 0.04, 0.04, "#effaff");
        for (let i = 0; i < 5; i++)
          for (let j = -1; j <= 1; j++) {
            const x = side * (0.57 + i * 0.16),
              y = j * 0.21;
            face(
              [
                [x - 0.076, y - 0.1, 0],
                [x + 0.076, y - 0.1, 0],
                [x + 0.076, y + 0.1, 0],
                [x - 0.076, y + 0.1, 0],
              ],
              i % 2 ? "#255ab0" : "#3876cd",
              "#a2ddff",
            );
          }
      }
    }
    ink.lineWidth = 1;
    for (const { pts, fill, edge } of faces.sort((a, b) => a.depth - b.depth)) {
      ink.beginPath();
      for (const [x, y] of pts) ink.lineTo(x, y);
      ink.closePath();
      ink.fillStyle = fill;
      ink.fill();
      ink.strokeStyle = edge;
      ink.stroke();
    }
    function arrow(i, label, color) {
      const [cx, cy] = project([0, 0, 0]),
        [x, y, d] = project(axes[i].map((u) => u * (i === 2 ? 1.44 : 1.15)));
      const dir = Math.atan2(y - cy, x - cx);
      ink.strokeStyle = ink.fillStyle = color;
      ink.lineWidth = 3;
      ink.setLineDash(d < 0 ? [6, 4] : []);
      ink.beginPath();
      ink.moveTo(cx, cy);
      ink.lineTo(x, y);
      ink.stroke();
      ink.setLineDash([]);
      ink.beginPath();
      ink.moveTo(x, y);
      for (const s of [-1, 1])
        ink.lineTo(x - 12 * cos(dir + 0.45 * s), y - 12 * sin(dir + 0.45 * s));
      ink.fill();
      ink.font = "bold 13px monospace";
      ink.textAlign = "center";
      const ty = y + (y > cy ? 19 : -10);
      ink.strokeStyle = "#07142b";
      ink.strokeText(label, x, ty);
      ink.fillText(label, x, ty);
    }
    if (quad) {
      arrow(0, "X", "#ff876a");
      arrow(1, "Y", "#62beff");
    }
    arrow(2, quad ? "Z" : "axis", "#75ffbd");
  }
  function particles(project) {
    const n = val("density");
    ink.lineWidth = 1;
    curves.forEach(({ line, point, a }, i) => {
      const pair = labels[i],
        c = css(tint(pair));
      ink.fillStyle = c;
      for (let j = 0; j < n; j++) {
        const start = tau * (j / n + ((i * 0.618) % 1));
        for (let k = 5; k >= 0; k--) {
          const t = start + (clock - 0.024 * k) * (line ? tau / 6 : a);
          const [x, y] = project(point(line ? (t + tau) % tau : t));
          ink.globalAlpha = 1 - k * 0.155;
          circle(ink, x, y, k ? 2.3 - 0.26 * k : 3.1, c, k ? null : "#ffffff");
        }
      }
    });
    ink.globalAlpha = 1;
  }
  function draw(updated = false) {
    if (!curves || !pixelRatio) return;
    const tilt = pitch + 0.27 * sin(phase - 0.2),
      c = cos(phase),
      s = sin(phase),
      a = cos(tilt),
      b = sin(tilt),
      r = cos(roll),
      d = sin(roll);
    const m = [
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
    const w = canvas.width / pixelRatio,
      h = canvas.height / pixelRatio;
    const size =
      (Math.min(w * 0.445, (h - 122) * 0.48) * zoom) /
      (engineering() ? 1.8 : extent);
    render(m, size * pixelRatio, val("width") * pixelRatio, updated);
    ink.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ink.clearRect(0, 0, w, h);
    const project = ([x, y, z]) => [
      w / 2 + size * (m[0] * x + m[3] * y + m[6] * z),
      h / 2 +
        (engineering() && w < 500 ? 28 : -10 / pixelRatio) -
        size * (m[1] * x + m[4] * y + m[7] * z),
      m[2] * x + m[5] * y + m[8] * z,
    ];
    if (engineering()) craft(project);
    else if (mode === "flow") particles(project);
  }
  function magnify(value) {
    zoom = Math.max(0.5, Math.min(3, Math.round(value * 10) / 10));
    $("#magnification").value = Math.round(zoom * 100) + "%";
    $("#smaller").disabled = zoom <= 0.5;
    $("#larger").disabled = zoom >= 3;
    draw();
  }
  function resetView() {
    pitch = engineering() ? 0.44 : 0.86;
    roll = engineering() ? 0.12 : 0.44;
    phase = engineering() ? 0.95 : 0.2;
    magnify(1);
  }
  function tick(now) {
    if (!drag && !picking && now - last >= 30) {
      const dt = Math.min(75, now - last) * 0.001 * val("speed");
      last = now;
      if (mode === "spin") {
        spin = (spin + dt * 0.46) % tau;
        el("turn").value = Math.round(spin / rad);
        el("turn-out").value = el("turn").value + "°";
      } else if (mode === "flow") clock += dt;
      else if (!el("lock").checked) phase += dt * 0.32;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function play(on) {
    playing = on;
    el("motion").textContent = on
      ? "Ⅱ Pause"
      : mode === "quad"
        ? "▶ Orbit"
        : "▶ Play";
    cancelAnimationFrame(frame);
    if (on) frame = requestAnimationFrame(tick);
  }
  const keys = ["family", "count", "angle", "layers", "width", "palette"];
  function preset(name) {
    el("layers").max = 5;
    el("samples").value = Math.max(
      240,
      160 * Math.abs(+examples[name][0].split(",")[1]),
    );
    keys.forEach((id, i) => (el(id).value = examples[name][i]));
    selected = 0;
    custom =
      name === "poles"
        ? [
            [90, 0],
            [-90, 0],
          ]
        : null;
    el("trace").checked = false;
    el("speed").value = 1;
    el("turn").value = 0;
    clock = spin = 0;
    resetView();
    rebuild();
  }
  function choose(next) {
    const switchCamera = engineering() !== ["spin", "quad"].includes(next);
    mode = el("mode").value = next;
    for (const btn of document.querySelectorAll("[data-mode]"))
      btn.setAttribute("aria-pressed", btn.dataset.mode === mode);
    if (mode !== "explore") {
      el("family").value = "1,1";
      el("palette").value = "base";
      el("trace").checked = false;
      if (engineering() && !labels.length) custom = [[90, 0]];
    }

    play(
      !reduce.matches &&
        mode !== "quad" &&
        !(mode === "explore" && el("lock").checked),
    );
    rebuild();
    if (switchCamera && !el("lock").checked) resetView();
  }
  function save() {
    const url = new URL(location.href),
      params = url.searchParams;
    params.set("example", "custom");
    for (const field of settings.querySelectorAll("select,input"))
      params.set(
        field.id,
        field.type === "checkbox" ? Number(field.checked) : field.value,
      );
    params.set("selected", selected);
    if (custom)
      params.set(
        "points",
        custom
          .map((pair) => pair.map((n) => +n.toFixed(5)).join(","))
          .join("_"),
      );
    else params.delete("points");
    history.replaceState(null, "", url);
  }
  function selectPoint(pair, add = false) {
    custom = labels.slice();
    if (add && !engineering()) {
      if (custom.length >= 288) {
        el("telemetry").textContent =
          "288 fibres reached. Clear the view to start again.";
        return;
      }
      selected = custom.length;
    }
    const same = custom.findIndex(
      ([lat, lon]) =>
        lat === pair[0] && (Math.abs(lat) === 90 || lon === pair[1]),
    );
    if (same >= 0 && same !== selected) selected = same;
    custom[selected] = pair;
    el("trace").checked = mode === "explore";
    rebuild();
  }
  function pick(e, start) {
    const rect = sphere.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 300,
      y = (0.5 - (e.clientY - rect.top) / rect.height) * 300;
    const radius = Math.hypot(x, y);
    if (start && radius > 146) return;
    picking = true;
    if (start) {
      sphere.setPointerCapture(e.pointerId);
      let best = 14,
        idx = -1;
      labels.forEach(([lat, lon], i) => {
        if (south ? lat > 0 : lat < 0) return;
        const d = 134 * cos(lat * rad),
          dist = Math.hypot(x - d * cos(lon * rad), y - d * sin(lon * rad));
        if (dist < best) {
          idx = i;
          best = dist;
        }
      });
      if (idx >= 0) {
        selected = idx;
        el("trace").checked = mode === "explore";
        rebuild();
        return;
      }
    }
    const lat =
      radius < 6 ? 90 : Math.round(Math.acos(Math.min(1, radius / 134)) / rad);
    selectPoint(
      [
        south ? -lat : lat,
        lat === 90 ? 0 : Math.round(Math.atan2(y, x) / rad + 360) % 360,
      ],
      start,
    );
  }
  sphere.onpointerdown = (e) => pick(e, true);
  sphere.onpointermove = (e) => {
    if (picking && sphere.hasPointerCapture(e.pointerId)) pick(e, false);
  };
  sphere.onlostpointercapture = () => {
    picking = false;
    save();
  };
  el("flip").onclick = () => {
    south = !south;
    globe();
  };
  el("clearAll").onclick = () => {
    custom = [];
    selected = 0;
    el("trace").checked = false;
    rebuild();
    save();
  };
  el("ring").onclick = () => {
    const lat = val("lat");
    custom = labels.filter(([l]) => Math.abs(l - lat) > 0.001);
    const additions = ring(lat, val("count"));
    if (custom.length + additions.length > 288) {
      custom = labels;
      el("telemetry").textContent =
        "This ring would exceed 288 fibres. Reduce the ring count.";
      return;
    }
    selected = custom.length;
    custom.push(...additions);
    el("trace").checked = false;
    rebuild();
    save();
  };
  settings.onsubmit = (e) => e.preventDefault();
  settings.oninput = (e) => {
    const id = e.target.id;
    if (id === "lat" || id === "lon")
      return selectPoint([val("lat"), val("lon")]);
    if (
      id === "family" ||
      id === "angle" ||
      id === "layers" ||
      (id === "count" && !custom)
    ) {
      custom = null;
      selected = 0;
    }
    if (id === "turn") {
      spin = val("turn") * rad;
      play(false);
    }
    if (id === "nested") {
      custom = null;
      selected = 0;
      el("layers").max = 5;
      el("layers").value = el("nested").checked ? 3 : 1;
      if (val("count") < 6) el("count").value = 36;
    }
    if (id === "lock" && mode === "explore") play(!el("lock").checked);
    if (id === "lock" && mode === "quad" && el("lock").checked) play(false);
    rebuild();
  };
  settings.onchange = save;
  for (const btn of document.querySelectorAll("[data-example]"))
    btn.onclick = () => {
      preset(btn.dataset.example);
      save();
    };
  for (const btn of document.querySelectorAll("[data-mode]"))
    btn.onclick = () => {
      choose(btn.dataset.mode);
      save();
    };
  el("defaults").onclick = () => {
    settings.reset();
    mode = "explore";
    preset("classic");
    choose(mode);
    save();
  };
  el("motion").onclick = () => {
    if (!playing && (mode === "explore" || mode === "quad"))
      el("lock").checked = false;
    play(!playing);
  };
  $("#smaller").onclick = () => magnify(zoom - 0.2);
  $("#larger").onclick = () => magnify(zoom + 0.2);
  $("#recenter").onclick = resetView;
  canvas.onpointerdown = (e) => {
    if (el("lock").checked) return;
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
    if (el("lock").checked && e.key.startsWith("Arrow")) return;
    switch (e.key) {
      case " ":
        el("motion").click();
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
    screen.width = canvas.width;
    screen.height = canvas.height;
    draw(true);
  }).observe(canvas);
  const query = new URLSearchParams(location.search),
    initial = query.get("example");
  preset(Object.hasOwn(examples, initial) ? initial : "classic");
  if (initial === "custom") {
    el("layers").max = 5;
    for (const field of settings.querySelectorAll("select,input")) {
      const v = query.get(field.id);
      if (v === null) continue;
      if (field.type === "checkbox") field.checked = v === "1";
      else if (
        field.type === "range" ||
        Array.from(field.options || []).some((o) => o.value === v)
      )
        field.value = v;
    }
    const points = query.get("points");
    if (points !== null && classic()) {
      custom = points
        .split("_")
        .slice(0, 288)
        .map((str) => str.split(",").map(Number))
        .filter(
          (p) =>
            p.length === 2 && Math.abs(p[0]) <= 90 && p[1] >= 0 && p[1] < 360,
        );
    }
    selected = Math.max(0, parseInt(query.get("selected"), 10) || 0);
    spin = val("turn") * rad;
    rebuild();
  }
  choose(
    ["spin", "quad", "flow"].includes(query.get("mode"))
      ? query.get("mode")
      : "explore",
  );
})();
