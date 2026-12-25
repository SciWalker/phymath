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
<p>These links come from the original archive. Some files may have moved or require permission. Mathematics opens the original year pages.</p>
<script type="application/json" id="archive"><?=json_encode($archive,JSON_HEX_TAG)?></script>
<script defer src="<?=PHYMATH_ASSETS?>papers.js"></script>
