<?php if (!defined('PHYMATH_ASSETS')) exit; ?>
<div class="experiments" aria-label="Starting configurations" role="group">
  <button data-example="pair">Linked pair</button>
  <button data-example="classic">Hopf torus</button>
  <button data-example="shells">Nested tori</button>
  <button data-example="knot">Trefoil knot</button>
  <button data-example="weave">Fivefold weave</button>
</div>
<div class="hopf-layout">
  <section class="space" aria-label="3D view">
    <div class="view-info"><span id="summary"></span><span id="winding"></span></div>
    <canvas id="orbit" tabindex="0" aria-label="Drag or use arrow keys to rotate. Space toggles animation. Use plus or minus to zoom."></canvas>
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
    <label>Fibration type
      <select id="family">
        <option value="1,1">Classic Hopf (1, 1)</option>
        <option value="1,-1">Mirror Hopf (1, −1)</option>
        <option value="1,2">Weighted (1, 2)</option>
        <option value="2,3">Weighted (2, 3) · Trefoil</option>
        <option value="3,5">Weighted (3, 5)</option>
      </select>
    </label>
    <?php foreach ([
      ['count','Fibres',1,144,1,48],
      ['angle','Torus angle',8,68,1,32],
      ['layers','Layers',1,5,1,1],
      ['width','Line thickness',0.5,5,0.5,2.5],
      ['speed','Rotation speed',0.25,3,0.25,1]
    ] as [$id,$text,$min,$max,$step,$value]): ?>
      <label><?=$text?><output for="<?=$id?>" id="<?=$id?>-out"></output>
       <input type="range" id="<?=$id?>" min="<?=$min?>" max="<?=$max?>" step="<?=$step?>" value="<?=$value?>">
      </label>
    <?php endforeach; ?>
    <label>Colour palette
      <select id="palette">
        <option value="lagoon">Lagoon · cyan to violet</option>
        <option value="fire">Sunset · gold to pink</option>
        <option value="spectrum">Spectrum</option>
        <option value="ice">Ice · monochrome</option>
      </select>
    </label>
    <label class="highlight"><input type="checkbox" id="trace"> Highlight one fibre</label>
  </form>
</div>
<p class="hint">Drag to rotate or use the arrow keys. Press space on the model to pause or resume. Copy the page URL to share your settings.</p>
<div class="reading-grid explanation">
  <article><small>Geometry · S³ → S²</small>
    <h2 id="concept"></h2><p id="description" aria-live="polite"></p>
    <p>In the Hopf fibration, every point on a sphere corresponds to a circle in the three-dimensional sphere S³. The viewer projects a selection of these circles into ordinary three-dimensional space. Each layer samples one torus.</p>
    <details><summary>How the curves are drawn</summary>
      <p>In two complex coordinates, a curve on S³ is given by</p>
      <div class="panel">z₁ = cos(α) e<sup>ipt</sup><br>z₂ = sin(α) e<sup>i(qt + φ/p)</sup></div>
      <p>The two winding numbers are p and q. Each curve uses a different phase φ or torus angle α. As t runs from 0 to 2π, the curve closes. Stereographic projection divides the first three real coordinates by 1 minus the fourth. The weighted examples are Seifert fibrations with exceptional orbits outside the displayed tori.</p>
    </details>
  </article>
  <aside class="panel"><small>Try this</small><h2>Follow a single loop</h2><p>Choose Linked pair and rotate the model until you see where one circle passes through the other. Then choose Trefoil knot and trace the entire curve back to its starting point.</p>
  <a class="row" href="/?page=labs">All simulations <span>→</span></a></aside>
</div>
<script defer src="<?=PHYMATH_ASSETS?>hopf.js"></script>
