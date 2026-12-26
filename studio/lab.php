<?php
if (!isset($labs[$page])) exit;
$settings=[
 'gravity'=>[['Launch speed','km/s',4,12,7.5,.1]],
 'gas'=>[['Temperature','K',100,900,300,10]]
];
$notes=[
 'gravity'=>'Launch from 7,000 km from Earth’s centre. This model ignores air resistance and uses accelerated time.',
 'gas'=>'An ideal gas of neon atoms in a fixed volume. The dots illustrate motion at a representative speed. Wall collisions are elastic.'
];
?>
<p><?=$labs[$page][2]?></p>
<div class="lab">
<div><canvas id="scene" width="1440" height="760" data-lab="<?=$page?>" aria-label="<?=$pages[$page]?> simulation"></canvas>
<div class="panel" id="reading"></div></div>
<div class="panel">
<?php foreach($settings[$page] as [$name,$unit,$min,$max,$value,$step]): ?>
<label><?=$name?> <output></output>
<input type="range" min="<?=$min?>" max="<?=$max?>" step="<?=$step?>" value="<?=$value?>" data-unit="<?=$unit?>"></label>
<?php endforeach;?>
<div class="buttons"><button class="btn" id="run">Start</button><button class="btn" id="restart">Reset</button></div>
<p><?=$notes[$page]?></p></div>
</div>
<?php links(['More simulations'=>'?page=labs']);?>
<script defer src="<?=PHYMATH_ASSETS?>lab.js"></script>
