<?php
// Local preview with the same extensionless URLs and 404s as Apache:
//   php -S localhost:8000 tools/dev-router.php
// The www and https redirects live in .htaccess, so this does not exercise them.
$root = dirname(__DIR__);
chdir($root);
$path = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/');
$file = $root.$path;
if ($path === '/') $file = $root.'/home.php';
elseif (!str_contains($path, '..') && is_file($file.'.php')) $file .= '.php';
elseif (!str_contains($path, '..') && is_file($file)) return false;
elseif (is_file(rtrim($file, '/').'/index.php')) $file = rtrim($file, '/').'/index.php';
else {
    http_response_code(404);
    readfile($root.'/404.shtml');
    return true;
}
chdir(dirname($file));
require $file;
