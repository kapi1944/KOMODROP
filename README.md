# Grupa Komodrop

Strona komodrop.pl (onepage grupy Komodrop i sześciu projektów) wraz z „Księgą marki grupy Komodrop” pod `/ksiega/`.

Wydanie 2027.4. Strona jest statyczna i publikowana przez GitHub Pages.

## Strony projektów

| Katalog | Strona | Stan |
| --- | --- | --- |
| `studio/` | Komodrop Studio | cennik, kalendarz, formularz z plikami |
| `store/` | Komodrop Store | zapowiedź produktów premium, kreator kabli na zamówienie, podstrona z tapetami |
| `webs/` | Komodrop Webs | przykłady, suwak przed i po, cennik, raty z wykupem |
| `films/` | Komodrop Films | montaż z nagrań klienta |
| `academy/` | Komodrop Academy | w przygotowaniu, kursy produkcji muzycznej |
| `code/` | Komodrop Code | w przygotowaniu |

Każdy katalog zawiera wszystkie swoje zasoby, więc można go wgrać w całości do katalogu subdomeny. Bez PHP wszystkie formularze otwierają pocztę z gotową treścią.

Kalendarz jest wspólny dla sesji w Studio i rozmów o stronach Webs. Formularz i kalendarz potrzebują PHP 8.0 lub nowszego i uzupełnionego na hostingu pliku `studio/ustawienia.php`. Nie dodawaj uzupełnionej wersji do repozytorium. Zgłoszenia trafiają do `studio/dane/`, którego zawartość jest ignorowana przez git.

## Loga

Jedynym źródłem znaków jest `ksiega/zrodla/znaki`. Kopii w stronach nie poprawiaj ręcznie. Po zmianie znaku, kolorów w `tokens.json` albo przebudowie stron uruchom:

```
python3 narzedzia/loga.py
```

Polecenie odświeża stronę główną, księgę, ikony i loga projektów, obrazki podglądu linku, kopie skryptów mrugania oka (`assets/oko.js`) i przewijanych haseł (`assets/slowa.js`) oraz pakiet źródeł. Zmienia też adresy obrazków, żeby telefony nie pokazywały starych wersji. Każdy pull request sprawdza automatycznie, czy loga są zgodne z księgą.
