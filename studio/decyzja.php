<?php
/* Strona dla właściciela, otwierana linkiem z maila: potwierdzanie terminów, wspólny kalendarz, pobieranie plików. */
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
    $wynik = '';
    if ($post) $wynik = zBlokada(function () use ($txt) {
        $t = czytaj('terminy'); $co = $txt('co', $_POST);
        if ($co === 'dni') $t['dni'] = array_values(array_filter((array) ($_POST['dni'] ?? []), fn($d) => is_string($d) && preg_match('/^\d{4}-\d\d-\d\d$/', $d)));
        elseif ($co === 'zwolnij') $t['sesje'] = array_values(array_filter($t['sesje'] ?? [], fn($s) => $s['id'] !== $txt('termin', $_POST)));
        elseif ($co === 'dodaj') {
            $d = $txt('data', $_POST); $g = (int) $txt('godzina', $_POST); $ile = (int) $txt('ile', $_POST); $dt = DateTimeImmutable::createFromFormat('!Y-m-d', $d);
            if (!$dt || $dt->format('Y-m-d') !== $d || $d < date('Y-m-d') || $g < 0 || $g > 23 || $ile < 1 || $ile > 24) return 'Sprawdź dzień, godzinę i długość.';
            if (array_intersect(range($g, $g + $ile - 1), zajete()[$d] ?? [])) return 'W tym czasie jest już inny termin albo dzień wolny.';
            $t['sesje'][] = ['typ' => 'wlasny', 'data' => $d, 'godzina' => $g, 'ile' => $ile, 'id' => 'w' . bin2hex(random_bytes(5)), 'opis' => mb_substr(trim($txt('opis', $_POST)), 0, 80)];
        } else return 'Wybierz jeszcze raz.';
        zapisz('terminy', $t); return 'Zapisane.';
    });
    $t = czytaj('terminy'); $dzis = date('Y-m-d'); $s = array_filter($t['sesje'] ?? [], fn($s) => $s['data'] >= $dzis);
    usort($s, fn($x, $y) => [$x['data'], $x['godzina']] <=> [$y['data'], $y['godzina']]);
    $o = ($wynik !== '' ? '<p role="status"><b>' . h($wynik) . '</b></p>' : '') . '<h2 style="font-size:26px">Zajęte terminy</h2>' . ($s ? '<ul class="lista">' : '<p>Nie ma jeszcze żadnych.</p>');
    foreach ($s as $x) { $z = czytaj('zgloszenie-' . $x['id']); $nazwa = ['sesja' => 'Sesja w studiu', 'rozmowa' => 'Rozmowa online', 'wlasny' => 'Termin wpisany ręcznie'][$x['typ'] ?? 'sesja'];
        $o .= '<li><b>' . h(dataSlownie($x['data'])) . ', ' . $x['godzina'] . ':00–' . ($x['godzina'] + $x['ile']) . ':00</b>' . h($nazwa . ($z ? ": {$z['imie']}, {$z['email']}" : (($x['opis'] ?? '') !== '' ? ": {$x['opis']}" : ''))) . '<form method="post" style="margin-top:10px"><input type="hidden" name="termin" value="' . h($x['id']) . '"><button class="btn2 maly" name="co" value="zwolnij">Zwolnij termin</button></form></li>'; }
    $o .= ($s ? '</ul><p class="drobne">Po zwolnieniu terminu klient nie dostaje automatycznej wiadomości. Napisz do niego.</p>' : '')
        . '<h2 style="font-size:26px;margin-top:48px">Zajmij termin</h2><p>Na przykład godziny z karnetu, konsultację umówioną mailem albo własne sprawy.</p><form method="post"><div class="pole"><label for="data">Dzień</label><input type="date" id="data" name="data" min="' . $dzis . '" required></div><div class="pole"><label for="godzina">Od godziny</label><input type="number" id="godzina" name="godzina" min="0" max="23" value="17" required></div><div class="pole"><label for="ile">Ile godzin</label><input type="number" id="ile" name="ile" min="1" max="24" value="1" required></div><div class="pole"><label for="opis">Opis, widoczny tylko tutaj</label><input type="text" id="opis" name="opis" maxlength="80"></div><button class="btn" name="co" value="dodaj">Zajmij termin</button></form>'
        . '<h2 style="font-size:26px;margin-top:48px">Dni wolne</h2><p>Zaznacz dni, w których niczego nie przyjmujesz.</p><form method="post"><ul class="lista">';
    for ($i = 1; $i <= ustawienia()['dni_naprzod']; $i++) { $d = date('Y-m-d', strtotime("+$i days")); $o .= '<li style="padding:8px 0"><label style="margin:0;font-weight:400"><input type="checkbox" name="dni[]" value="' . $d . '"' . (in_array($d, $t['dni'] ?? [], true) ? ' checked' : '') . '> ' . h(dataSlownie($d)) . (in_array($d, array_column($s, 'data'), true) ? ' <b style="display:inline;font-size:16px">jest termin</b>' : '') . '</label></li>'; }
    strona('Kalendarz', $o . '</ul><button class="btn" name="co" value="dni">Zapisz dni wolne</button></form>');
}

$z = czytaj("zgloszenie-$id"); if (!$z || !$z['sesja']) strona('Nie ma takiego zgłoszenia', '<p>Mogło zostać usunięte.</p>', 404);
$s = $z['sesja']; $u = ustawienia(); $rozmowa = ($s['typ'] ?? 'sesja') === 'rozmowa'; $rabat = $u['rabaty'][$s['ile']] ?? 0; $marka = $rozmowa ? 'Komodrop Webs' : 'Komodrop Studio'; $kiedy = dataSlownie($s['data']) . ", godz. {$s['godzina']}:00, " . godzin($s['ile']);
$opis = '<p><b>' . h($z['imie']) . '</b>, ' . h($z['email']) . '<br>' . h($kiedy) . '</p><p style="white-space:pre-line">' . h($z['tresc']) . '</p>';
$blad = '';
if ($post) {
    $co = $txt('co', $_POST); $dopisek = mb_substr(trim($txt('dopisek', $_POST)), 0, 2000); $wpis = trim($txt('kwota', $_POST)); $kwota = (int) $wpis;
    if (!in_array($co, ['tak', 'nie'], true)) strona('Coś poszło nie tak', '<p>Wróć i wybierz jeszcze raz.</p>', 422);
    if ($co === 'tak' && !$rozmowa && (!ctype_digit($wpis) || $kwota > 100000)) $blad = 'Wpisz kwotę za całą sesję, a przy karnecie lub bonie 0.';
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
        $m = $co === 'tak' ? "Cześć!\n\n" . ($rozmowa ? "Rozmowa jest potwierdzona: $kiedy.\n" : "Twoja sesja jest potwierdzona: $kiedy.\n" . ($kwota ? "Cena: $kwota zł. Przed sesją wpłacasz połowę, czyli $pol zł.\n" : "Nic nie dopłacasz.\n") . "Termin odwołasz bezpłatnie do 48 godzin przed sesją.\n") : "Cześć!\n\nTermin $kiedy nam nie pasuje. Wybierz inny na stronie:\n" . ($rozmowa ? "{$u['strona_webs']}/#start" : "{$u['strona']}/nagranie-wokalu.html#termin") . "\n";
        $ok = wyslijMail($z['email'], $co === 'tak' ? ($rozmowa ? 'Rozmowa potwierdzona' : 'Sesja potwierdzona') : 'Wybierzmy inny termin', $m . ($dopisek !== '' ? "\n$dopisek\n" : '') . "\n$marka", $u['email'], $marka);
        strona($co === 'tak' ? 'Termin potwierdzony' : 'Termin odrzucony', $opis . ($ok ? '<p>Klient dostał maila.</p>' : '<p><b>Mail do klienta nie wyszedł.</b> Napisz do niego ręcznie.</p>'));
    }
}
if ($z['stan'] !== 'nowe' && !$post) $blad = 'To zgłoszenie ma już decyzję: ' . $z['stan'] . '.';
strona($rozmowa ? 'Prośba o rozmowę' : 'Zgłoszenie sesji', $opis . ($blad ? '<p role="alert"><b>' . h($blad) . '</b></p>' : '') . ($z['stan'] === 'nowe' ? '<form method="post">' . ($rozmowa ? '' : '<div class="pole"><label for="kwota">Cena za całą sesję w zł' . ($rabat ? ", po rabacie $rabat% za blok" : '') . '. Zmień ją przy innej zniżce, przy karnecie lub bonie wpisz 0</label><input type="text" inputmode="numeric" id="kwota" name="kwota" value="' . h($txt('kwota', $_POST) !== '' ? $txt('kwota', $_POST) : (string) cena($s['ile'])) . '"></div>') . '<div class="pole"><label for="dopisek">Dopisek do klienta, ' . ($rozmowa ? 'np. link do rozmowy' : 'np. jak wpłacić i jak dojechać') . '</label><textarea id="dopisek" name="dopisek" rows="5">' . h($txt('dopisek', $_POST)) . '</textarea></div><div class="cta"><button class="btn" name="co" value="tak">Potwierdź termin</button><button class="btn2" name="co" value="nie">Odrzuć</button></div></form>' : ''));
