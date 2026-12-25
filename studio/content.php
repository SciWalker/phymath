<?php
if (!isset($page, $destinations)) exit;
$library = require __DIR__.'/library.php';
if (isset($library[$page])): ?>
<div class="reading-grid">
<div class="panel directory">
<small><?=$page==='notes'?'Lecture notes · PDF':'Reading list'?></small>
<?php links($library[$page]); ?>
</div>
<aside><h2>Keep exploring</h2>
<?php links(['All topics'=>'/?page=learn','Simulations'=>'/?page=labs','A-Level papers'=>'/?page=papers']); ?>
</aside></div>
<?php elseif ($page==='about'): ?>
<div class="reading-grid">
<article>
<p class="lead">PhyMath is a place to explore physics and mathematics by changing one thing at a time and watching what happens.</p>
<p>What happens when two balls collide? Start with a prediction, change a mass in the simulation and compare the result with the equations. Each step gives you a different way to understand the same idea.</p>
<a class="btn" href="/?page=momentum">Try the collision experiment →</a>
<h2>Who makes PhyMath?</h2>
<p>Elijah Wong and his collaborators write the articles and build the simulations, tutorials and quizzes. Elijah trained in physics and brings his interests in programming, philosophy and theology to his work.</p>
<p>Students can use the site to prepare for exams. Teachers can use the interactive models to demonstrate an idea in class.</p>
</article>
<aside class="panel profile"><canvas data-art="hopf" width="840" height="380" aria-hidden="true"></canvas>
<h2>Get in touch</h2>
<?php links(['Contact PhyMath'=>'/Contact.php','Online tuition'=>'/online_tuition.php','admin@phymath.com'=>'mailto:admin@phymath.com']);?>
</aside></div>
<script defer src="/studio/art.js"></script>
<?php elseif ($page==='contact'): ?>
<div class="reading-grid"><article><p class="lead">Talk to us about a lesson, a classroom simulation or a collaboration.</p>
<p>We make physics and mathematics simulations, quizzes, educational puzzles and brain teasers for students and teachers.</p>
<a class="btn" href="mailto:admin@phymath.com">admin@phymath.com ↗</a>
</article><aside class="panel"><h2>Other ways to connect</h2>
<?php links(['Contact form'=>'https://docs.google.com/forms/d/e/1FAIpQLScfuZi0B-h09BrLowx2KLKLGaOgNb9WEiciPK0L4yFJP8uVVA/viewform','Facebook'=>'https://www.facebook.com/phymathpage','X / Twitter'=>'https://twitter.com/PhyMath_Admin']);?>
</aside></div>
<?php elseif ($page==='tuition'): ?>
<article><small>Kuala Lumpur · Online</small>
<p class="lead">One-to-one help with physics and mathematics, from understanding a difficult concept to preparing for an exam.</p>
<h2>Physics tuition</h2>
<div class="row">A-Level, IB, SAT and STPM <strong>USD 40/hour</strong></div>
<div class="row">IGCSE, O-Level and SPM <strong>USD 30/hour</strong></div>
<p>Email your syllabus, the topics you’d like to cover and your time zone to confirm current rates and availability.</p>
<a class="btn" href="mailto:admin@phymath.com?subject=Online%20tuition">Enquire about tuition ↗</a></article>
<?php elseif ($page==='apps'): ?>
<p class="lead">Applications by Elijah Wong</p>
<div class="cards">
<?php foreach ([
    ['/NFC.php','Near Field Communication','Explore how nearby devices exchange data.','nfc.png'],
    ['/tech/app/object_detection.html','Object detection','Identify objects in a live camera feed.','object%20detection.webp'],
    ['/tech/qr_code/main.php','QR code generator','Make a custom QR code.','animated_qr.gif']
] as [$url,$name,$description,$image]): ?>
<a class="card" href="<?=$url?>"><img class="app-image" src="/assets/img/thumbsgallery/<?=$image?>" alt="">
<div><h3><?=$name?></h3><p><?=$description?></p></div><span class="open">↗</span></a>
<?php endforeach;?></div>
<?php elseif ($page==='quizzes'): ?>
<article><p class="lead">Choose a practice set or try a single question.</p>
<?php links(['Momentum · one question'=>'/?page=practice','SPM Physics · Set 1'=>'/spm_physics_set1.php','SPM Mathematics · Set 1'=>'/quizzes/spm_mathematics_set1.php','Join the quiz generator waitlist'=>'https://docs.google.com/forms/d/e/1FAIpQLSea7OABQx3ZDG1wvdh4RrHIJHrIXRhnBY71naes-RQj7twP5g/viewform']);?>
</article>
<?php elseif ($page==='moon'||$page==='fibonacci'): require __DIR__.'/reading.php'; endif; ?>
