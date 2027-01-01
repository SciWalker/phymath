<?php
// Writes sitemap.xml. Run after adding or removing a public page:  php tools/build-sitemap.php
// Covers the redesigned sections plus every older page that is linked from the site.
// Left out: fragments, duplicates whose canonical points elsewhere, and unlinked demos and tests.
$root = dirname(__DIR__);
$urls = [];
foreach ([...require $root.'/studio/sections.php', ...require $root.'/studio/destinations.php'] as $section) {
    $urls[] = $section['url'];
}
$files = [
    'CIE_past_years.php',
    'CIE_maths_past_years.php',
    'Simulations.php',
    'Simulations/Genetic Algorithm - Simulation.php',
    'Simulations/simplegravity.php',
    'problems solving.php',
    'problems solving/Q14-9702_w17_qp_11.php',
    'problems solving/Q5-9702_w18_qp_11.php',
    'spm_physics_set1.php',
    'quizzes/spm_mathematics_set1.php',
    'technologies.php',
    'Introduction to NFC.php',
    'NFC.php',
    'tech/Visual_QR/Visual_QR.php',
    'tech/app/object_detection.html',
    'tech/qr_code/main.php',
    'tech/tensorflow/object_recognition_mobilenet.php',
    'merchandise/educational_puzzles.php',
    'privacy.php',
];
// Articles and derivations come from the same lists the site shows. PDFs are not pages.
foreach (require $root.'/studio/library.php' as $list) {
    foreach ($list as $url) {
        if (str_ends_with($url, '.php')) $files[] = rawurldecode(ltrim($url, '/'));
    }
}
foreach (glob($root.'/20?? past year/20??.php') as $file) $files[] = substr($file, strlen($root) + 1);
foreach ($files as $file) {
    if (!is_file($root.'/'.$file)) exit("Missing page: $file\n");
    $urls[] = '/'.implode('/', array_map('rawurlencode', explode('/', $file)));
}
// These two pages exist only on the server, next to the mathematics PDFs.
array_push($urls, '/CIE_9709/2017/2017_math.php', '/CIE_9709/2018/2018_math.php');

$urls = array_unique($urls);
$xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n".'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";
foreach ($urls as $url) $xml .= '  <url><loc>https://phymath.com'.htmlspecialchars($url, ENT_XML1)."</loc></url>\n";
file_put_contents($root.'/sitemap.xml', $xml."</urlset>\n");
echo count($urls)." URLs written to sitemap.xml\n";
