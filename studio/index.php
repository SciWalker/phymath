<?php
if (!defined('PHYMATH_ASSETS')) define('PHYMATH_ASSETS', '');
$nav=['learn'=>'Learn','labs'=>'Simulations','practice'=>'Practice','papers'=>'Past papers','about'=>'About'];
$labs=[
 'momentum'=>['Conservation of momentum','Mechanics','Can a lighter ball reverse a heavier one?'],
 'gravity'=>['Orbital gravity','Gravitation','How fast must a satellite move to stay in orbit?'],
 'gas'=>['Gas molecules','Thermal physics','What changes when you heat a gas?'],
 'hopf'=>['Hopf fibration','Geometry','How can circles fill three-dimensional space?']
];
$pages=['home'=>'Physics & mathematics','lesson'=>'Momentum explained']+$nav;
foreach($labs as $id=>$lab) $pages[$id]=$lab[0];
$page=$_GET['page']??'home';
if(!is_string($page)||!isset($pages[$page])) $page='home';
$active=isset($labs[$page])?'labs':($page==='lesson'?'learn':$page);
$resources=[
 'Momentum explained'=>'?page=lesson',
 'Why do astronauts move slowly on the Moon?'=>'https://phymath.com/why-does-astronaut-move-in-slow-motion-on-the-moon.php',
 'Introduction to the Fibonacci sequence'=>'https://phymath.com/Mathematics%20Articles/March/Fibonacci.php',
 'Physics articles'=>'https://phymath.com/List%20of%20Physics%20Articles.php',
 'Mathematics articles'=>'https://phymath.com/Math%20Articles%20List.php',
 'Derivations'=>'https://phymath.com/Derivations.php',
 'Physics notes'=>'https://phymath.com/lecture_notes/notes.php',
 'Applications'=>'https://phymath.com/apps.php'
];
function links($list){
 foreach($list as $label=>$url) echo "<a class='row' href='$url'>$label <span>→</span></a>";
}
function model(){ ?>
<div class="model">
<canvas id="fibres" tabindex="0" aria-label="Linked Hopf circles. Drag or use arrow keys to rotate."></canvas>
<div class="caption"><span>FIG. 01</span> Hopf fibration</div>
<div class="tools"><button id="rotate" aria-label="Pause rotation">Ⅱ</button><button id="reset" aria-label="Reset orientation">↺</button></div>
</div><script defer src="<?=PHYMATH_ASSETS?>fibres.js"></script>
<?php }
function cards($items){ ?>
<div class="cards">
<?php foreach($items as $id=>[$title,$topic,$question]): ?>
<a class="card" href="?page=<?=$id?>">
<canvas data-art="<?=$id?>" width="840" height="380" aria-hidden="true"></canvas>
<div><small><?=$topic?></small><h3><?=$title?></h3><p><?=$question?></p></div><span class="open">↗</span>
</a>
<?php endforeach;?>
</div><script defer src="<?=PHYMATH_ASSETS?>art.js"></script>
<?php } ?>
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?=$pages[$page]?> · PhyMath</title>
<link rel="stylesheet" href="<?=PHYMATH_ASSETS?>style.css">
<script>try{document.documentElement.classList.toggle('dark',localStorage.theme==='dark')}catch{}</script>
<script defer src="<?=PHYMATH_ASSETS?>ui.js"></script>
</head>
<body>
<header><div class="wrap bar">
<a class="brand" href="./">
  <img src="/assets/img/logo/logo-phymath.jpg" width="1000" height="301" alt="PhyMath — Science and Tech Resources">
</a>
<nav id="nav"><?php foreach($nav as $id=>$title): ?>
<a href="?page=<?=$id?>" <?=$active===$id?'aria-current="page"':''?>><?=$title?></a>
<?php endforeach;?></nav>
<div class="actions">
<button id="find" aria-label="Search PhyMath"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg></button>
<button id="theme" aria-label="Dark reading mode"><svg viewBox="0 0 24 24"><path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/></svg></button>
<button id="menu" aria-controls="nav" aria-expanded="false" aria-label="Navigation">☰</button>
</div></div></header>
<dialog aria-label="Search PhyMath"><form method="dialog"><input type="search" placeholder="Search PhyMath" aria-label="Search PhyMath" autofocus><button aria-label="Close">×</button></form>
<div id="results"><?php $index=[];foreach($pages as $id=>$title)$index[$title]="?page=$id";links($index+$resources);?></div><p hidden>No matches. Try “gravity” or “papers”.</p></dialog>
<main>
<?php if($page==='home'): ?>
<section class="hero"><div class="wrap split">
<div class="intro">
<div class="label"><i></i> Interactive learning</div>
<h1>Physics &amp; maths<br><em>in motion.</em></h1>
<p>Explore ideas through interactive simulations, step-by-step explanations and A-Level practice.</p>
<div class="buttons"><a class="btn" href="?page=labs">Explore simulations <span>→</span></a>
<a class="btn outline" href="?page=papers"><svg viewBox="0 0 24 24"><path d="M5 3h10l4 4v14H5ZM14 3v6h5M9 13h6M9 17h4"/></svg>Past papers</a></div>
</div><?php model();?></div></section>
<section class="wrap section">
<div class="heading"><h2>Featured experiments</h2><a href="?page=labs">All simulations <span>→</span></a></div>
<?php cards(array_slice($labs,0,3));?>
</section>
<section class="wrap lower">
<div><h2>Explore an idea</h2><?php links(array_slice($resources,0,3));?></div>
<div><h2>Prepare for exams</h2><?php links(['A-Level past papers'=>'?page=papers','Physics notes'=>'https://phymath.com/lecture_notes/notes.php','Practice questions'=>'?page=practice']);?></div>
</section>
<?php else: ?>
<section class="wrap section inner">
<a href="./">PhyMath</a> / <?=$pages[$page]?>
<h1><?=$pages[$page]?></h1>
<?php if($page==='labs'): ?>
<input type="search" id="filter" placeholder="Filter by topic or experiment" aria-label="Filter experiments">
<?php cards($labs);?><p hidden id="empty">No experiments found.</p>
<?php elseif($page==='hopf'): ?>
<p>Drag to rotate this family of linked circles. Each circle links once with every other circle on the torus.</p>
<div class="hero"><?php model();?></div>
<?php elseif(isset($labs[$page])): require __DIR__.'/lab.php';
elseif(in_array($page,['papers','lesson','practice'],true)): require __DIR__.'/'.$page.'.php';
elseif($page==='learn'): links($resources);
else: ?>
<p>PhyMath brings physics and mathematics together through experiments, worked examples and exam resources.</p>
<?php links(['About PhyMath'=>'https://phymath.com/About.php','Online tuition'=>'https://phymath.com/online_tuition.php','Contact'=>'https://phymath.com/Contact.php']); endif;?>
</section>
<?php endif;?>
</main>
<footer class="wrap">PhyMath <a href="?page=about">About &amp; contact</a></footer>
</body></html>
