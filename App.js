import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Location from 'expo-location';

export default function App() {
  const [location, setLocation] = useState(null);
  const [weather, setWeather] = useState(null);
  const [hourlyForecast, setHourlyForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [error, setError] = useState('');
  const [lastUpdate, setLastUpdate] = useState('');

  useEffect(() => {
    loadWeatherForCurrentLocation();
  }, []);

  async function loadWeatherForCurrentLocation() {
    try {
      setLoading(true);
      setError('');
      setPermissionDenied(false);
      setWeather(null);
      setHourlyForecast([]);

      const permission = await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        setPermissionDenied(true);
        setError('Brak zgody na dostęp do lokalizacji.');
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const latitude = currentLocation.coords.latitude;
      const longitude = currentLocation.coords.longitude;

      setLocation({
        latitude,
        longitude,
      });

      const url =
        'https://api.open-meteo.com/v1/forecast' +
        `?latitude=${latitude}` +
        `&longitude=${longitude}` +
        '&current=temperature_2m,wind_speed_10m,precipitation' +
        '&hourly=temperature_2m,precipitation_probability,precipitation' +
        '&forecast_days=2' +
        '&timezone=auto';

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Błąd odpowiedzi serwera: ${response.status}`);
      }

      const data = await response.json();

      if (!data.current || !data.hourly) {
        throw new Error('API nie zwróciło kompletnych danych pogodowych.');
      }

      setWeather({
        temperature: data.current.temperature_2m,
        windSpeed: data.current.wind_speed_10m,
        precipitation: data.current.precipitation,
        temperatureUnit: data.current_units.temperature_2m,
        windUnit: data.current_units.wind_speed_10m,
        precipitationUnit: data.current_units.precipitation,
      });

      const next24Hours = data.hourly.time.slice(0, 24).map((time, index) => ({
        id: `${time}-${index}`,
        time,
        temperature: data.hourly.temperature_2m[index],
        precipitationProbability: data.hourly.precipitation_probability[index],
        precipitation: data.hourly.precipitation[index],
      }));

      setHourlyForecast(next24Hours);
      setLastUpdate(new Date().toLocaleString());
    } catch (err) {
      setError('Nie udało się pobrać danych pogodowych.');
    } finally {
      setLoading(false);
    }
  }

  function getWeatherComment() {
    if (!weather) {
      return '';
    }

    if (weather.precipitation > 0) {
      return 'Aktualnie występują opady. Warto zabrać parasol lub kurtkę.';
    }

    if (weather.windSpeed > 30) {
      return 'Wiatr jest dość silny. Warunki mogą być mniej komfortowe.';
    }

    if (weather.temperature < 5) {
      return 'Jest chłodno. Warto ubrać się cieplej.';
    }

    if (weather.temperature > 25) {
      return 'Jest ciepło. Pamiętaj o nawodnieniu.';
    }

    return 'Warunki pogodowe wyglądają stabilnie.';
  }

  function renderHourlyItem({ item }) {
    const hour = item.time.replace('T', ' ');

    return (
      <View style={styles.hourCard}>
        <Text style={styles.hourTime}>{hour}</Text>
        <Text style={styles.hourText}>Temperatura: {item.temperature} °C</Text>
        <Text style={styles.hourText}>
          Prawdopodobieństwo opadu: {item.precipitationProbability}%
        </Text>
        <Text style={styles.hourText}>Opad: {item.precipitation} mm</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.mainTitle}>Pogoda tu i teraz</Text>
        <Text style={styles.subtitle}>
          Dane pogodowe na podstawie lokalizacji urządzenia
        </Text>

        <View style={styles.infoBox}>
          <Text style={styles.sectionTitle}>Lokalizacja</Text>

          {location ? (
            <>
              <Text style={styles.infoText}>
                Szerokość: {location.latitude.toFixed(5)}
              </Text>
              <Text style={styles.infoText}>
                Długość: {location.longitude.toFixed(5)}
              </Text>
            </>
          ) : (
            <Text style={styles.infoText}>Brak pobranej lokalizacji.</Text>
          )}

          {lastUpdate ? (
            <Text style={styles.lastUpdate}>Ostatnia aktualizacja: {lastUpdate}</Text>
          ) : null}

          <View style={styles.buttonBox}>
            <Button
              title={loading ? 'Pobieranie...' : 'Odśwież pogodę'}
              onPress={loadWeatherForCurrentLocation}
              disabled={loading}
            />
          </View>
        </View>

        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" />
            <Text style={styles.loadingText}>Pobieranie lokalizacji i pogody...</Text>
          </View>
        ) : null}

        {permissionDenied ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorTitle}>Brak zgody na lokalizację</Text>
            <Text style={styles.errorText}>
              Aplikacja potrzebuje dostępu do lokalizacji, aby pobrać pogodę dla
              aktualnego miejsca użytkownika.
            </Text>
          </View>
        ) : null}

        {error && !loading ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorTitle}>Błąd</Text>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {weather && !loading ? (
          <View style={styles.weatherBox}>
            <Text style={styles.sectionTitle}>Aktualna pogoda</Text>

            <View style={styles.weatherRow}>
              <Text style={styles.weatherLabel}>Temperatura</Text>
              <Text style={styles.weatherValue}>
                {weather.temperature} {weather.temperatureUnit}
              </Text>
            </View>

            <View style={styles.weatherRow}>
              <Text style={styles.weatherLabel}>Wiatr</Text>
              <Text style={styles.weatherValue}>
                {weather.windSpeed} {weather.windUnit}
              </Text>
            </View>

            <View style={styles.weatherRow}>
              <Text style={styles.weatherLabel}>Opad</Text>
              <Text style={styles.weatherValue}>
                {weather.precipitation} {weather.precipitationUnit}
              </Text>
            </View>

            <Text style={styles.comment}>{getWeatherComment()}</Text>
          </View>
        ) : null}

        <View style={styles.forecastHeader}>
          <Text style={styles.sectionTitle}>Prognoza godzinowa na 24h</Text>
        </View>

        {hourlyForecast.length === 0 && !loading ? (
          <View style={styles.emptyBox}>
            <Text style={styles.infoText}>Brak danych prognozy godzinowej.</Text>
          </View>
        ) : (
          <FlatList
            data={hourlyForecast}
            keyExtractor={(item) => item.id}
            renderItem={renderHourlyItem}
            contentContainerStyle={styles.listContent}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#edf3f8',
  },
  container: {
    flex: 1,
    padding: 16,
  },
  mainTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 8,
  },
  subtitle: {
    textAlign: 'center',
    color: '#52616b',
    marginTop: 4,
    marginBottom: 14,
  },
  infoBox: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#d2dce5',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 15,
    color: '#263238',
    marginBottom: 4,
  },
  lastUpdate: {
    marginTop: 8,
    color: '#607d8b',
    fontSize: 13,
  },
  buttonBox: {
    marginTop: 10,
  },
  centerBox: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#d2dce5',
  },
  loadingText: {
    marginTop: 10,
    color: '#263238',
  },
  errorBox: {
    backgroundColor: '#fff0f0',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#efb5b5',
  },
  errorTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#9b1c1c',
    marginBottom: 6,
  },
  errorText: {
    color: '#9b1c1c',
    lineHeight: 20,
  },
  weatherBox: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#d2dce5',
  },
  weatherRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#eef2f5',
  },
  weatherLabel: {
    color: '#455a64',
    fontWeight: 'bold',
  },
  weatherValue: {
    color: '#102027',
    fontWeight: 'bold',
  },
  comment: {
    marginTop: 12,
    backgroundColor: '#eef7ff',
    borderRadius: 10,
    padding: 10,
    color: '#17415f',
    lineHeight: 20,
  },
  forecastHeader: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#d2dce5',
  },
  emptyBox: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#d2dce5',
  },
  listContent: {
    paddingBottom: 30,
  },
  hourCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#d2dce5',
  },
  hourTime: {
    fontWeight: 'bold',
    marginBottom: 6,
    color: '#102027',
  },
  hourText: {
    color: '#37474f',
    marginBottom: 3,
  },
});