<?php
/* Mówi stronie, czy formularz działa, ile może ważyć plik i które godziny są zajęte. */
require __DIR__ . '/wspolne.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
wpuscWebs();
$u = ustawienia(); $dzis = date('Y-m-d');
echo json_encode(['dziala' => dziala(), 'limit' => limitPliku(), 'godziny' => (object) $u['godziny'], 'koniec' => $u['koniec'], 'przerwaOd' => $u['przerwa_od'], 'dniNaprzod' => $u['dni_naprzod'],
    'zajete' => (object) array_filter(zajete(), fn($d) => $d >= $dzis, ARRAY_FILTER_USE_KEY)]);
