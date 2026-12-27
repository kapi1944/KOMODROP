<?php
/* Strona dla właściciela, otwierana linkiem z maila: potwierdzanie sesji, blokowanie dni, pobieranie plików. */
require __DIR__ . '/wspolne.php';
header('X-Robots-Tag: noindex'); header('Referrer-Policy: no-referrer'); header('Cache-Control: no-store');
$txt = fn(string $n, array $z) => is_string($z[$n] ?? null) ? $z[$n] : '';
$a = $txt('a', $_GET); $id = $txt('id', $_GET);
function strona(string $tyt, string $tresc, int $kod = 200): void {
    http_response_code($kod);
    echo '<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' . h($tyt) . '</title><link rel="stylesheet" href="assets/fonts.css"><link rel="stylesheet" href="assets/style.css"></head><body><main><section class="band"><div class="w" style="max-width:640px"><h1 style="font-size:38px;margin-bottom:24px">' . h($tyt) . '</h1>' . $tresc . '</div></section></main></body></html>';
    exit;
}
if (!in_array($a, ['sesja', 'plik', 'kalendarz'], true) || !hash_equals(klucz("$a|$id"), $txt('k', $_GET))) strona('Ten link nie działa', '<p>Otwórz go jeszcze raz z maila. Jeśli zgłoszenie jest stare, mogło zostać usunięte.</p>', 403);

if ($a === 'plik') {
    [$zid, $pid] = explode('.', $id) + ['', ''];
    foreach (czytaj("zgloszenie-$zid")['pliki'] ?? [] as $p) if ($p['id'] === $pid && is_file(DANE . "/pliki/$pid")) {
        header('Content-Type: application/octet-stream'); header('X-Content-Type-Options: nosniff'); header("Content-Disposition: attachment; filename*=UTF-8''" . rawurlencode($p['nazwa'])); header('Content-Length: ' . filesize(DANE . "/pliki/$pid"));
        while (ob_get_level()) ob_end_clean();
        readfile(DANE . "/pliki/$pid"); exit;
    }
    strona('Pliku już nie ma', '<p>Pliki usuwamy po ' . ustawienia()['dni_przechowywania'] . ' dniach.</p>', 404);
}

$post = $_SERVER['REQUEST_METHOD'] === 'POST';
if ($a === 'kalendarz') {
    if ($post) zBlokada(function () { $t = czytaj('terminy'); $t['dni'] = array_values(array_filter((array) ($_POST['dni'] ?? []), fn($d) => is_string($d) && preg_match('/^\d{4}-\d\d-\d\d$/', $d))); zapisz('terminy', $t); });
    $t = czytaj('terminy'); $z = array_column($t['sesje'] ?? [], null, 'data'); $o = ($post ? '<p><b>Zapisane.</b></p>' : '') . '<p>Zaznacz dni, w których nie przyjmujesz sesji.</p><form method="post"><ul class="lista">';
    for ($i = 1; $i <= ustawienia()['dni_naprzod']; $i++) { $d = date('Y-m-d', strtotime("+$i days")); $o .= '<li style="padding:8px 0"><label style="margin:0;font-weight:400"><input type="checkbox" name="dni[]" value="' . $d . '"' . (in_array($d, $t['dni'] ?? [], true) ? ' checked' : '') . '> ' . h(dataSlownie($d)) . (isset($z[$d]) ? ' <b style="display:inline;font-size:16px">jest sesja</b>' : '') . '</label></li>'; }
    strona('Dni bez sesji', $o . '</ul><button class="btn">Zapisz</button></form>');
}

$z = czytaj("zgloszenie-$id"); if (!$z || !$z['sesja']) strona('Nie ma takiego zgłoszenia', '<p>Mogło zostać usunięte.</p>', 404);
$s = $z['sesja']; $u = ustawienia(); $blok = $s['ile'] >= $u['blok_od']; $kiedy = dataSlownie($s['data']) . ", godz. {$s['godzina']}:00, " . godzin($s['ile']);
$opis = '<p><b>' . h($z['imie']) . '</b>, ' . h($z['email']) . '<br>' . h($kiedy) . '</p><p style="white-space:pre-line">' . h($z['tresc']) . '</p>';
$blad = '';
if ($post) {
    $co = $txt('co', $_POST); $dopisek = mb_substr(trim($txt('dopisek', $_POST)), 0, 2000); $kwota = (int) $txt('kwota', $_POST);
    if (!in_array($co, ['tak', 'nie'], true)) strona('Coś poszło nie tak', '<p>Wróć i wybierz jeszcze raz.</p>', 422);
    if ($co === 'tak' && ($kwota < 1 || $kwota > 100000)) $blad = 'Wpisz kwotę za całą sesję.';
    else $blad = zBlokada(function () use ($id, $s, $co) {
        $z = czytaj("zgloszenie-$id");
        if ($z['stan'] !== 'nowe') return 'To zgłoszenie ma już decyzję: ' . $z['stan'] . '.';
        if ($co === 'tak') {
            if (!wolny($s['data'], $s['godzina'], $s['ile'])) return 'Ten termin jest już zajęty, zablokowany albo minął.';
            $t = czytaj('terminy'); $t['sesje'][] = $s + ['id' => $id]; zapisz('terminy', $t);
        }
        $z['stan'] = $co === 'tak' ? 'potwierdzone' : 'odrzucone'; zapisz("zgloszenie-$id", $z); return '';
    });
    if ($blad === '') {
        $pol = number_format($kwota / 2, $kwota % 2 ? 2 : 0, ',', '');
        $m = $co === 'tak' ? "Cześć!\n\nTwoja sesja jest potwierdzona: $kiedy.\nCena: $kwota zł. Przed sesją wpłacasz połowę, czyli $pol zł.\n" : "Cześć!\n\nTermin $kiedy nam nie pasuje. Wybierz inny na stronie:\n{$u['strona']}/nagranie-wokalu.html\n";
        $ok = wyslijMail($z['email'], $co === 'tak' ? 'Sesja potwierdzona' : 'Wybierzmy inny termin', $m . ($dopisek !== '' ? "\n$dopisek\n" : '') . "\nKomodrop Studio", $u['email']);
        strona($co === 'tak' ? 'Sesja potwierdzona' : 'Termin odrzucony', $opis . ($ok ? '<p>Klient dostał maila.</p>' : '<p><b>Mail do klienta nie wyszedł.</b> Napisz do niego ręcznie.</p>'));
    }
}
if ($z['stan'] !== 'nowe' && !$post) $blad = 'To zgłoszenie ma już decyzję: ' . $z['stan'] . '.';
strona('Zgłoszenie sesji', $opis . ($blad ? '<p role="alert"><b>' . h($blad) . '</b></p>' : '') . ($z['stan'] === 'nowe' ? '<form method="post"><div class="pole"><label for="kwota">Cena za całą sesję w zł' . ($blok ? ', po zniżce za blok (bez zniżki ' . $s['ile'] * $u['stawka'] . ')' : '') . '</label><input type="text" inputmode="numeric" id="kwota" name="kwota" value="' . h($txt('kwota', $_POST) ?: ($blok ? '' : (string) ($s['ile'] * $u['stawka']))) . '"></div><div class="pole"><label for="dopisek">Dopisek do klienta, np. jak wpłacić i jak dojechać</label><textarea id="dopisek" name="dopisek" rows="5">' . h($txt('dopisek', $_POST)) . '</textarea></div><div class="cta"><button class="btn" name="co" value="tak">Potwierdź termin</button><button class="btn2" name="co" value="nie">Odrzuć</button></div></form>' : ''));
