<?php
/* Ustawienia formularza i kalendarza. To jedyny plik, który trzeba uzupełnić po wgraniu na hosting. */
return [
    // Formularz działa dopiero po wpisaniu tych danych, bo muszą się znaleźć w polityce prywatności.
    'administrator' => '',          // imię i nazwisko osoby, która odpowiada za dane klientów
    'adres'         => '',          // miejscowość albo adres do korespondencji

    'email'   => 'kontakt@komodrop.pl',      // tu przychodzą zgłoszenia, z tego adresu wychodzą odpowiedzi
    'strona'  => 'https://studio.komodrop.pl', // adres tej strony, bez ukośnika na końcu

    // Godziny rozpoczęcia sesji przepisane z formularza na poprzedniej stronie.
    // Klucz to dzień tygodnia: 1 = poniedziałek, 7 = niedziela. Pusta lista oznacza dzień bez sesji.
    'godziny' => array_fill(1, 7, [17, 18, 19, 20, 21]),
    'dni_naprzod' => 60,            // jak daleko w przód można wybrać termin

    'stawka' => 80,                 // cena za godzinę nagrania
    'blok_od' => 3, 'blok_do' => 6, // długość bloku ze zniżką
    'dni_przechowywania' => 60,     // po tylu dniach pliki i zgłoszenia są usuwane
];
