<?php
if (!defined('PHYMATH_ASSETS')) define('PHYMATH_ASSETS', '/studio/');
$nav=['learn'=>'Learn','labs'=>'Simulations','quizzes'=>'Quiz','papers'=>'Past papers','about'=>'About'];
$labs=[
 'hopf'=>['Hopf fibration','Geometry','How can circles fill three-dimensional space?'],
 'momentum'=>['Conservation of momentum','Mechanics','Explore collisions, spinning skaters and satellite reaction wheels.'],
 'gravity'=>['Orbital gravity','Gravitation','How fast must a satellite move to stay in orbit?'],
 'gas'=>['Gas molecules','Thermal physics','What changes when you heat a gas?'],
];
$pages=['home'=>'Physics & mathematics','lesson'=>'Momentum explained']+$nav;
foreach($labs as $id=>$lab) $pages[$id]=$lab[0];
$destinations=require __DIR__.'/destinations.php';
foreach($destinations as $id=>$item) $pages[$id]=$item['title'];
$sections=require __DIR__.'/sections.php';
$page=defined('PHYMATH_PAGE') ? PHYMATH_PAGE : 'home';
$missing=false;
if(!defined('PHYMATH_PAGE') && isset($_GET['page'])){
    // Old ?page= links move permanently to the page's own address. Unknown ones are not found.
    $old=$_GET['page'];
    if(in_array($old,['practice','quiz'],true)) $old='quizzes';
    if(is_string($old) && isset($pages[$old])){
        $query=http_build_query(array_diff_key($_GET,['page'=>true]));
        header('Location: '.destination($old).($query===''?'':'?'.$query),true,301);
        exit;
    }
    http_response_code(404);
    $missing=true;
    $page='missing';
}
$heading=$missing?'Page not found':$pages[$page];
$active=$page;
if (isset($labs[$page])) $active='labs';
if (in_array($page,['lesson','physics','maths','derivations','notes','apps','moon','fibonacci'],true)) $active='learn';
if (in_array($page,['contact','tuition'],true)) $active='about';

function destination($id){
    global $destinations,$sections;
    return $destinations[$id]['url']??$sections[$id]['url'];
}
$resources=[];
foreach(['lesson','moon','fibonacci','physics','maths','derivations','notes','apps'] as $id){
    $resources[$pages[$id]]=destination($id);
}
function links($list){
 foreach($list as $label=>$url) echo '<a class="row" href="'.htmlspecialchars($url).'">'.htmlspecialchars($label).' <span aria-hidden="true">→</span></a>';
}
function model(){ ?>
<div class="model">
<canvas id="fibres" tabindex="0" aria-label="Linked Hopf circles. Drag or use arrow keys to rotate."></canvas>
<a class="caption" href="<?=destination('hopf')?>"><span>FIG. 01</span> Hopf fibration ↗</a>
<div class="tools"><button id="rotate" aria-label="Pause rotation">Ⅱ</button><button id="reset" aria-label="Reset orientation">↺</button></div>
</div><script defer src="<?=PHYMATH_ASSETS?>fibres.js"></script>
<?php }
function cards($items){ ?>
<div class="cards">
<?php foreach($items as $id=>[$title,$topic,$question]): ?>
<a class="card" href="<?=destination($id)?>">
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
<?php if($missing): ?>
<meta name="robots" content="noindex">
<?php else: ?>
<link rel="canonical" href="https://phymath.com<?=destination($page)?>">
<meta name="description" content="<?=htmlspecialchars(($destinations[$page]??$sections[$page])['description'])?>">
<?php endif;?>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="<?=PHYMATH_ASSETS?>style.css?v=3">
<?php if($page==='quizzes'): ?>
<link rel="stylesheet" href="<?=PHYMATH_ASSETS?>quiz.css">
<?php endif;?>
<?php if($page==='hopf'): ?>
<link rel="stylesheet" href="<?=PHYMATH_ASSETS?>hopf.css?v=3">
<?php endif;?>
<?php if(in_array($page,['momentum','gas'],true)): ?>
<link rel="stylesheet" href="<?=PHYMATH_ASSETS?>momentum.css?v=3">
<?php endif;?>
<?php if($page==='gas'): ?><link rel="stylesheet" href="<?=PHYMATH_ASSETS?>gas.css"><?php endif;?>
<title><?=htmlspecialchars($heading)?> · PhyMath</title>
<script>try{document.documentElement.classList.toggle('dark',localStorage.theme==='dark')}catch{}</script>
<script defer src="<?=PHYMATH_ASSETS?>ui.js"></script>
<?php
// Load Auto ads on every production page except 404s. Keep local previews ad-free.
if (!$missing && in_array(strtolower($_SERVER['HTTP_HOST'] ?? ''), ['phymath.com','www.phymath.com'], true)): ?>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8733815049329161" crossorigin="anonymous"></script>
<?php if (isset($destinations[$page])): ?>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-Q5RQGZZVX2"></script>
<script>
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-Q5RQGZZVX2');
</script>
<?php endif; ?>
<?php endif; ?>
</head>
<body>
<?php
// Keep the homepage navigation and hero together. Allow Auto ads after the hero.
$homeExclusion = $page === 'home' ? ' data-no-auto-ads="all"' : '';
?>
<header<?=$homeExclusion?>><div class="wrap bar">
<a class="brand" href="/">
  <img src="/assets/img/logo/logo-phymath.jpg" width="1000" height="301" alt="PhyMath — Science and Tech Resources">
</a>
<nav id="nav"><?php foreach($nav as $id=>$title): ?>
<a href="<?=destination($id)?>" <?=$active===$id?'aria-current="page"':''?>><?=$title?></a>
<?php endforeach;?></nav>
<div class="actions">
<button id="find" aria-label="Search PhyMath"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg></button>
<button id="theme" aria-label="Dark reading mode"><svg viewBox="0 0 24 24"><path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/></svg></button>
<button id="menu" aria-controls="nav" aria-expanded="false" aria-label="Navigation">☰</button>
</div></div></header>
<dialog aria-label="Search PhyMath"<?=$homeExclusion?>><form method="dialog"><input type="search" placeholder="Search PhyMath" aria-label="Search PhyMath" autofocus><button aria-label="Close">×</button></form>
<div id="results"><?php $index=[];foreach($pages as $id=>$title)$index[$title]=destination($id);$index['Angular momentum · Ice skater']=destination('momentum').'?mode=skater';
$index['Angular momentum · Satellite reaction wheel']=destination('momentum').'?mode=satellite';
links($index);?></div><p hidden>No matches. Try “gravity” or “papers”.</p></dialog>
<main>
<?php if($page==='home'): ?>
<section class="hero" data-no-auto-ads="before|inside"><div class="wrap split">
<div class="intro">
<div class="label"><i></i> Interactive learning</div>
<h1>Physics &amp; maths<br><em>in motion.</em></h1>
<p>Explore ideas through interactive simulations, step-by-step explanations and challenging quizzes.</p>
<div class="buttons"><a class="btn" href="<?=destination('labs')?>">Explore simulations <span>→</span></a>
<a class="btn outline" href="<?=destination('papers')?>"><svg viewBox="0 0 24 24"><path d="M5 3h10l4 4v14H5ZM14 3v6h5M9 13h6M9 17h4"/></svg>Past papers</a></div>
</div><?php model();?></div></section>
<section class="wrap section">
<div class="heading"><h2>Featured experiments</h2><a href="<?=destination('labs')?>">All simulations <span>→</span></a></div>
<?php cards($labs);?>
</section>
<section class="wrap lower">
<div><h2>Explore an idea</h2><?php links(array_slice($resources,0,3));?></div>
<div><h2>Prepare for exams</h2><?php links(['A-Level past papers'=>destination('papers'),'Physics notes'=>destination('notes'),'Quiz'=>'/Quiz.php']);?></div>
</section>
<?php else: ?>
<section class="wrap section inner<?=$page==='hopf'?' explorer':(in_array($page,['momentum','gas'],true)?' momentum':'')?>">
<a href="/">PhyMath</a> / <?=htmlspecialchars($heading)?>
<h1><?=htmlspecialchars($heading)?></h1>
<?php if($missing): ?>
<p class="lead">There is no page at this address. It may have moved, or the link may be wrong.</p>
<?php links(['Home'=>'/','All topics'=>destination('learn'),'Simulations'=>destination('labs'),'A-Level papers'=>destination('papers')]); ?>
<?php elseif($page==='labs'): ?>
<input type="search" id="filter" placeholder="Filter by topic or experiment" aria-label="Filter experiments">
<?php cards($labs);?><p hidden id="empty">No experiments found.</p>
<?php elseif($page==='hopf'): ?>
<?php require __DIR__.'/hopf.php'; ?>
<?php elseif($page==='momentum'): require __DIR__.'/momentum.php';
elseif($page==='gas'): require __DIR__.'/gas.php';
elseif(isset($labs[$page])): require __DIR__.'/lab.php';
elseif(in_array($page,['papers','lesson'],true)): require __DIR__.'/'.$page.'.php';
elseif($page==='learn'): links($resources);
else: require __DIR__.'/content.php'; endif;?>
</section>
<?php endif;?>
</main>
<footer class="wrap">PhyMath <a href="/About.php">About &amp; contact</a></footer>
</body></html>
