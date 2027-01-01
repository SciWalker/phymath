<?php if (!isset($page)) exit; ?>
<div class="reading-grid">
<article class="reading">
<?php if ($page==='moon'): ?>
<small>Mechanics · 20 July 2017</small>
<p class="lead">An astronaut leaps off the lunar surface and seems to hang in the air. How long would the same jump last on Earth?</p>
<p>Imagine two people taking off with the same upward speed. Ignore air resistance and assume each lands at the height they started from. Gravity slows both jumpers on the way up, then speeds them up on the way down.</p>
<details><summary>Watch an astronaut jump on the Moon</summary><figure><img loading="lazy" src="/assets/img/TopImage/astronautonmoon.gif" alt="An astronaut jumping on the Moon"></figure></details>
<h2>Compare the jumps</h2>
<p>Earth’s gravity reduces the upward speed by about 9.81 m/s each second. On the Moon the change is only 1.62 m/s each second. Try a different takeoff speed and watch the two flights side by side.</p>
<div class="panel demo">
<label>Takeoff speed <output id="speedValue"></output><input id="speed" type="range" min="1" max="9" step=".5" value="3"></label>
<div class="sky"><div>Earth<span id="earth"></span></div><div>Moon<span id="moon"></span></div></div>
<div class="times"><output id="earthTime"></output><output id="moonTime"></output></div>
<button id="jump" class="btn">Jump together</button>
</div>
<h2>Calculate the time in the air</h2>
<p>At the highest point the vertical velocity reaches zero. Starting at speed <i>u</i>, that takes <i>u/g</i> seconds. The descent takes just as long.</p>
<div class="panel">Flight time = 2u / g<br>Maximum height = u² / (2g)</div>
<p>For a hypothetical takeoff speed of 9 m/s, the flight lasts 1.83 seconds on Earth and 11.11 seconds on the Moon. The difference comes from gravity. The astronaut’s movements don’t all slow down by the same factor.</p>
<h2>Try a pendulum</h2>
<p>For a small swing, the period is approximately 2π√(L/g). A longer string increases the period. Lower gravity also increases it, even when the length stays the same. Changing the mass alone makes no difference in this ideal model.</p>
<div class="panel demo">
<label>String length <output id="lengthValue"></output><input type="range" min=".25" max="2.5" step=".05" id="length" value="1"></label>
<label>Mass <output id="massValue"></output><input type="range" min="1" max="50" id="mass" value="10"></label>
<label>Starting angle <output id="angleValue"></output><input type="range" min="1" max="15" id="angle" value="10"></label>
<div class="swings">
<?php foreach(['Earth','Moon'] as $body): ?>
<div><div class="pendulum"><span></span></div><?=$body?><br><output id="<?=$body?>Period"></output></div>
<?php endforeach; ?>
</div>
<button id="swing" class="btn">Start pendulums</button>
</div>
<h2>What about time itself?</h2>
<p>Gravitational time dilation is real. A clock on the lunar surface gains a tiny amount of time relative to one on Earth. That difference is far too small to explain the long jumps in lunar footage.</p>
<?php else: ?>
<small>Mathematics · Sequences</small>
<p class="lead">What comes after 0, 1, 1, 2, 3, 5, 8? Add the last two numbers to find 13. Repeat the rule and you get the Fibonacci sequence.</p>
<p>Patterns like this appeared in early studies of poetic rhythms in India. Leonardo of Pisa, known as Fibonacci, later described the sequence through a problem about pairs of rabbits.</p>
<h2>Build the sequence</h2>
<p>Start with F₀ = 0 and F₁ = 1. Every later term is the sum of the two immediately before it.</p>
<div class="panel demo">
<label>Term number <output id="termValue"></output><input type="range" min="2" max="35" step="1" value="8" id="term"></label>
<p id="series"></p><strong id="addition"></strong><p id="ratio"></p>
</div>
<h2>From squares to a spiral</h2>
<p>Put two unit squares side by side. Add a square of side 2 along the long edge, then another of side 3. Each new rectangle has consecutive Fibonacci numbers as its side lengths.</p>
<figure><img src="/Mathematics%20Articles/March/fullblocks.png" alt="Squares with Fibonacci side lengths arranged in a growing rectangle"><figcaption>Quarter circles drawn through the squares trace a Fibonacci spiral.</figcaption></figure>
<h2>Why the golden ratio appears</h2>
<p>Dividing the recurrence by the previous term gives a simple relation between successive ratios. If the ratios approach a positive limit <i>r</i>, then <i>r = 1 + 1/r</i>.</p>
<div class="panel">r² − r − 1 = 0<br>φ = (1 + √5) / 2 ≈ 1.618034</div>
<p>Move the slider to compare 13/8 with 144/89. The ratios alternate above and below φ as they converge. The second root, ψ = (1 − √5) / 2, also appears in Binet’s formula for computing a term directly.</p>
<div class="panel">F<sub>n</sub> = (φ<sup>n</sup> − ψ<sup>n</sup>) / √5</div>
<h2>A family tree example</h2>
<p>Consider possible paths for X chromosome inheritance in a simplified XX/XY family tree. A son receives his X from his mother. She receives an X from each parent. Following these possible paths back gives 1, 2, 3, 5 and then 8 positions in successive generations. These count possible paths, not guaranteed contributions of DNA.</p>
<figure><img loading="lazy" src="/Mathematics%20Articles/March/Chromosomes.jpg" alt="Branching pedigree illustrating the Fibonacci count of possible X chromosome inheritance paths"></figure>
<?php endif; ?>
</article>
<aside><h2>Continue learning</h2>
<?php links($page==='moon'?['Orbital gravity'=>destination('gravity'),'Physics notes'=>'/lecture_notes/notes.php','Physics articles'=>destination('physics')]:['Hopf fibration'=>destination('hopf'),'Mathematics articles'=>destination('maths')]);?>
</aside></div>
<script defer src="/studio/reading.js"></script>
