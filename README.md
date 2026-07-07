# Wykorzystanie zasobów sprzętowych

Repozytorium zawiera rozwiązanie zadania z sekcji #4: Wykorzystanie zasobów sprzętowych.

## Wybrane ćwiczenie

4.1 Pogoda tu i teraz na podstawie lokalizacji telefonu.

## Cel aplikacji

Celem aplikacji jest pobranie aktualnej lokalizacji użytkownika i wyświetlenie pogody dla bieżącego miejsca.

Aplikacja pokazuje:

- aktualną temperaturę,
- prędkość wiatru,
- aktualny opad,
- prognozę godzinową na najbliższe 24 godziny,
- krótki komunikat interpretujący warunki pogodowe.

## Dane z urządzenia

Aplikacja korzysta z lokalizacji urządzenia.

Do pobrania współrzędnych geograficznych wykorzystano bibliotekę expo-location.

Aplikacja obsługuje zgodę użytkownika na dostęp do lokalizacji. Jeżeli użytkownik odmówi dostępu, wyświetlany jest odpowiedni komunikat.

## Wykorzystane API

Aplikacja korzysta z publicznego API Open-Meteo.

Adres API:

https://api.open-meteo.com/v1/forecast

Do API przekazywane są współrzędne latitude i longitude pobrane z urządzenia.

## Wykorzystane biblioteki

- React Native
- Expo
- expo-location
- fetch
- useState
- useEffect
- FlatList
- ActivityIndicator
- StyleSheet

## Przepływ danych w aplikacji

1. Po uruchomieniu aplikacji wywoływana jest funkcja pobierająca pogodę.
2. Aplikacja prosi użytkownika o zgodę na dostęp do lokalizacji.
3. Po uzyskaniu zgody pobierane są współrzędne GPS.
4. Współrzędne są przekazywane do API Open-Meteo.
5. Aplikacja odbiera dane JSON z aktualną pogodą i prognozą godzinową.
6. Dane są zapisywane w stanie komponentu.
7. Interfejs prezentuje aktualną pogodę oraz listę prognozy godzinowej.

## Obsługa stanów

Aplikacja obsługuje:

- stan ładowania danych,
- poprawne pobranie danych,
- błąd pobierania danych,
- odmowę dostępu do lokalizacji,
- brak danych prognozy godzinowej.

## Ograniczenia i problemy

- Dokładność danych zależy od dokładności lokalizacji urządzenia.
- W przeglądarce lokalizacja zależy od ustawień przeglądarki i systemu.
- API pogodowe wymaga dostępu do internetu.
- Dane pogodowe są pobierane z zewnętrznego serwisu, więc aplikacja nie działa w pełni offline.
- Test na telefonie fizycznym może dawać dokładniejszą lokalizację niż test w przeglądarce.

## Uruchomienie projektu

1. Zainstaluj zależności:

   npm install

2. Uruchom aplikację w przeglądarce:

   npm run web

3. Alternatywnie uruchom projekt w Expo Go na telefonie:

   npx expo start
