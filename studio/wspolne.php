<?php
/* Funkcje wspólne dla formularza, kalendarza i strony decyzji. */
declare(strict_types=1);
date_default_timezone_set('Europe/Warsaw');
mb_internal_encoding('UTF-8');
const DANE = __DIR__ . '/dane';
const ROZSZERZENIA = ['wav', 'mp3', 'flac', 'aif', 'aiff', 'm4a', 'ogg', 'zip', 'txt', 'pdf', 'doc', 'docx'];

function ustawienia(): array { static $u; return $u ??= require __DIR__ . '/ustawienia.php'; }
function dziala(): bool { $u = ustawienia(); return trim($u['administrator']) !== '' && trim($u['adres']) !== '' && is_writable(DANE); }
function h(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE); }

/* Dane leżą w plikach .php z blokadą w pierwszej linii, więc nie da się ich odczytać z przeglądarki. */
function czytaj(string $nazwa): array {
    $p = DANE . "/$nazwa.php";
    if (!is_file($p)) return [];
    return json_decode(substr((string) file_get_contents($p), strlen("<?php exit; ?>\n")), true) ?: [];
}
function zapisz(string $nazwa, array $dane): void {
    $p = DANE . "/$nazwa.php"; $t = $p . '.' . bin2hex(random_bytes(4));
    if (file_put_contents($t, "<?php exit; ?>\n" . json_encode($dane, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)) === false || !rename($t, $p)) throw new RuntimeException('Brak zapisu danych');
}
/* Zmiany wykonywane pojedynczo, żeby dwie osoby nie zajęły tej samej godziny. */
function zBlokada(callable $f) {
    $b = fopen(DANE . '/blokada', 'c'); flock($b, LOCK_EX);
    try { return $f(); } finally { flock($b, LOCK_UN); fclose($b); }
}
function klucz(string $co): string {
    $s = czytaj('sekret')['s'] ?? null;
    if (!$s) $s = zBlokada(function () { $s = czytaj('sekret')['s'] ?? bin2hex(random_bytes(32)); zapisz('sekret', ['s' => $s]); return $s; });
    return hash_hmac('sha256', $co, $s);
}
function adresDecyzji(string $a, string $id = ''): string {
    return ustawienia()['strona'] . '/decyzja.php?' . http_build_query(['a' => $a, 'id' => $id, 'k' => klucz("$a|$id")]);
}

function bajty(string $v): int {
    $n = (int) $v;
    return match (strtolower(substr(trim($v), -1))) { 'g' => $n << 30, 'm' => $n << 20, 'k' => $n << 10, default => $n };
}
function limitPliku(): int {
    $p = bajty((string) ini_get('post_max_size')); $u = bajty((string) ini_get('upload_max_filesize'));
    return $p > 0 ? min($u, max(0, $p - (1 << 20))) : $u;
}

/* Zajęte godziny: [ 'RRRR-MM-DD' => [17, 18] ]. Potwierdzone sesje i dni zablokowane ręcznie. */
function zajete(): array {
    $t = czytaj('terminy'); $z = [];
    foreach ($t['sesje'] ?? [] as $s) for ($i = 0; $i < $s['ile']; $i++) $z[$s['data']][] = $s['godzina'] + $i;
    foreach ($t['dni'] ?? [] as $d) $z[$d] = range(0, 29);
    return $z;
}
function wolny(string $data, int $godzina, int $ile): bool {
    $d = DateTimeImmutable::createFromFormat('!Y-m-d', $data); $u = ustawienia();
    if (!$d || $d->format('Y-m-d') !== $data) return false;
    $dzis = new DateTimeImmutable('today');
    if ($d <= $dzis || $d > $dzis->modify("+{$u['dni_naprzod']} days")) return false;
    if (!in_array($godzina, $u['godziny'][(int) $d->format('N')] ?? [], true)) return false;
    return !array_intersect(range($godzina, $godzina + $ile - 1), zajete()[$data] ?? []);
}
function dataSlownie(string $data): string {
    $d = new DateTimeImmutable($data);
    $dni = ['', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota', 'niedziela'];
    $m = ['', 'stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
    return $dni[(int) $d->format('N')] . ', ' . $d->format('j') . ' ' . $m[(int) $d->format('n')] . ' ' . $d->format('Y');
}
function godzin(int $n): string { return $n === 1 ? '1 godzina' : ($n < 5 ? "$n godziny" : "$n godzin"); }

function wyslijMail(string $do, string $temat, string $tresc, string $odpowiedz = ''): bool {
    $u = ustawienia(); $czysty = fn(string $s) => preg_replace('/[\r\n]+/', ' ', $s);
    $n = ['From' => mb_encode_mimeheader('Komodrop Studio') . " <{$u['email']}>", 'MIME-Version' => '1.0', 'Content-Type' => 'text/plain; charset=UTF-8', 'Content-Transfer-Encoding' => 'base64'];
    if ($odpowiedz !== '') $n['Reply-To'] = $czysty($odpowiedz);
    return mail($czysty($do), mb_encode_mimeheader($czysty($temat)), chunk_split(base64_encode($tresc)), $n, '-f' . $u['email']);
}

function sprzataj(): void {
    $granica = time() - ustawienia()['dni_przechowywania'] * 86400;
    foreach (array_merge(glob(DANE . '/pliki/*') ?: [], glob(DANE . '/zgloszenie-*.php') ?: []) as $p) if (is_file($p) && filemtime($p) < $granica) unlink($p);
}
