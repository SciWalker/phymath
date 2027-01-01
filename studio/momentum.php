<?php
if (!defined('PHYMATH_ASSETS')) exit;
$modes = [
    'collision' => ['Linear collision', 'Can two objects stick together and still conserve momentum?', [
        ['Blue mass','kg',.01,100000,2,.01],['Orange mass','kg',.01,100000,3,.01],
        ['Blue velocity','m/s',-200,200,3,.1],['Orange velocity','m/s',-200,200,-1,.1],
        ['Restitution (e)','',0,1,1,.01],['Starting gap','m',.1,100,4,.1]
    ], ['Elastic impact','Carts that couple','Equal masses','Railway coupling','Rear-end impact','Ball against a heavy cart','High-speed head-on']],
    'skater' => ['Ice skater', 'Why does a skater spin faster when they pull their arms in?', [
        ['Mass per hand','kg',.5,4,2,.25],['Body inertia','kg·m²',1,6,2,.25],
        ['Starting radius','m',.25,.8,.75,.05],['Final radius','m',.25,.8,.3,.05],
        ['Initial angular velocity','rad/s',-5,5,2,.25]
    ], ['Pull in','Extend arms','Reverse spin']],
    'satellite' => ['Reaction wheel', 'How can a satellite turn in space without firing a thruster?', [
        ['Body inertia','kg·m²',2,12,4,.5],['Wheel inertia','kg·m²',.2,1,.5,.1],
        ['Motor torque','N·m',-1.5,1.5,1,.05],['Pulse duration','s',1,3,2,.1]
    ], ['Turn clockwise','Turn back','Heavy satellite']]
];
$mode = $_GET['mode'] ?? 'collision';
if(!is_string($mode) || !isset($modes[$mode])) $mode='collision';
[$title,$question,$inputs,$presets]=$modes[$mode];
?>
<div class="mode-links" role="group" aria-label="Choose experiment">
<?php foreach ($modes as $key=>$info): ?>
<a href="<?=destination('momentum')?>?mode=<?=$key?>" <?=$key===$mode?'aria-current="page"':''?>><?=$info[0]?></a>
<?php endforeach;?>
</div>
<p class="lead"><?=$question?></p>
<div class="bench">
 <div class="instruments">
  <div class="stage">
   <div class="status"><span><?=$mode==='collision'?'Linear':'Angular'?> momentum</span><strong id="event"></strong></div>
   <canvas id="scene" width="1600" height="800" data-mode="<?=$mode?>" aria-label="<?=$title?> simulation. Current values are shown below."></canvas>
   <div class="transport">
    <input id="scrub" type="range" min="0" max="1" step="any" value="0" aria-label="Simulation time">
    <div class="playbar">
     <button class="btn" id="run">Start</button>
     <button id="rewind" title="Back to start" aria-label="Back to start">↺</button>
     <output id="clock" for="scrub"></output>
     <select id="rate" aria-label="Playback speed"><option value=".25">0.25×</option><option value=".5">0.5×</option><option selected value="1">1×</option><option value="2">2×</option></select>
    </div>
   </div>
  </div>
  <?php if ($mode==='satellite'): ?><div class="mission"><b>Pointing challenge</b> <span id="aim" role="status"></span></div><?php endif;?>
  <?php if($mode==='collision'): ?>
  <div class="mission"><button id="impact">Jump to impact</button><span id="time-scale"></span></div>
  <?php endif;?>
  <?php if($mode==='skater'): ?>
  <div class="pose-tools">
    <button id="pose-start">Start pose</button>
    <button id="pose-end">End pose</button>
    <label><input type="checkbox" id="follow"> Follow skater</label>
  </div>
  <?php endif;?>
  <dl id="metrics" aria-label="Live measurements" aria-live="off"></dl>
 </div>
 <div class="panel parameters">
  <div class="playbar"><h2>Parameters</h2><button id="restart">Reset</button></div>
  <label>Experiment
   <select id="preset"><?php foreach ($presets as $i=>$label): ?><option value="<?=$i?>"><?=$label?></option><?php endforeach;?><option disabled value="custom">Custom</option></select>
  </label>
  <?php foreach($inputs as $i=>[$label,$unit,$min,$max,$value,$step]): ?>
  <?php if($mode==='collision'): ?>
  <div class="exact">
   <label for="number<?=$i?>"><?=$label?> <?=$unit ? "($unit)" : ""?></label>
   <input type="number" id="number<?=$i?>" min="<?=$min?>" max="<?=$max?>" step="<?=$step?>" value="<?=$value?>">
   <input type="range" id="param<?=$i?>" aria-label="<?=$label?> slider" data-unit="<?=$unit?>" min="<?=$min?>" max="<?=$max?>" step="<?=$step?>" value="<?=$value?>">
  </div>
  <?php else: ?>
  <label><?=$label?> <output for="param<?=$i?>"></output>
    <input type="range" id="param<?=$i?>" min="<?=$min?>" max="<?=$max?>" value="<?=$value?>" step="<?=$step?>" data-unit="<?=$unit?>">
  </label>
  <?php endif; endforeach;?>
  <?php if($mode==='collision'): ?>
  <p>Type exact values or drag. Mass spans 0.01–100,000 kg on a logarithmic slider. Velocities run from −200 to +200 m/s, restitution from 0 to 1 and the gap from 0.1 to 100 m.</p>
  <?php elseif($mode==='skater'): ?>
  <p>Adjust either radius to preview that pose. Press Start or Replay to watch the whole spin. Select Follow skater to keep the shoulders level as the arms move.</p>
  <?php else: ?>
  <p>Drag the timeline to inspect any instant. Changing a parameter restarts the experiment.</p>
  <?php endif;?>
 </div>
</div>
<div class="reading-grid analysis">
<article>
<small>From model to real life</small>
<?php if($mode==='collision'): ?>
<h2>Why railway wagons couple</h2>
<p>A wagon can roll into another and latch onto it. The pair shares a velocity after impact. Momentum is conserved during the short collision if the external impulse is negligible. Some kinetic energy goes into deformation, heat and sound.</p>
<p>Choose <strong>Carts that couple</strong> to model this with two small lab carts. Raise the coefficient of restitution from 0 to 1 to change a sticking collision into an elastic bounce. Right is positive. Blue starts on the left. A collision requires blue’s signed velocity to exceed orange’s. Try <strong>Rear-end impact</strong> to see two objects moving in the same direction.</p>
<div class="panel formula">p = m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂<br>v₂ − v₁ = e(u₁ − u₂)</div>
<p>Here u and v are velocities before and after impact. The model treats the objects as non-rotating masses on a frictionless track. The gap is measured between their facing surfaces. The camera follows the pair when needed, while the arrows and velocity readings stay in the ground frame. The timeline shows simulated seconds. Playback adapts to make very short and very long events visible.</p>
<?php elseif($mode==='skater'): ?>
<h2>Where the extra spin comes from</h2>
<p>Watch the skater from above. The gold markers represent the same two masses throughout the spin. Pulling them closer to the axis reduces the moment of inertia I. With negligible external torque, angular momentum L stays constant, so angular velocity ω rises in magnitude.</p>
<div class="panel formula">I = I<sub>body</sub> + 2mr²<br>L = Iω &nbsp; · &nbsp; K<sub>rotation</sub> = L²/(2I)</div>
<p>The extra rotational energy comes from the work of pulling inward. A diver uses the same principle when tucking into a somersault and extending before entering the water.</p>
<p>The dashed ring marks the distance from the spin axis to each hand. The skater’s silhouette narrows to illustrate the tuck. In the calculation, body inertia stays fixed and only the two equal hand masses change radius. Their radius changes steadily from 1 to 3 seconds. Radial kinetic energy is excluded. Positive spin is anticlockwise.</p>
<?php else: ?>
<h2>Point a telescope at a star</h2>
<p>NASA’s <a href="https://science.nasa.gov/mission/hubble/overview/faqs/">Hubble Space Telescope</a> uses four reaction wheels to turn about three axes. Here you control one axis of a simplified spacecraft. Watch the mint pointer relative to the stars and the gold wheel relative to the spacecraft.</p>
<p>The motor spins the wheel one way and exerts an equal, opposite torque on the body. Reversing the torque for the same time stops both at a new orientation. No external torque is needed.</p>
<div class="panel formula">L<sub>body</sub> + L<sub>wheel</sub> = 0<br>ΔL<sub>wheel</sub> = τ Δt &nbsp; · &nbsp; Δθ<sub>body</sub> = −τT² / I<sub>body</sub></div>
<p><strong>Try to point at the star.</strong> Start with the clockwise preset and aim for −45° at rest. Adjust the pulse duration or torque, then drag the timeline to the end to check the error. If you overshoot, shorten both pulses.</p>
<p>Each pulse lasts T seconds. Both angular velocities are measured relative to the stars, with anticlockwise positive. The inertias and torque are illustrative. Real wheels have speed limits, and external torques can build up momentum over time.</p>
<?php endif;?>
<details class="connection">
<summary>How does linear momentum become angular momentum?</summary>
<p>Choose an origin. For a particle with linear momentum <b>p</b> at position <b>r</b> relative to that origin, angular momentum is <b>L = r × p</b>. Its magnitude is the momentum multiplied by the perpendicular distance from the origin to the line of motion.</p>
<p>Picture a 2 kg mass moving at 3 m/s. Its linear momentum is 6 kg·m/s. If its path passes 0.5 m from the origin, its angular momentum has magnitude 3 kg·m²/s. If it heads straight through the origin, that value is zero even though the mass is moving.</p>
<p>For a mass rotating about a fixed axis, the tangential speed is rω, giving L = mr²ω about that axis. Adding contributions gives L = Iω. A net external force changes total linear momentum. A net external torque changes total angular momentum.</p>
</details>
</article>
<aside class="panel"><small>Your settings</small><h2>Predict the result</h2>
<p id="challenge"></p><details id="solution"><summary>Show the calculation</summary><p id="answer"></p></details>
<a class="row" href="<?=destination('lesson')?>">Linear momentum lesson →</a>
<a class="row" href="/Quiz.php?start=skater">Try the spinning skater quiz →</a></aside>
</div>
<script defer src="<?=PHYMATH_ASSETS?>mechanics.js?v=2"></script>
<script defer src="<?=PHYMATH_ASSETS?>momentum.js?v=3"></script>
