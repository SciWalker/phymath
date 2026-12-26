<?php if (!defined('PHYMATH_ASSETS')) exit; ?>
<p class="hopf-intro">How can circles fill a space without touching? Rotate a linked pair, then <a href="#guide">explore the mathematics ↓</a></p>
<div id="viewer" class="experiments modes" role="group" aria-label="Lab mode">
  <button data-mode="explore">01 · Explore</button>
  <button data-mode="spin">02 · Attitude</button>
  <button data-mode="quad">03 · Quadrotor</button>
  <button data-mode="flow">04 · Fluid flow</button>
</div>
<div id="presets" class="experiments" aria-label="Starting configurations" role="group">
  <button data-example="pair">Linked pair</button>
  <button data-example="classic">Hopf torus</button>
  <button data-example="shells">Nested tori</button>
  <button data-example="poles">Circle + line</button>
  <button data-example="knot">Trefoil knot</button>
  <button data-example="weave">Fivefold weave</button>
</div>
<div class="hopf-layout">
  <section class="space" aria-label="3D view">
    <div class="view-info"><span id="summary"></span><span id="winding"></span></div>
    <canvas id="orbit" tabindex="0" aria-label="Drag or use arrow keys to rotate. Space toggles animation. Use plus or minus to zoom."></canvas>
    <canvas id="overlay" aria-hidden="true"></canvas>
    <div id="picker">
      <canvas width="300" height="300" id="baseSphere" aria-label="Select a direction on the base hemisphere. Use latitude and longitude controls for keyboard input."></canvas>
      <button id="flip" title="Switch hemisphere"></button>
    </div>
    <div class="view-tools">
      <button id="motion"></button>
      <button id="recenter" aria-label="Reset view" title="Reset view">↺</button>
      <div class="zoom">
        <button id="smaller" aria-label="Zoom out">−</button>
        <output id="magnification">100%</output>
        <button id="larger" aria-label="Zoom in">+</button>
      </div>
    </div>
  </section>
  <form class="panel settings" id="settings">
    <div class="settings-title"><h2>Parameters</h2><button type="button" id="defaults">Reset all</button></div>
    <p id="instruction"></p>
    <input type="hidden" id="mode" value="explore">
    <div class="hopf-actions" id="actions">
      <button type="button" id="ring">Add latitude ring</button>
      <button type="button" id="clearAll">Clear all</button>
    </div>
    <label id="typeLabel">Fibration type
      <select id="family">
        <option value="1,1">Classic Hopf (1, 1)</option>
        <option value="1,-1">Mirror Hopf (1, −1)</option>
        <option value="1,2">Weighted (1, 2)</option>
        <option value="2,3">Weighted (2, 3) · Trefoil</option>
        <option value="3,5">Weighted (3, 5)</option>
      </select>
    </label>
    <?php foreach ([
      ['lat','Latitude',-90,90,1,26],
      ['lon','Longitude',0,359,1,0],
      ['yaw','Yaw',0,360,1,0],
      ['turn','Fibre phase',0,360,1,0],
      ['density','Particles per fibre',1,12,1,4],
      ['count','Fibres',1,144,1,48],
      ['angle','Torus angle',8,68,1,32],
      ['layers','Layers',1,5,1,1],
      ['samples','Samples per fibre',80,800,40,240],
      ['width','Tube thickness',0.5,5,0.5,2.5],
      ['speed','Animation speed',0.25,3,0.25,1]
    ] as [$id,$text,$min,$max,$step,$value]): ?>
      <label><?=$text?><output for="<?=$id?>" id="<?=$id?>-out"></output>
       <input type="range" id="<?=$id?>" min="<?=$min?>" max="<?=$max?>" step="<?=$step?>" value="<?=$value?>">
      </label>
    <?php endforeach; ?>
    <label id="colours">Colour palette
      <select id="palette">
        <option value="base">Base sphere · longitude &amp; latitude</option>
        <option value="lagoon">Lagoon · cyan to violet</option>
        <option value="fire">Sunset · gold to pink</option>
        <option value="spectrum">Spectrum</option>
        <option value="ice">Ice · monochrome</option>
      </select>
    </label>
    <label class="highlight"><input type="checkbox" id="trace"> Highlight one fibre</label>
    <label class="highlight"><input type="checkbox" id="nested"> Nested tori</label>
    <label class="highlight"><input type="checkbox" id="lock"> Lock camera</label>
    <output id="telemetry"></output>
  </form>
</div>
<p class="hint">Drag to rotate or use the arrow keys. Press space on the model to pause or resume. Tap a point on S² or drag it to move the selected fibre. Switch hemispheres with the button below the sphere. Copy the URL to share settings.</p>
<div class="reading-grid explanation" id="guide">
  <article class="hopf-guide">
    <small>In your current view</small>
    <h2 id="concept"></h2>
    <p id="description" aria-live="polite"></p>
    <p id="geometry" class="panel"></p>
    <section id="applications">
      <h2>From a circle to a spacecraft attitude</h2>
      <p>Choose a direction <strong>n</strong> on the sphere. Every attitude on its fibre sends the satellite’s local up axis to n. Align the satellite first, then vary the phase. Its panels turn around the fixed arrow. In robotics and graphics, unit quaternions also let us interpolate smoothly between orientations.</p>
      <div class="equation"><span>Quaternion in (w, x, y, z) order</span>q = (Re z₁, −Im z₂, Re z₂, −Im z₁)<br>q k q⁻¹ = n</div>
      <p>Here k represents local up. Move fibre phase from 0° to 180°. All four signs reverse, yet the satellite returns to its original attitude. The full 360° fibre takes two physical turns. This is the double cover of SO(3).</p>
      <h2>Why yaw leaves thrust alone</h2>
      <p>Set latitude to 90° for hover. Tilt the thrust vector, then slide yaw. The red X and blue Y axes rotate together while the green body Z axis stays aligned with thrust. Yaw here is a twist in the tilted frame. We set t = −yaw/2 in the formula below for z₁ and z₂.</p>
      <p>A frame built by projecting a reference heading onto the plane perpendicular to thrust fails when the two directions line up. Our shortest tilt from up remains defined until thrust points straight down. At latitude −90° there are many possible half-turns. We use the longitude control to choose one. This demonstrates the attitude construction in <a href="https://doi.org/10.1007/978-3-030-28619-4_20">Watterson and Kumar’s Control of Quadrotors Using the Hopf Fibration on SO(3)</a>. The model omits motor forces and feedback.</p>
      <h2>Following a fluid particle</h2>
      <p>Switch on nested tori and follow one bright particle. Its trail stays tangent to a Villarceau circle. Equal speeds mean a longer lap on the larger circles. The exceptional straight streamline exits the view and receives fresh particles at the opposite end.</p>
      <p>These paths illustrate the streamline geometry of <a href="https://hopfion.com/hydrodynamics.html">Hopf flows in ideal fluids</a>. Exact compressible Euler solutions require a compatible velocity, density and pressure field. Here we prescribe constant speed along each path and do not solve the fluid equations. Related linked field lines occur in magnetic and optical hopfions.</p>
    </section>
    <?php require __DIR__.'/hopf-guide.php'; ?>
  </article>
  <aside class="panel contents">
    <small>Explore the mathematics</small>
    <a href="#applications">Engineering &amp; fluid flow</a>
    <a href="#circles">01 &nbsp; Circles in four dimensions</a>
    <a href="#map">02 &nbsp; The Hopf map</a>
    <a href="#projection">03 &nbsp; Seeing S³ in 3D</a>
    <a href="#tori">04 &nbsp; Nested tori</a>
    <a href="#qubit">05 &nbsp; A single qubit</a>
    <a href="#knots">06 &nbsp; Knots and windings</a>
    <a href="#challenge">07 &nbsp; Test your understanding</a>
    <a class="row" href="#viewer">Return to the model ↑</a>
  </aside>
</div>
<script defer src="<?=PHYMATH_ASSETS?>hopf.js?v=3"></script>
<script defer src="<?=PHYMATH_ASSETS?>bloch.js"></script>
