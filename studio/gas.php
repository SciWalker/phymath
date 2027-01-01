<?php
if (!defined('PHYMATH_ASSETS')) exit;
$controls=[
 ['temperature','Temperature','K',100,10000,300,1],
 ['amount','Particles','',1,200,50,1],
 ['volume','Volume','%',50,100,100,1],
 ['gravity','Gravity strength','',0,1,0,.1]
];
?>
<p class="lead">How do heat, space and collisions change the motion of a gas?</p>
<div class="bench gas">
  <div class="instruments">
    <div class="stage">
      <div class="status"><span>Neon · 2D model</span><strong id="event"></strong></div>
      <canvas id="scene" width="1600" height="800" aria-label="Gas chamber. Gold marks one tracked particle. A white flash indicates an elastic particle collision."></canvas>
      <div class="transport playbar">
        <button id="run" class="btn">Start</button>
        <button id="wind" title="Give all particles a push to the left">← Wind blow</button>
        <select id="rate" aria-label="Playback speed"><option value=".1">0.1×</option><option value=".25">0.25×</option><option value=".5">0.5×</option><option value="1" selected>1×</option></select>
      </div>
    </div>
    <dl id="metrics" aria-label="Simulation readings">
      <div><dt>Particle collisions</dt><dd id="pairs">0</dd></div>
      <div><dt>Wall hits</dt><dd id="walls">0</dd></div>
      <div><dt>Model time</dt><dd><b id="time">0</b> <span>s</span></dd></div>
      <div><dt>Neon RMS speed</dt><dd><b id="rms"></b> <span>m/s</span></dd></div>
      <div><dt>Ideal pressure</dt><dd><b id="pressure"></b> <span>× reference</span></dd></div>
      <div><dt>Volume</dt><dd id="capacity"></dd></div>
    </dl>
    <p class="gas-key">Follow the gold particle. White flashes mark particle collisions. Wind blow gives every particle a push to the left.</p>
  </div>
  <div class="panel parameters">
    <div class="playbar"><h2>Parameters</h2><button id="restart">Reset</button></div>
    <label for="preset">Experiment
      <select id="preset">
        <option value="room">Room temperature</option>
        <option value="pair">Two particles head-on</option>
        <option value="dense">Crowded chamber</option>
        <option value="hot">Hot gas</option>
        <option value="fall">Gas under gravity</option>
        <option disabled value="custom">Custom</option>
      </select>
    </label>
    <?php foreach ($controls as [$id,$name,$unit,$min,$max,$value,$step]): ?>
      <div class="exact">
        <label for="<?=$id?>"><?=$name?><?=$unit?" ($unit)":""?></label>
        <input id="<?=$id?>" type="number" min="<?=$min?>" max="<?=$max?>" value="<?=$value?>" step="<?=$step?>">
        <input type="range" id="<?=$id?>-slider" aria-label="<?=$name?> slider" min="<?=$min?>" max="<?=$max?>" value="<?=$value?>" step="<?=$step?>">
      </div>
    <?php endforeach; ?>
    <label class="collision-switch"><input id="collide" type="checkbox" checked> Particle-to-particle collisions</label>
    <button id="repeat">Restart with these settings</button>
    <p>Change temperature, gravity or collisions during a run. Changing volume or particle count creates a fresh chamber.</p>
  </div>
</div>
<div class="reading-grid analysis">
  <article>
    <small>Kinetic theory</small>
    <h2>What happens when two atoms meet?</h2>
    <p>Choose <strong>Two particles head-on</strong> and press Start. The gold particle reverses direction when it hits the blue one. Switch off particle collisions, restart with the same settings and watch the gold particle pass through. In both runs, the walls reflect the atoms.</p>
    <p>In this model the atoms are equal-mass discs. An elastic impact exchanges their velocity components along the line joining their centres. The sideways components stay unchanged. The pair conserves both momentum and kinetic energy.</p>
    <h2>Why does a tyre’s pressure rise as it warms?</h2>
    <p>Faster particles hit the walls more often and transfer more momentum at each impact. At fixed volume and particle count, doubling the absolute temperature doubles the ideal pressure. The root-mean-square speed increases by a factor of √2.</p>
    <div class="panel formula">v<sub>rms</sub> = √(3RT/M)<br>P / P<sub>ref</sub> = (N / 50) × (T / 300 K) × (100% / V)</div>
    <p>The reference is 50 particles at 300 K and full volume. The speed and pressure readings are ideal-gas predictions for neon at the selected settings. They exclude the effects of wind and gravity. The animation uses scaled speeds, an exaggerated gravity setting and a fixed chamber depth. It does not model chemical changes at high temperatures.</p>
  </article>
  <aside class="panel">
    <small>Try this</small><h2>Double the pressure</h2>
    <p>Start at 300 K with 50 particles and full volume. Find three different ways to double the pressure, changing just one setting each time.</p>
    <details><summary>Check your answer</summary><p>Try 600 K, 100 particles or 50% volume. Only the temperature change increases the predicted RMS speed.</p></details>
    <a class="row" href="<?=destination('momentum')?>">Explore one collision →</a>
    <a class="row" href="<?=destination('labs')?>">All simulations →</a>
  </aside>
</div>
<script defer src="<?=PHYMATH_ASSETS?>gas-model.js"></script>
<script defer src="<?=PHYMATH_ASSETS?>gas.js"></script>
