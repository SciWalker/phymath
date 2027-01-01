(() => {
  // The first answer in each record is correct. Shuffle the display independently.
  const bank = [
    {
      id: "tunnel",
      topic: "Gravity",
      title: "Can you beat a satellite by falling?",
      setup:
        "A tunnel runs straight through a non-rotating planet of uniform density. You drop in as a satellite passes overhead in a circular orbit skimming the surface. No air, no friction. Who reaches the opposite side first?",
      options: [
        "You arrive together",
        "You take the shortcut and win",
        "The satellite wins at orbital speed",
      ],
      hint: "Watch the satellite’s shadow projected perpendicularly onto the tunnel. How does its acceleration depend on its position?",
      why: "Inside the planet, only the mass closer to the centre than you are contributes to the net pull. That mass scales as r³, so the acceleration scales as r. Along the tunnel, your acceleration is −GMx/R³. The satellite’s projected motion obeys the same equation and starts at the same position with zero speed along that axis. You follow its shadow all the way across.",
      caption: "One planet, two routes",
      lab: ["/orbital-gravity", "Explore orbital gravity"],
    },
    {
      id: "sail",
      topic: "Light & momentum",
      title: "Which sail gets the bigger shove?",
      setup:
        "Two spacecraft of equal starting mass each catch a laser pulse of energy E head-on. One sail absorbs every photon. The other reflects every photon straight back. Ignore recoil effects on the light and any later heat radiation. Which gets more momentum?",
      options: [
        "The mirror gets twice as much",
        "The absorber gets twice as much",
        "Both get the same impulse",
      ],
      hint: "Draw the momentum of the light before and after it hits each sail.",
      why: "The incoming pulse carries momentum E/c. Absorption takes that to zero. Reflection takes it to −E/c, a change twice as large. The sail receives the opposite change. The absorber keeps more energy, yet the mirror gets the bigger push.",
      caption: "Equal pulses · different surfaces",
      lab: ["/conservation-of-momentum", "Try collisions and rebounds"],
    },
    {
      id: "coin",
      topic: "Probability",
      title: "Can you rig a fair coin game?",
      setup:
        "A friend wins when three heads in a row (HHH) first appear. You win when tails, heads, heads (THH) first appear. You both watch the same fair, independent tosses. How often do you win?",
      options: [
        "7 games out of 8 on average",
        "Half the games",
        "3 games out of 4 on average",
      ],
      hint: "Once a tail has appeared, what must immediately precede the next run of three or more heads?",
      why: "Your friend must win on the first three flips. After any tail, the next run of at least three heads begins with THH before HHH can finish. A long enough run eventually occurs with probability one. The opening HHH has probability ½ × ½ × ½ = ⅛, leaving ⅞ for you. Equal odds in a single window hide a very uneven race.",
      caption: "First completed pattern wins",
    },
    {
      id: "lake",
      topic: "Buoyancy",
      title: "Can throwing a rock into a lake lower the water?",
      setup:
        "A heavy rock sits in your floating boat on a small lake. You drop it overboard and it sinks. Once the ripples settle, what happens to the waterline on the pier?",
      options: ["It falls", "It rises", "It stays exactly where it was"],
      hint: "In the boat, the rock makes the hull displace its weight in water. What does it displace on the bottom?",
      why: "A 3 kg rock in the boat accounts for about 3 litres of displaced fresh water. If that rock has a volume of 1 litre, it displaces just 1 litre when submerged. Two litres of space are freed up, so the lake level falls slightly.",
      caption: "Before the splash",
    },
    {
      id: "light",
      topic: "Optics",
      title: "Can another dark filter let more light through?",
      setup:
        "Two ideal polarising filters at 0° and 90° block an unpolarised beam completely. Slide a third ideal polariser between them at 45°. What fraction of the original intensity gets through all three?",
      options: ["One eighth", "None", "One quarter"],
      hint: "The first filter transmits half the intensity. Each later filter transmits cos² θ of what reaches it, where θ is measured from the previous filter.",
      why: "Each polariser sets the direction of the light it transmits. The middle sheet gives the last sheet a beam angled 45° from its axis. Each 45° step halves the intensity, so ½ × ½ × ½ = ⅛. Put that extra sheet after the crossed pair instead and you still get darkness.",
      caption: "Transmission axes · 0° / 45° / 90°",
    },
    {
      id: "skater",
      topic: "Angular momentum",
      title: "Who pays for the faster spin?",
      setup:
        "A skater on frictionless ice pulls her arms in, halving her total moment of inertia. There is no external torque. What happens to her rotational kinetic energy?",
      options: ["It doubles", "It stays constant", "It quadruples"],
      hint: "Try writing kinetic energy using angular momentum L and moment of inertia I instead of angular speed.",
      why: "Angular momentum L = Iω stays fixed, so she spins twice as fast. Her rotational energy is ½Iω² = L²/(2I). Halving I doubles that energy. Her muscles do work pulling her arms inward, converting chemical energy into motion.",
      caption: "Arms out → arms in",
      lab: ["/conservation-of-momentum?mode=skater", "Try the ice skater"],
    },
    {
      id: "orbit",
      topic: "Orbital mechanics",
      title: "Should you brake to catch a spacecraft?",
      setup:
        "A friend is just ahead in your circular orbit. You want a slightly shorter orbital period so you gain ground over several laps. Which small, brief burn gives you that shorter period? Assume plenty of clearance below.",
      options: [
        "Fire to slow down",
        "Fire to speed up",
        "Push directly away from the planet",
      ],
      hint: "The period depends on the semi-major axis of the new orbit. Which burn lowers your orbital energy?",
      why: "Braking drops the far side of your orbit and reduces its semi-major axis a. By Kepler’s law, T² is proportional to a³. You initially slow down but complete each lap sooner. A later burn is needed to match your friend’s orbit and speed.",
      caption: "Same orbit · a small gap",
      lab: ["/orbital-gravity", "Experiment with launch speed"],
    },
    {
      id: "gas",
      topic: "Thermodynamics",
      title: "Can a gas expand without cooling?",
      setup:
        "An ideal gas fills half an insulated, rigid tank. The other half is a vacuum. A divider vanishes without transferring energy. After the gas settles, what happens to its temperature?",
      options: [
        "It returns to the original temperature",
        "It falls to half",
        "It rises as the gas rushes across",
      ],
      hint: "What is the external pressure the gas has to push against? Can heat cross the walls?",
      why: "Expansion into a vacuum does no work on the surroundings. The insulation keeps heat transfer at zero. The internal energy therefore stays fixed, and for an ideal gas it depends only on temperature at fixed particle number. The volume doubles and pressure halves. A moving piston pushing against a load would change the energy balance.",
      caption: "Insulated tank · gas beside vacuum",
      lab: ["/gas-molecules", "Explore gas motion"],
    },
    {
      id: "roll",
      topic: "Geometry",
      title: "How many turns does the wandering coin make?",
      setup:
        "Glue one coin to a table. Roll an identical coin around its outside edge without slipping until it returns to the start. Viewed from a fixed camera above, how many full turns does the moving coin make about its own centre?",
      options: ["Two", "One", "Half a turn"],
      hint: "Trace the path of the moving centre. What is the radius of that path?",
      why: "The moving centre travels on a circle of radius 2R, covering 4πR. The contact point is instantaneously at rest, so the centre speed is R times the spin rate. Divide 4πR by the rolling circumference 2πR to get two rotations. Watching from the rotating line between the centres hides one turn.",
      caption: "Fixed camera · equal radii",
    },
    {
      id: "ant",
      topic: "Infinite series",
      title: "Can an ant outrun a stretching universe?",
      setup:
        "An ant walks at 1 cm/s along a 1 m elastic ribbon. Every second, after it walks, the ribbon instantly stretches uniformly by another metre, carrying the ant with it. The ant lives forever. Does it reach the end?",
      options: [
        "Yes, after a finite time",
        "No, it approaches the end forever",
        "No, it never even gets halfway",
      ],
      hint: "Track the fraction of the ribbon already crossed. Stretching preserves that fraction. How much does the next step add?",
      why: "In second n the ribbon is n metres long, so the ant adds 1/(100n) to its fraction. The sum 1 + ½ + ⅓ + … grows without bound. Group terms 2–3, 4–7, 8–15 and so on. Each group adds at least ½. Eventually the sum passes 100, enough to finish. The wait is roughly 10⁴³ seconds.",
      caption: "One centimetre per second · uniform stretch",
    },
  ];
  const mint = "#7cf3de",
    gold = "#ffce74",
    blue = "#89b9ff",
    white = "#f4f8ff";
  const dot = (x, y, r, c, edge = "none") =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${edge}" stroke-width="2"/>`;
  const line = (d, c = white, w = 2, attr = "") =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" ${attr}/>`;
  const label = (x, y, s, c = white) =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-size="16" font-weight="600" fill="${c}">${s}</text>`;
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const dash = 'stroke-dasharray="5 7"';
  const planet = (r) =>
    dot(210, 150, r, "url(#ocean)", blue) +
    dot(210, 150, r * 0.7, "none", "#86dcff40") +
    dot(210, 150, r * 0.38, "#80edff24");
  const satellite = (x, y) =>
    `<g transform="translate(${x} ${y}) rotate(-25)"><path d="M-28 -6h56v12h-56z" fill="#3789ec" stroke="#bfedff"/><path d="M-8 -10h16v20h-16z" fill="${gold}"/></g>`;
  const coin = (x, y, t) =>
    dot(x, y, 48, "url(#brass)", gold) +
    dot(x, y, 39, "none", "#b67327") +
    label(x, y + 6, t, "#472704");
  const art = {
    tunnel: () =>
      planet(98) +
      line("M210 51V249", "#071227", 13) +
      line("M210 54V244", mint, 2, dash) +
      line("M210 42a108 108 0 0 1 0 216", gold, 3, dash) +
      satellite(210, 36) +
      dot(210, 56, 6, mint) +
      label(147, 52, "Drop", mint) +
      label(313, 42, "Orbit", gold) +
      dot(210, 248, 6, white) +
      label(210, 282, "Finish"),
    sail: () =>
      [88, 214]
        .map(
          (y, i) =>
            line(`M65 ${y}h175m-10 -9l10 9 -10 9`, gold, 4) +
            line(`M270 ${y - 43}v86`, i ? mint : "#4a6591", 16) +
            label(336, y + 5, i ? "Mirror" : "Black") +
            repeat(5, (j) => dot(70 + j * 29, y, 6, gold)),
        )
        .join(""),
    coin: () =>
      [82, 218]
        .map(
          (y, i) =>
            label(54, y + 6, i ? "You" : "Friend") +
            repeat(3, (j) => coin(142 + 108 * j, y, i && j === 0 ? "T" : "H")),
        )
        .join(""),
    lake: () =>
      '<path d="M0 162H420V300H0Z" fill="#2277c366"/><path d="M52 136H265L228 189H91Z" fill="#e39448" stroke="#ffdc99" stroke-width="3"/><path d="M113 134L101 102L148 67L198 91L211 134Z" fill="#7587ac" stroke="#c7dcff" stroke-width="3"/>' +
      label(154, 114, "3 kg") +
      line("M345 66V260", "#bd935f", 24) +
      repeat(9, (i) => line("M335 " + (82 + i * 20) + "h13")) +
      line("M0 162H420", mint, 3),
    light: () =>
      line("M12 150H76", gold, 9) +
      [0, 45, 90]
        .map(
          (a, i) =>
            `<g transform="translate(${93 + i * 118} 150) scale(.54 1)"><circle r="83" fill="#245393" stroke="${mint}" stroke-width="4"/><g transform="rotate(${a})">${repeat(
              9,
              (j) => {
                const x = (j - 4) * 17,
                  y = Math.sqrt(80 ** 2 - x * x);
                return line("M" + x + " " + -y + "V" + y, blue, 4);
              },
            )}</g></g>` + label(93 + i * 118, 265, a + "°"),
        )
        .join(""),
    skater: () =>
      [100, 320]
        .map(
          (x, i) =>
            dot(x, 150, i ? 51 : 87, "none", "#6497ca") +
            line(
              `M${x - 24} 150l${i ? 0 : -56} ${i ? 36 : 0}M${x + 24} 150l${i ? 0 : 56} ${i ? 36 : 0}`,
              mint,
              14,
            ) +
            dot(x, 150, 31, "#3581d8") +
            dot(x, 150, 19, gold) +
            label(x, 267, i ? "I / 2" : "I"),
        )
        .join("") + line("M192 150H237l-9 -9m9 9 -9 9"),
    orbit: () =>
      planet(64) +
      dot(210, 150, 112, "none", blue) +
      satellite(210, 38) +
      satellite(307, 94) +
      line("M251 46L274 56l-5 -10m5 10 -11 3", mint, 3) +
      label(144, 43, "You") +
      label(356, 69, "Friend"),
    gas: () =>
      '<rect x="35" y="65" width="350" height="170" rx="8" fill="#102950" stroke="#a7cfff" stroke-width="4"/>' +
      line("M210 65V235", gold, 5) +
      repeat(30, (i) =>
        dot(
          55 + (i % 6) * 25 + 6 * Math.sin(i),
          85 + Math.floor(i / 6) * 32 + 6 * Math.cos(i),
          5,
          mint,
        ),
      ) +
      label(123, 268, "Gas") +
      label(296, 268, "Vacuum"),
    roll: () =>
      dot(210, 150, 96, "none", blue) +
      coin(210, 150, "Fixed") +
      coin(210, 54, "↑") +
      line("M292 92l13 23 -17 -6m17 6 5 -17", mint, 3) +
      dot(210, 54, 3, "#352101"),
    ant: () =>
      [1, 2, 3]
        .map((n) => {
          const y = 83 * n,
            x = 46 + n * 18;
          return (
            line("M44 " + y + "h" + 100 * n, mint, 9) +
            label(44 + 100 * n + 28, y + 5, n + " m") +
            repeat(3, (j) => dot(x + j * 10, y - 15, j === 0 ? 8 : 6, gold)) +
            line(
              `M${x + 20} ${y - 19}l8 -10M${x + 10} ${y - 13}l-6 9m6 -9 6 9`,
              gold,
            )
          );
        })
        .join(""),
  };
  const by = (id) => document.getElementById(id);
  const shuffle = (list) => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  let questions, results;
  function start(list, first = false) {
    questions = list;
    results = [];
    by("round").hidden = false;
    by("finish").hidden = true;
    by("track").replaceChildren(
      ...list.map(() => document.createElement("span")),
    );
    show(first);
  }
  function focusAt(node, anchor) {
    node.focus({ preventScroll: true });
    anchor.scrollIntoView({ block: "start" });
  }
  function show(first) {
    const i = results.length,
      q = questions[i];
    by("position").textContent =
      "Question " + (i + 1) + " of " + questions.length;
    by("track").children[i].className = "current";
    by("score").textContent = results.filter(Boolean).length + " correct";
    by("topic").textContent = q.topic;
    by("prompt").textContent = q.title;
    by("setup").textContent = q.setup;
    by("caption").textContent = q.caption;
    by("quiz-scene").innerHTML =
      `<defs><radialGradient id="ocean" cx=".28" cy=".24" r=".83"><stop stop-color="#92eeff"/><stop offset=".55" stop-color="#3266cc"/><stop offset="1" stop-color="#10294d"/></radialGradient><linearGradient id="brass" x2=".7" y2="1"><stop stop-color="#fff3ad"/><stop offset="1" stop-color="#e89a39"/></linearGradient></defs>` +
      art[q.id]();
    by("clue").open = false;
    by("clue").hidden = false;
    by("clue").querySelector("p").textContent = q.hint;
    by("reveal").hidden = true;
    const options = shuffle(q.options);
    const buttons = options.map((option, index) => {
      const button = document.createElement("button");
      const key = document.createElement("span");
      key.textContent = "ABC"[index];
      button.append(key, option);
      button.onclick = () => {
        if (results.length !== i) return;
        const right = option === q.options[0];
        results.push(right);
        for (const b of buttons) b.disabled = true;
        const answer = buttons[options.indexOf(q.options[0])];
        answer.className = "correct";
        answer.firstChild.textContent = "✓";
        if (!right) {
          button.className = "miss";
          key.textContent = "×";
        }
        by("track").children[i].className = right ? "correct" : "miss";
        by("score").textContent = results.filter(Boolean).length + " correct";
        by("clue").hidden = true;
        by("verdict").textContent =
          (right ? "Correct! " : "Answer · ") + q.options[0];
        by("reason").textContent = q.why;
        by("experiment").hidden = !q.lab;
        if (q.lab) {
          by("experiment").href = q.lab[0];
          by("experiment").textContent = q.lab[1] + " ↗";
        }
        by("next").textContent =
          results.length === questions.length
            ? "See results →"
            : "Next question →";
        by("reveal").hidden = false;
        focusAt(by("verdict"), by("choices"));
      };
      return button;
    });
    by("choices").replaceChildren(...buttons);
    if (!first) focusAt(by("prompt"), by("round"));
  }
  by("next").onclick = () => {
    if (results.length < questions.length) return show(false);
    const missed = questions.filter((q, i) => !results[i]);
    by("round").hidden = true;
    by("finish").hidden = false;
    const heading = by("finish").querySelector("h2");
    heading.textContent =
      results.filter(Boolean).length + " / " + questions.length + " correct";
    by("finish").querySelector("p").textContent = missed.length
      ? "Revisit the surprises below, or try the ones you missed again."
      : "Every prediction landed. Open any question to revisit the reasoning.";
    by("retry").hidden = !missed.length;
    by("retry").onclick = () => start(shuffle(missed));
    by("review").replaceChildren(
      ...questions.map((q, i) => {
        const item = document.createElement("details"),
          title = document.createElement("summary"),
          p = document.createElement("p");
        title.textContent = (results[i] ? "✓ " : "× ") + q.title;
        p.textContent = q.options[0] + ". " + q.why;
        item.append(title, p);
        return item;
      }),
    );
    focusAt(heading, by("finish"));
  };
  by("again").onclick = () => start(shuffle(bank));
  const wanted = new URLSearchParams(location.search).get("start");
  const initial = bank.find((q) => q.id === wanted) || bank[0];
  start([initial, ...shuffle(bank.filter((q) => q !== initial))], true);
})();
