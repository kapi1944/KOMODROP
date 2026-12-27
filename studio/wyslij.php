<?php
/* Przyjmuje zgłoszenia ze strony Studio i prośby o rozmowę ze strony Webs. */
require __DIR__ . '/wspolne.php';
header('Content-Type: application/json; charset=utf-8');
wpuscWebs();
function koniec(int $kod, string $tekst, array $wiecej = []): void { http_response_code($kod); echo json_encode(['ok' => $kod === 200, 'tekst' => $tekst] + $wiecej, JSON_UNESCAPED_UNICODE); exit; }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') koniec(405, 'Ten adres przyjmuje tylko formularze.');
if (!dziala()) koniec(503, 'Formularz nie jest jeszcze uruchomiony.');
$mb = intdiv(limitPliku(), 1 << 20);
if (!$_POST && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) koniec(413, "Pliki są za duże. Razem mogą mieć do $mb MB. Większe wyślij linkiem.");

$pole = function (string $n, int $max = 300): string { $v = $_POST[$n] ?? ''; return is_string($v) ? mb_substr(trim(str_replace("\0", '', $v)), 0, $max) : ''; };
if ($pole('strona_www') !== '') koniec(200, 'Dziękujemy.');   // pole-pułapka, człowiek go nie widzi

$temat = $pole('temat', 80); $imie = $pole('imie', 80); $email = $pole('email', 150);
if (!in_array($temat, ['Nagranie wokalu', 'Miks: bezpłatne sprawdzenie plików', 'Cały utwór', 'Lektor lub podcast', 'Bon podarunkowy', 'Uwagi do utworu', 'Rozmowa o stronie'], true)) koniec(422, 'Nie wiemy, czego dotyczy wiadomość. Odśwież stronę i spróbuj ponownie.');
if ($imie === '') koniec(422, 'Wpisz imię lub pseudonim.', ['pole' => 'imie']);
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) koniec(422, 'Sprawdź adres e-mail, bo na niego odpowiemy.', ['pole' => 'email']);
if ($pole('zgoda') !== 'tak') koniec(422, 'Potwierdź, że znasz politykę prywatności.', ['pole' => 'zgoda']);

$sesja = null; $rozmowa = $temat === 'Rozmowa o stronie'; $marka = $rozmowa ? 'Komodrop Webs' : 'Komodrop Studio';
if ($temat === 'Nagranie wokalu' || ($rozmowa && $pole('data') !== '')) {
    $sesja = ['typ' => $rozmowa ? 'rozmowa' : 'sesja', 'data' => $pole('data', 10), 'godzina' => (int) $pole('godzina', 2), 'ile' => $rozmowa ? 1 : (int) $pole('ile', 1)];
    if ($sesja['ile'] < 1 || $sesja['ile'] > ustawienia()['blok_do']) koniec(422, 'Wybierz od 1 do 6 godzin.');
    if (!wolny($sesja['data'], $sesja['godzina'], $sesja['ile'])) koniec(409, 'Ten termin nie jest już wolny. Wybierz inny.', ['pole' => 'data']);
}

/* pliki dostają losową nazwę bez rozszerzenia, więc serwer nigdy ich nie uruchomi */
$pliki = []; $w = $_FILES['pliki'] ?? null;
if ($w && is_array($w['name'])) foreach ($w['name'] as $i => $n) {
    if ($w['error'][$i] === UPLOAD_ERR_NO_FILE) continue;
    if (count($pliki) >= 10) koniec(422, 'Dołącz najwyżej 10 plików albo jeden ZIP.', ['pole' => 'pliki']);
    if (in_array($w['error'][$i], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)) koniec(413, "Plik jest za duży. Limit to $mb MB, większe wyślij linkiem.", ['pole' => 'pliki']);
    if ($w['error'][$i] !== UPLOAD_ERR_OK) koniec(500, 'Plik nie dotarł w całości. Spróbuj jeszcze raz.', ['pole' => 'pliki']);
    $n = mb_substr(preg_replace('/[^\p{L}\p{N} ._()-]+/u', '_', basename($n)) ?? 'plik', -120);
    if (!in_array(strtolower(pathinfo($n, PATHINFO_EXTENSION)), ROZSZERZENIA, true)) koniec(422, 'Dołącz dźwięk, ZIP albo dokument z tekstem.', ['pole' => 'pliki']);
    $pliki[] = ['nazwa' => $n, 'tmp' => $w['tmp_name'][$i], 'id' => bin2hex(random_bytes(16)), 'b' => (int) $w['size'][$i]];
}
/* najwyżej 5 zgłoszeń na godzinę z jednego adresu; zapisujemy skrót adresu, nie sam adres */
$kto = klucz('ip|' . date('Y-m-d') . '|' . ($_SERVER['REMOTE_ADDR'] ?? ''));
$wolno = zBlokada(function () use ($kto) {
    $r = array_filter(czytaj('ruch'), fn($w) => $w[1] > time() - 3600); $ile = count(array_filter($r, fn($w) => $w[0] === $kto));
    if ($ile < 5) $r[] = [$kto, time()];
    zapisz('ruch', array_values($r)); return $ile < 5;
});
if (!$wolno) koniec(429, 'To już piąta wiadomość w ciągu godziny. Spróbuj później albo napisz na ' . ustawienia()['email'] . '.');

try {
    if (!is_dir(DANE . '/pliki')) mkdir(DANE . '/pliki', 0700);
    foreach ($pliki as &$p) { if (!move_uploaded_file($p['tmp'], DANE . '/pliki/' . $p['id'])) throw new RuntimeException('Brak zapisu pliku'); unset($p['tmp']); }
    unset($p);
    $id = date('ymd') . '-' . bin2hex(random_bytes(5));
    $tresc = $pole('tresc', 6000);
    zapisz("zgloszenie-$id", ['temat' => $temat, 'imie' => $imie, 'email' => $email, 'tresc' => $tresc, 'sesja' => $sesja, 'pliki' => $pliki, 'kiedy' => date('c'), 'stan' => 'nowe']);
    sprzataj();
} catch (Throwable $e) { error_log($e->getMessage()); koniec(500, 'Serwer nie zapisał zgłoszenia. Napisz na ' . ustawienia()['email'] . '.'); }

$m = "$temat\nOd: $imie, $email\n"; if ($sesja) $m .= 'Termin: ' . dataSlownie($sesja['data']) . ", godz. {$sesja['godzina']}:00, " . godzin($sesja['ile']) . "\n";
$m .= "\n$tresc\n";
foreach ($pliki as $p) $m .= "\nPlik: {$p['nazwa']} (" . number_format($p['b'] / 1048576, 1, ',', '') . " MB)\n" . adresDecyzji('plik', "$id.{$p['id']}") . "\n";
if ($sesja) $m .= "\nPotwierdź albo odrzuć termin:\n" . adresDecyzji('sesja', $id) . "\n\nKalendarz, czyli zajęte terminy i dni wolne:\n" . adresDecyzji('kalendarz') . "\n";
if (!wyslijMail(ustawienia()['email'], "$temat: $imie", $m, $email)) { error_log("Komodrop: mail nie wyszedł, zgłoszenie $id"); koniec(500, 'Zgłoszenie się zapisało, ale powiadomienie nie wyszło. Napisz też na ' . ustawienia()['email'] . '.'); }
wyslijMail($email, 'Mamy Twoją wiadomość', "Cześć!\n\nTwoja wiadomość dotarła do $marka. Temat: $temat.\n" . ($sesja ? 'Wybrany termin: ' . dataSlownie($sesja['data']) . ", godz. {$sesja['godzina']}:00. To jeszcze nie jest rezerwacja. Potwierdzimy ją osobnym mailem.\n" : "Odpiszemy na ten adres.\n") . "\nJeśli to nie Ty, zignoruj tę wiadomość.\n\n$marka\n" . ustawienia()[$rozmowa ? 'strona_webs' : 'strona'], '', $marka);
koniec(200, $sesja ? 'Mamy Twoją propozycję. Termin będzie zarezerwowany, gdy potwierdzimy go mailem.' : 'Wiadomość dotarła. Odpiszemy na podany adres.');
