# Komodrop · wydanie 2027

## Znaki

Wybierz folder z kodem marki. KMD oznacza Grupę Komodrop, STU Studio, STO Store, ACA Academy, FIL Films, COD Code, WEB Webs. W każdym są 63 pliki. Logo poziome i pionowe zawiera litery zamienione na krzywe. Żaden SVG nie wymaga instalacji fontu.

Poziom dobieraj według samego sygnetu. Jego siatka ma 100 jednostek. W układzie poziomym całość ma szerokość 365 jednostek, a w pionowym 220. Dla logo poziomego szerokiego na 146 px sam sygnet ma 40 px, więc wybierz M. L obowiązuje od 32 px, M od 25 do 31 px, S do 24 px. Blik jest na każdym poziomie.

Pliki mają przezroczyste tło zewnętrzne. Wariant podstawowy kładź na kolorze tła marki. Trzy wersje tła mają własne pliki: ciemne-tlo na główne tło, jasniejsze-tlo na jaśniejszy kolor projektu, jasne-tlo na najjaśniejszy kolor palety. Kolory teł są w tokens.json (marki, tla). Nie zmieniaj koloru oka: złoto zawsze styka się z ciemnym kolorem. Kontur kładź na najjaśniejszym kolorze palety. W wersjach jednobarwnych źrenicę tworzy wybranie, przez które widać materiał. Jasne lub ciemne podłoże dobierz zgodnie z kartą znaku. Przy produkcji nie dodawaj obrysu ani efektów. Zachowaj wokół znaku wolne pole równe 30% szerokości siatki sygnetu.

## Wzory

Wybierz kod w pliku indeks.csv. Wersja A ma ciemne tło, B jasne, C tło w kolorze akcentu. Każdy wariant ma trzy kolory łącznie z tłem. Jeden element wyróżnia się w każdym powtórzeniu. W B i C jest ciemny. Poszczególnych wariantów kolorystycznych nie liczymy jako nowych motywów.

Krawędzią kafelka jest obszar strony SVG. Powtarzaj całą stronę bez odstępu, obrotu i odbicia. Nie dopasowuj obszaru roboczego do zaznaczenia. Przechodzące przez krawędź elementy są powielane poza obszarem roboczym. W programach do składu importuj stronę z zachowaniem przycięcia. Przy osadzaniu na stronie WWW korzystaj z osobnych plików SVG. Dla wklejanych bezpośrednio fragmentów XML nadaj unikatowe identyfikatory elementom i ich odwołaniom.

Rozmiar w milimetrach jest zapisany w SVG. Rozmiar w pikselach to zalecany bok na stronie, niezależny od rozdzielczości drukarki. Na makietach podano liczbę powtórzeń w poziomie i sugerowany bok. Przed produkcją dopasuj te wartości do wykrojnika i sprawdź próbę w skali 1:1.

Pliki z końcówką „haft” mają bok 120 mm i uproszczony rysunek. Są wzorcami do przygotowania programu hafciarskiego. Wykonawca dobiera rodzaj ściegu, gęstość, podkład i kompensację. Sprawdź najwęższe detale i prześwity na materiale. Docelowe minimum wynosi 1,5 mm dla haftu i 0,5 mm dla linii w druku. Przy grawerze zastąp akcent wybraniem. Unikaj kładzenia tekstu i logo na wzorze.

## Parametry i kontrola

- tokens.json zawiera parametry znaku, palety, typografię, przyciski, ruch, rozmiary kafelków i przybliżenia drukarskie.
- indeks.csv łączy kody 84 motywów ze stronami katalogu. Zawiera też zastosowania i proponowaną skalę produktów.
- kontrast.csv zawiera unikatowe pary z obu publikacji. Wzór obliczeń podaje W3C w WCAG 2.2, https://www.w3.org/TR/WCAG22/#dfn-relative-luminance oraz https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio
- druk.csv zawiera barwy wejściowe sRGB i orientacyjne odpowiedniki CMYK w profilu Artifex CMYK SWOP. Pantone PC to najmniejsza odległość CIE76 do symulacji procesowych z tabeli spotcolorpantone.tex, po przeliczeniu ich do Lab. Wyniki służą do wyboru próbek. W druku docelowym użyj profilu drukarni i fizycznego wzornika. Zwróć szczególną uwagę na ciemne tła i fiolet Webs.
- Pliki CSV mają kodowanie UTF-8 i separator średnikowy. Układ tabel pokazuje kolejność wartości.

## Kroje

Dokumenty korzystają z pięciu odmian krojów na licencji OFL. Litery użyte w logo są krzywymi. Do dalszej pracy z żywym tekstem można pobrać kroje z poniższych stron.

- https://fonts.google.com/specimen/Bricolage+Grotesque
- https://fonts.google.com/specimen/Instrument+Sans
- https://fonts.google.com/specimen/Instrument+Serif
- https://fonts.google.com/specimen/DM+Mono

## Wydanie 2027.1: co doszło

- tresci.json zawiera teksty marki. Wersja WWW księgi powstaje z tokens.json, tresci.json i tabel CSV, więc zmianę wprowadzasz w pakiecie, a nie na stronie.
- mikrowzory/ zawiera 6 znaków L z fakturą złota. Minimalne szerokości znaku dla każdej techniki są w tokens.json w sekcji mikrowzory. Poniżej progu użyj zwykłego znaku L.
- Minimum dla najmniejszego detalu według techniki jest w tokens.json w sekcji produkcja. Dotyczy elementu i prześwitu.
- druk.csv ma kolumnę „Dopasowanie”. Barwy oznaczone „słaby” dobierz z fizycznego wzornika.
- Pełny wykaz zmian jest w pliku ZMIANY.md.
