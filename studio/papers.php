<?php
if (!defined("PHYMATH_ASSETS")) { http_response_code(404); exit; }
// Index link labels without executing any legacy PHP.
$archive=[];
foreach(glob(__DIR__.'/../20?? past year/20??.php') as $file){
    $year=basename($file,'.php');
    preg_match_all('~href="(https?://(?:drive\.google\.com|phymath\.com)/[^"]+)"[^>]*>\s*9702_([msw])(\d\d)_(qp|ms|er)(?:_?(\d{1,2}|1\+2\+3\+4\+5\+6))?(?:\.pdf)?\s*<~i',file_get_contents($file),$matches,PREG_SET_ORDER);
    foreach($matches as $m){
        if('20'.$m[3]!==$year)continue;
        $url=str_replace(['http://',' '],['https://','%20'],$m[1]);
        $code=$m[5]??'report';
        if(strpos($code,'+')!==false) $code='report';
        $archive[$year][$m[2]][$code][$m[4]]=$url;
    }
}
// The maths PDFs live on cPanel. Use their actual relative paths, including session folders.
$maths=[];
foreach(file(__DIR__.'/maths-papers.txt', FILE_IGNORE_NEW_LINES) as $path) {
    if (!preg_match('~^(20\d\d)[ /a-zA-Z]*/9709_([msw])(\d\d)_(er|ms|qp)(?:_(\d{1,2}))?\.pdf$~D', $path, $parts)) continue;
    if ($parts[1] !== '20'.$parts[3]) continue;
    $maths[$parts[1]][$parts[2]][$parts[5]??'report'][$parts[4]] = '/CIE_9709/'.str_replace(' ','%20',$path);
}
foreach ($maths as $year=>$sessions) {
    foreach ($sessions as $session=>$docs) {
        if (!array_column($docs,'qp')) unset($maths[$year][$session]);
    }
    if (!$maths[$year]) unset($maths[$year]);
}
?>
<p>Cambridge International AS &amp; A Level · Choose a paper to see its matching resources.</p>
<div class="filters">
<label>Subject<select id="subject"><option value="9702">Physics (9702)</option><option value="9709">Mathematics (9709)</option></select></label>
<label>Year<select id="year"></select></label>
<label>Session<select id="session"></select></label>
<label>Paper<select id="paper"></select></label>
<label>Variant<select id="variant"></select></label>
</div>
<div id="matches" class="panel"></div>
<p>These links come from the original archive. Some files may have moved or require permission.</p>
<script type="application/json" id="archive"><?=json_encode(['9702'=>$archive,'9709'=>$maths],JSON_HEX_TAG)?></script>
<script defer src="<?=PHYMATH_ASSETS?>papers.js?v=2"></script>
