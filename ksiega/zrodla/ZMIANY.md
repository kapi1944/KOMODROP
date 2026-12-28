# Komodrop · rejestr zmian

## Wydanie 2027.7 · 27 grudnia 2026

**Obrazki podglądu linku z hasłami projektów (decyzja właściciela, 28 grudnia)**
- Obrazek projektu pokazuje opis oferty, poziomą kreskę w kolorze wyróżnienia i hasło statyczne. Teksty są w tresci.json (galezie → podglad): „*słowo*” ma kolor projektu, „_słowo_” złoto oka #E8B84A. W adresie kolor wyróżnienia ma tylko nazwa przed pierwszą kropką.
- Studio ma na obrazku ciemną zieleń #263612 zamiast szałwii.
- Hasło statyczne Studia: „Niech Twój dźwięk nabierze nowego wymiaru.”, Academy: „Naucz się tworzyć. Krok po kroku.” W animacji Academy dalej są: nagrywać, miksować, aranżować.
- Films: pierwsze zmieniające się słowo hasła („Chwila”) jest w złocie oka, drugie („Film”) zostaje w czerwieni #D3202F.
- Nowe opisy ofert projektów (tresci.json → galezie → zakres) i te same teksty w sekcji „Jedna grupa, sześć projektów” na stronie głównej.

**Katalog wzorów: opisy w kolorach projektów (decyzja właściciela, 28 grudnia)**
- Pole z opisem pod wzorem i okno powiększenia mają kolory palety swojego projektu: Komodrop #24361A, Studio #B7CB92, Store #4D2A0E, Academy #142D50, Films #6A040F, Code #35393F, Webs #3F2B61. Przełącznik kolorów strony ich nie zmienia.

**Hero Studia na kolorze Las nocą i hasła projektów (decyzja właściciela, 28 grudnia)**
- Pierwszy ekran Studia, na stronie i w makiecie w rozdziale 09, ma tło #090E01, tekst #E9F0D7, akcent i główny przycisk #E0C16C. W makiecie leży na nim znak w wersji ciemne-tlo. Tłem marki Studio pozostaje szałwia.
- Hasła z przewijanym słowem (tresci.json → galezie → haslo i hasloSlowa): Studio „Niech Twój wokal nabierze nowego wymiaru.”, Webs „Twoja firma zasługuje na dobrą stronę.”, Academy „Twój pierwszy utwór. Krok po kroku.”, Code „Masz ważniejsze zajęcia niż przepisywanie.”, Store „Zaprojektowane tak, że aż chce się mieć.”, Films „Chwila minie. Film zostanie.” (zmieniają się oba słowa naraz)
- Zmienia się tylko kolor czcionki słowa, bez tła: w Studiu złoto oka #E8B84A, w Films rozjaśniona krew #D3202F (akcent #9A0D1B ma na tle Films tylko 2,29 : 1), w pozostałych projektach akcent marki. Hasło zajmuje 2 wiersze, na telefonie najwyżej 3. W druku i przy ograniczonym ruchu zostaje pierwsze słowo z listy. Dotychczasowy nagłówek opisowy stoi nad hasłem.
- Nowe hasło grupy zamiast „Wsłuchani w Twój głos.”: „Masz pomysł na film? My mamy do tego oko.” (hero strony głównej), „Pomysł na film? Mamy do tego oko.” (okładka księgi), „Twój pomysł zasługuje na film.” (sekcja projektów). Wersja bez ruchu, do druku i podglądu linku: „Masz pomysł? My mamy do tego oko.” Słowo ma kolor swojego projektu, a „oko” złoto #E8B84A, także w wersji bez ruchu. Mikrodruk w motywach wzorów zachowuje dawne hasło.

**Trzy wersje tła dla każdego znaku (decyzja właściciela)**
- Każdy z siedmiu znaków ma trzy zatwierdzone wersje na kolorach własnej palety: główne tło, jaśniejszy kolor projektu i najjaśniejszy kolor palety. Kolory są w tokens.json (marki, tla).
- Nowe pliki: ciemne-tlo i jasniejsze-tlo we wszystkich poziomach i układach. Plik jasne-tlo ma nowe kolory. Razem 63 pliki na markę zamiast 45.
- Oko jest złote (#E8B84A) na każdym tle i zawsze styka się z ciemnym kolorem. Komodrop, Code i Webs mają na jasnych tłach ciemną obwódkę w obrysie oka, a Studio na ciemnym tle ma obwódkę #090E01.
- Store na brązie ma złotą ramkę wokół torby, także w wariancie podstawowym.
- Films na krwistej czerwieni: rama #400404, źrenica #1C0405.
- Wariant podstawowy zostaje na kolorze tła marki. W Studio jest to szałwia, więc podstawowy jest tam taki sam jak jasniejsze-tlo.

**Grubsze fale w znaku grupy (decyzja właściciela)**
- Poziomy L i M: kreska 5,8 j. zamiast 4,7 j., we wszystkich wariantach i w mikrowzorach. Poziom S bez zmian (7 j.).
- Fale wewnętrzne: promień 37,5 zamiast 38,5, kąty bez zmian. Oko, źrenica i blik bez zmian.
- PDF-y księgi i katalogu mają jeszcze poprzednią kreskę.

## Wydanie 2027.6 · 25 grudnia 2026

**Studio i Store jak na obrazkach podglądu linku (decyzja właściciela)**
- Studio ma jasne tło: szałwia #B7CB92. Znak (słuchawki, pierścień, źrenica) #263612, złote koło oka #E8B84A, blik #E9F0D7. Napis KOMODROP #263612, podpis STUDIO #3F5424.
- Nowe role palety Studio: tło #B7CB92, powierzchnia #E9F0D7, linia #859C60, drugi akcent #3F5424, tekst #263612, akcent #E0C16C. Dawne tło #090E01 zostaje jako tło wzorów (tokens → kolory.tloWzoru). Przycisk na jasnym tle: pole #263612, napis #E9F0D7.
- Store ma tło w ciemnym brązie #4D2A0E. Torba #172318, złoty uchwyt i koło oka #E8B84A, blik #F2EFE4.
- Nowe role palety Store: tło #4D2A0E, powierzchnia #172318, linia #916425, drugi akcent #9EB393, tekst #F2EFE4, akcent #E8B84A. Wzór A: tło #4D2A0E, rysunek #916425, akcent #E8B84A (także haft).
- Torba na brązie ma kontrast 1,28 : 1, a linia wzoru Store A 2,45 : 1: oznaczone w kontrast.csv jako ozdobne. Dlatego znak Store najlepiej kłaść na złotym kaflu, jak w obrazku podglądu.
- Karty znaku w księdze: wariant „na jasnym” leży na najjaśniejszym kolorze palety, „mono jasny” na najciemniejszym.

## Wydanie 2027.5 · 22 grudnia 2026

**Nowe barwy w paletach (decyzja właściciela)**
- Kolory użyte w obrazkach podglądu linku stały się barwami marki zamiast wyjątków spoza palet.
- Złoto oka #E8B84A (tokens → kolory.zlotoOka) w paletach Studio, Academy, Films, Code i Webs. Komodrop i Store miały je już jako akcent.
- Studio: szałwia #B7CB92 (jasne tło) i ciemna szałwia #3F5424 (napis na szałwii).
- Store: ciemny brąz #4D2A0E (podłoże) i jasny brąz #916425 (wzór na brązie).
- druk.csv, kontrast.csv i tokens.json → druk przeliczone tą samą metodą (Artifex CMYK SWOP, Pantone PC, CIE76).

**Films w krwistej palecie (decyzja właściciela)**
- Nowa paleta: tło #1C0405 (zamiast czerni), powierzchnia #400404, linia #6A040F, drugi akcent #E88A86, tekst #FCE8E6 (zamiast bieli), akcent #9A0D1B. Films nie ma już jasnego tła.
- Znak: rama #9A0D1B, złote koło oka, źrenica #6A040F, blik #FCE8E6. Napis FILMS #FCE8E6, podpis #E88A86.
- Wzory: A tło #400404, rysunek #9A0D1B, akcent #E88A86; B tło #FCE8E6, rysunek #9A0D1B, akcent #1C0405; C tło #E88A86, rysunek #6A040F, akcent #1C0405. Haft jak A.
- Rama znaku (2,29 : 1) i rysunek wzoru A (1,98 : 1) są poniżej progu 3 : 1 dla grafiki. To wybór estetyczny: traktuj je jako ozdobę, nie nośnik informacji.

**Poprawki oka w znakach projektów (decyzja właściciela)**
- Wariant podstawowy: złote koło oka w Studio, Academy, Films, Code i Webs. Academy: źrenica granatowa, blik błękitny. Webs: blik w kolorze akcentu.
- Store: całe oko na torbie większe o 32% (wszystkie poziomy i warianty).
- Academy: otwór oka domknięty od dołu, oko mniejsze (×0,83) i wyśrodkowane, z równymi odstępami od krawędzi otoku (wszystkie poziomy i warianty).
- Generator: narzedzia/ramy_gpt.py (SKALA_OKA, ZLOTE_OKO). tokens.json → geometria.okoGalezi ma nowe środki i promienie Store i Academy.

## Wydanie 2027.4 · 20 grudnia 2026

**Nazwy projektów (decyzja właściciela)**
- Projekt Web nazywa się teraz **Webs** (Komodrop Webs). Pozostałe nazwy zostają: Studio, Store, Academy, Films, Code.
- Napis WEBS w logo poziomym i pionowym (poziomy L, M, S, wszystkie warianty) złożono krojem Bricolage Grotesque (optyczny rozmiar 12), tym samym stopniem i światłem co dawny napis WEB; litery W, E, B są w tym samym miejscu. W logo pionowym napis jest wyśrodkowany. Sygnety bez zmian.
- Kod WEB w nazwach plików i kluczach (tokens.json, wzory WEB-01…) zostaje bez zmian.
- Films obejmuje wszystkie realizacje filmowe, nie tylko teledyski: zakres „Realizacje filmowe, teledyski i montaż”.
- PDF-y Księgi 2027 i Katalogu 84 mają jeszcze dawne nazwy.

## Wydanie 2027.3 · 19 grudnia 2026

**Nazewnictwo (decyzja właściciela)**
- Poziom I to „Grupa Komodrop” (w odmianie: grupy Komodrop). Zastępuje „markę główną”.
- Poziom II to „projekty”: projekt Studio, projekt Store, projekt Academy, projekt Films, projekt Code, projekt Web. Zastępuje „gałęzie” i „specjalizacje”.
- Pełne nazwy projektów się nie zmieniają: Komodrop Studio, Komodrop Store itd. Logotypy i pliki znaków bez zmian.
- Księga ma tytuł „Księga marki grupy Komodrop” i jest podstroną komodrop.pl/ksiega/.
- Klucze techniczne w plikach (galezie, okoGalezi, kody KMD, STU…) zostają bez zmian, żeby nie psuć narzędzi. Wzór COD-08 „Gałęzie” dotyczy gałęzi w kodzie i zachowuje nazwę.
- Wpisy niżej to historia i używają dawnych nazw.

**Blik na każdym poziomie (decyzja właściciela)**
- Blik jest w poziomach M i S wszystkich siedmiu znaków (210 plików), w tym samym miejscu, rozmiarze i kolorze co w L. tokens.json → geometria.poziomyPx: blik true dla L, M i S.
- Znaki projektów w M i S są teraz identyczne z L. Znak grupy w M i S ma blik i swoje fale (M: zewnętrzne, S: jedna gruba).

**Films w odwróconych kolorach (decyzja właściciela)**
- Znak Films jest krwistoczerwony (#4D0000) na kremowym tle (#FFF4EA). Nowe role palety: tło #FFF4EA, powierzchnia #FFE4D7, linia #DF8574, drugi akcent #9C3835, tekst #6A171B, akcent #4D0000. Barwy są te same co wcześniej, zmieniły się tylko role (druk.csv, kontrast.csv).
- Przycisk Films na stronach: pole #4D0000, napis #FFF4EA. Wzory Films bez zmian.

**Blik w najjaśniejszym kolorze palety (decyzja właściciela)**
- Blik ma najjaśniejszy kolor palety projektu, nigdy czystą biel: tokens.json → marki.*.kolory.blik. Dotyczy wariantów podstawowych; w Studio, Store, Academy i Films blik był dotąd ciemny.
- Wyjątek: wariant jasne-tlo z jasną źrenicą (Komodrop, Code, Web) zachowuje ciemny blik, bo jasny zniknąłby na źrenicy. Warianty mono i kontur są jednobarwne.
- ramy_gpt.py rysuje blik na każdym poziomie i bierze kolor z kolory.blik.

## Wydanie 2027.2 · 19 grudnia 2026

**Rodzina znaków**
- Znaki gałęzi STU, STO, ACA, FIL, COD i WEB pochodzą z projektu GPT z 19.12.2026. Rysunek, proporcje i kolory zostały wiernie zwektoryzowane (narzedzia/gpt/trace.py), w tym pierścień wokół oka w Studio i zielony kolor Studio (drugi akcent #859C60, także w podpisie STUDIO).
- Zmieniona jest tylko źrenica. W projekcie była pionową kroplą bez bliku, teraz ma kształt wzorca 1.3: kropla obrócona o −30°, skalowana do tęczówki z projektu, z blikiem w L.
- Położenie i promień oka każdej gałęzi zapisano w tokens.json → geometria.okoGalezi.
- Store, Academy i Films mają oko w negatywie: ciemna tęczówka, źrenica w kolorze ramy, ciemny blik.
- Projekt GPT istnieje tylko jako rysunek jednego rozmiaru, więc poziomy M i S gałęzi to ten sam rysunek bez bliku.

**Blik**
- Blik jest zawsze jasny albo ciemny. W wariantach jasne-tlo miał kolor akcentu (np. złoty), teraz ma kolor tła gałęzi (12 plików: KMD, STU, COD, WEB).

**Progi poziomów**
- L od 32 px: dwie fale na stronę i blik (wcześniej od 47 px).
- M 25–31 px: tylko fale zewnętrzne (r 47, ±47°), bez bliku (wcześniej 25–46 px z dwiema falami).
- S do 24 px: bez zmian, jedna gruba fala na stronę.

## Wydanie 2027.1 · 19 grudnia 2026

**Jedno źródło prawdy**
- Księga ma wersję WWW (index.html, katalog.html) generowaną z tego pakietu. Liczby, kolory, kontrasty, nazwy plików i treści pochodzą z tokens.json, tresci.json i plików CSV.
- Nowy plik tresci.json: misja, wartości, hasła, głos marki, opisy gałęzi, zasady wzorów i ruchu.
- Generator sprawdza, czy geometria źrenicy w tokens.json zgadza się z plikiem KMD-L-sygnet-podstawowy.svg.

**Mikrowzory (z dodatku „Ukryte w detalu”)**
- Folder mikrowzory/: 6 plików KMD-L-sygnet-mikrowzor-*.svg. Siatka 0 0 100 100 jak w pozostałych znakach (było -6 -6 112 112). Każdy plik ma tytuł dla czytników ekranu.
- Mikrodruk: żywy tekst z odwołaniem do fontu DM Mono zamieniono na krzywe. Bez tego drukarnia bez fontu podstawiłaby inny krój.
- Progi przeliczone z elementów zmierzonych w plikach (tokens.json → mikrowzory):
  - Mikrodruk hasła: grubość kreski liter to 0,077 j., a nie wysokość wiersza. Minimum w offsecie 130 mm zamiast 31 mm.
  - Raster światła: decyduje prześwit 0,21 j. między największymi kropkami, a nie najmniejsza kropka. Minimum 48 mm zamiast 28 mm.
  - Deszcz źrenic 15 mm (zaokrąglenie w górę z 14,1 mm).
- Kolor faktury #C4922C dopisany do palety marki głównej (rola „faktura”) i do druk.csv. W druku realizuj go lakierem UV, tłoczeniem lub grawerem.
- Bez mikrowzoru: haft, sitodruk na tkaninie, tampodruk, poziomy M i S, favicon i awatar.

**Produkcja**
- tokens.json → produkcja.minimum: jedna tabela minimów według techniki (0,1 / 0,3 / 0,5 / 1,5 mm, 1,5 px). Wcześniej INSTRUKCJA podawała 0,5 mm dla każdej linii w druku, a dodatek 0,3 mm dla sitodruku na tkaninie. Teraz tkaniny 0,5 mm, sitodruk płaski 0,3 mm. Wartość dotyczy elementu i prześwitu.

**Kolor i druk**
- druk.csv: nowa kolumna „Dopasowanie” (bliski ΔE ≤ 5, przybliżony 5–10, słaby > 10) i informacja o barwach z tym samym numerem Pantone (419 PC, Black 3 PC, Black 6 PC, 1817 PC, 528 PC).
- tokens.json → dostepnosc: kolor „linia” (2,3–3,2 : 1 na tle) tylko do ozdobnych podziałów. Obrysy pól i ikony informacyjne rysuj kolorem „drugi akcent”.

**PDF**
- Księga 2027 i Katalog 84: uzupełniony temat, słowa kluczowe i język dokumentu (pl-PL) w metadanych.
- Znane w PDF Księgi 2027 (strony 9, 13–23): etykieta kąta −30° przykrywa opis osi „40” siatki. Wersja WWW ma poprawioną siatkę.

**Archiwum, nie używać do nowych prac**
- Księga 2027 MASTER (wzorzec oka 1.2, logotyp z Jost Bold).
- Atlas 66 (kolory pośrednie spoza palet; kody motywów przeszły do Katalogu 84 bez zmian).
- Księga PRO 16:9 (prezentacja robocza).

## Wydanie 2027
Pierwsze pełne wydanie: wzorzec oka 1.3, 7 znaków × 45 plików, 84 wzory × 4 pliki, tokens.json, indeks.csv, kontrast.csv, druk.csv.
