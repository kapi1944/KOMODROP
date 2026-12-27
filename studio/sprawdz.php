<?php
/* Sprawdza hosting krok po kroku. Napisane tak, żeby działało też na starym PHP i mogło o nim ostrzec. */
header('Content-Type: text/html; charset=utf-8'); header('X-Robots-Tag: noindex'); header('Cache-Control: no-store');
$w = array(); $k = __DIR__;
$w[] = array(PHP_VERSION_ID >= 80000, 'Wersja PHP: ' . PHP_VERSION, 'Przełącz PHP na 8.0 lub nowsze w panelu hostingu, w ustawieniach tej subdomeny.');
$w[] = array(function_exists('mb_substr'), 'Rozszerzenie mbstring', 'Włącz mbstring w ustawieniach PHP albo poproś o to pomoc hostingu.');
$w[] = array(function_exists('mail'), 'Wysyłka poczty z serwera', 'Funkcja mail() jest wyłączona. Zapytaj pomoc hostingu, jak ją włączyć.');
$w[] = array(is_dir($k . '/dane') && is_writable($k . '/dane'), 'Folder „dane” przyjmuje zapis', 'Wgraj folder „dane”, a potem w FileZilli kliknij go prawym przyciskiem, wybierz „Prawa pliku” i wpisz 755. Jeśli to nie pomoże, wpisz 775.');
$w[] = array(is_file($k . '/dane/.htaccess'), 'Plik „dane/.htaccess” jest na miejscu', 'Włącz w FileZilli pokazywanie ukrytych plików i wgraj ten plik jeszcze raz.');
$u = null; $b = 'Otwórz „ustawienia.php” i wpisz dane między apostrofami.';
if (PHP_VERSION_ID >= 70000) { try { $u = include $k . '/ustawienia.php'; } catch (Throwable $e) { $b = 'W pliku „ustawienia.php” jest błąd w linii ' . $e->getLine() . '. Zwykle brakuje tam apostrofu albo przecinka.'; } }
$w[] = array(is_array($u) && trim($u['administrator']) !== '' && trim($u['adres']) !== '', 'Dane w „ustawienia.php” są uzupełnione', $b);
$ok = true; foreach ($w as $x) if (!$x[0]) $ok = false;
echo '<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sprawdzenie hostingu</title><link rel="stylesheet" href="assets/fonts.css"><link rel="stylesheet" href="assets/style.css"></head><body><main><section class="band"><div class="w" style="max-width:640px"><h1 style="font-size:38px;margin-bottom:24px">' . ($ok ? 'Wszystko gotowe' : 'Zostało kilka rzeczy') . '</h1><ul class="lista">';
foreach ($w as $x) echo '<li><b>' . ($x[0] ? '✓ ' : '✗ ') . htmlspecialchars($x[1]) . '</b>' . ($x[0] ? '' : htmlspecialchars($x[2])) . '</li>';
echo '</ul><p style="margin-top:24px">' . ($ok ? 'Formularz działa. Wyślij próbne zgłoszenie, a potem usuń z serwera plik „sprawdz.php”.' : 'Popraw punkty z krzyżykiem i odśwież tę stronę.') . '</p></div></section></main></body></html>';
