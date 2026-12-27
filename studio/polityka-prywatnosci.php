<?php
require __DIR__ . '/wspolne.php';
$u = ustawienia(); $e = h($u['email']);
if (!dziala()) { http_response_code(404); exit('Strona pojawi się razem z formularzem.'); }
$dni = $u['dni_przechowywania'];
?><!DOCTYPE html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Polityka prywatności · Komodrop</title><meta name="robots" content="noindex">
<link rel="icon" href="assets/znaki/ikona.svg"><link rel="stylesheet" href="assets/fonts.css"><link rel="stylesheet" href="assets/style.css"></head>
<body><header class="top"><div class="w"><a class="logo" href="index.html"><img src="assets/znaki/poziome.svg" alt="Komodrop Studio, strona główna" width="175" height="48"></a></div></header>
<main><section class="band"><div class="w" style="max-width:760px"><h1 style="font-size:clamp(34px,5vw,54px);margin-bottom:32px">Polityka prywatności</h1>
<h2 style="font-size:26px">Kto odpowiada za Twoje dane</h2><p><?= h($u['administrator']) ?>, <?= h($u['adres']) ?>. W sprawie danych napisz na <a href="mailto:<?= $e ?>"><?= $e ?></a>.</p>
<h2 style="font-size:26px">Co zbieramy i po co</h2><p>Imię lub pseudonim, e-mail, treść wiadomości, wybrany termin i pliki, które dołączysz. Używamy ich, żeby odpowiedzieć, przygotować wycenę i umówić sesję lub rozmowę, czyli podjąć działania na Twoją prośbę przed zawarciem umowy i ją wykonać (art. 6 ust. 1 lit. b RODO). Podanie danych jest dobrowolne, ale bez nich nie odpowiemy.</p><p>Żeby ograniczyć spam, przez godzinę liczymy wiadomości z jednego połączenia. Zapisujemy do tego skrót adresu IP, a nie sam adres. To nasz prawnie uzasadniony interes (art. 6 ust. 1 lit. f RODO).</p>
<h2 style="font-size:26px">Jak długo</h2><p>Zgłoszenia i pliki na serwerze usuwamy po <?= $dni ?> dniach. Korespondencję mailową trzymamy tak długo, jak wymaga tego rozmowa, zlecenie i ewentualne rozliczenia.</p>
<h2 style="font-size:26px">Kto jeszcze ma dostęp</h2><p>Firma, u której utrzymujemy stronę i pocztę. Nie sprzedajemy danych i nie używamy ich do reklam ani do automatycznych decyzji o Tobie.</p>
<h2 style="font-size:26px">Twoje prawa</h2><p>Możesz poprosić o dostęp do danych, kopię, poprawienie, usunięcie lub ograniczenie ich użycia, a także wnieść sprzeciw. Masz też prawo do skargi do Prezesa Urzędu Ochrony Danych Osobowych.</p>
<h2 style="font-size:26px">Pliki cookies</h2><p>Ta strona ich nie używa.</p></div></section></main><script src="assets/oko.js"></script></body></html>
