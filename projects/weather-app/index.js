
const weatherDataEl = document.getElementById("weather-data");
const cityInputEl = document.getElementById("city-input");
const formEl = document.querySelector("form");

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  const cityValue = cityInputEl.value.trim();
  getWeatherData(cityValue);
});

function getWeatherInfo(code) {
  if (code === 0) return ["Clear sky", "☀️"];
  if (code === 1) return ["Mainly clear", "🌤️"];
  if (code === 2) return ["Partly cloudy", "⛅"];
  if (code === 3) return ["Overcast", "☁️"];
  if ([45, 48].includes(code)) return ["Fog", "🌫️"];
  if ([51, 53, 55, 56, 57].includes(code))
    return ["Drizzle", "🌦️"];
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code))
    return ["Rain", "🌧️"];
  if ([71, 73, 75, 77, 85, 86].includes(code))
    return ["Snow", "❄️"];
  if ([95, 96, 99].includes(code))
    return ["Thunderstorm", "⛈️"];

  return ["Unknown weather condition", "🌡️"];
}

function showError(message) {
  weatherDataEl.querySelector(".icon").textContent = "";
  weatherDataEl.querySelector(".temperature").textContent = "";
  weatherDataEl.querySelector(".description").textContent = message;
  weatherDataEl.querySelector(".details").innerHTML = "";
}

async function getWeatherData(cityValue) {
  if (!cityValue) {
    showError("Please enter a city name");
    return;
  }

  try {
    // Convert the city name into geographic coordinates.
    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityValue)}&count=1&language=en&format=json`
    );

    if (!geoResponse.ok) {
      throw new Error("Geocoding request failed");
    }

    const geoData = await geoResponse.json();

    if (!geoData.results?.length) {
      showError("City not found. Please enter a valid city name.");
      return;
    }

    const { latitude, longitude } = geoData.results[0];

    // Fetch current weather conditions.
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&wind_speed_unit=ms`
    );

    if (!response.ok) {
      throw new Error("Weather request failed");
    }

    const data = await response.json();
    const current = data.current;

    const temperature = Math.round(current.temperature_2m);

    const [description, icon] = getWeatherInfo(
      current.weather_code
    );

    const details = [
      `Feels like: ${Math.round(current.apparent_temperature)}°C`,
      `Humidity: ${current.relative_humidity_2m}%`,
      `Wind speed: ${current.wind_speed_10m} m/s`,
    ];

    weatherDataEl.querySelector(".icon").textContent = icon;

    weatherDataEl.querySelector(".temperature").textContent =
      `${temperature}°C`;

    weatherDataEl.querySelector(".description").textContent =
      description;

    weatherDataEl.querySelector(".details").innerHTML = details
      .map((detail) => `<div>${detail}</div>`)
      .join("");
  } catch (error) {
    console.error("Weather API error:", error);
    showError("An error happened, please try again later");
  }
}
