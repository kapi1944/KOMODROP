<?php
/* Ustawienia formularza i kalendarza. To jedyny plik, który trzeba uzupełnić po wgraniu na hosting. */
return [
    // Formularz działa dopiero po wpisaniu tych danych, bo muszą się znaleźć w polityce prywatności.
    'administrator' => '',          // imię i nazwisko osoby, która odpowiada za dane klientów
    'adres'         => '',          // miejscowość albo adres do korespondencji

    'email'   => 'kontakt@komodrop.pl',      // tu przychodzą zgłoszenia, z tego adresu wychodzą odpowiedzi
    'strona'  => 'https://studio.komodrop.pl', // adres tej strony, bez ukośnika na końcu

    'strona_webs' => 'https://webs.komodrop.pl', // stąd przychodzą prośby o rozmowę do tego samego kalendarza

    // Godziny, o których można zacząć. 1 = poniedziałek, 7 = niedziela. Pusta lista [] oznacza dzień wolny.
    // Wspólne dla sesji w studiu, rozmów online i konsultacji.
    'godziny' => array_fill(1, 5, range(17, 22)) + array_fill(6, 2, range(10, 22)),
    'koniec' => 23,                 // o tej godzinie kończy się ostatni blok
    'dni_naprzod' => 60,            // jak daleko w przód można wybrać termin

    'stawka' => 80,                 // cena za godzinę nagrania
    'blok_do' => 6,                 // najdłuższa sesja w godzinach
    'rabaty' => [3 => 10, 4 => 10, 5 => 15, 6 => 15], // liczba godzin w jednym dniu => rabat w procentach
    'przerwa_od' => 5,              // od tylu godzin jest gratis przerwa do 30 minut; następny blok zostaje wtedy wolny
    'dni_przechowywania' => 60,     // po tylu dniach pliki i zgłoszenia są usuwane
];
