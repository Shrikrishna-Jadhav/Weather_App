const API_KEY = "e3843b7e0843cf37c03763b74005d22f";

const popularCities = [
  "Mumbai","Delhi","Pune","Bangalore","Chennai",
  "Hyderabad","Kolkata","Jaipur","Indore","Nagpur"
];

const popularContainer = document.getElementById("popularCities");
const searchContainer = document.getElementById("searchResult");
const recentContainer = document.getElementById("recentCities");
const fxLayer = document.getElementById("fxLayer");

let recentCities = [];

// Set a sane default theme on first load
document.body.dataset.theme = "default";
document.body.dataset.fx = "";

// Weather icon mapping
const weatherIcons = {
  humidity: '<i class="fas fa-tint"></i>',
  wind: '<i class="fas fa-wind"></i>',
  pressure: '<i class="fas fa-compress-arrows-alt"></i>',
  visibility: '<i class="fas fa-eye"></i>',
  tempMin: '<i class="fas fa-thermometer-half"></i>',
  tempMax: '<i class="fas fa-thermometer-full"></i>',
  sunrise: '<i class="fas fa-sun"></i>',
  sunset: '<i class="fas fa-moon"></i>',
  feelsLike: '<i class="fas fa-temperature-high"></i>'
};

/* Load popular cities */
popularCities.forEach(city => loadCity(city, popularContainer));

async function loadCity(city, container) {
  try {
    const data = await fetchWeather(city);
    if (data && data.cod === 200) {
      container.appendChild(createCard(data));
    }
  } catch (error) {
    console.error(`Error loading ${city}:`, error);
  }
}

async function fetchWeather(city) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
    );
    return await res.json();
  } catch (error) {
    console.error('Fetch error:', error);
    return null;
  }
}

function createCard(data) {
  const card = document.createElement("div");
  card.className = "weather-card";

  const weather = data.weather[0].main;
  const icon = data.weather[0].icon;
  const temp = data.main?.temp;

  card.innerHTML = `
    <h3>${data.name}</h3>
    <div class="weather-icon-wrapper">
      <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${data.weather[0].description}">
    </div>
    <div class="temp">${Math.round(data.main.temp)}°C</div>
    <div class="desc">${data.weather[0].description}</div>
    <div class="details">
      <div>
        ${weatherIcons.humidity}
        <p>Humidity</p>
        <b>${data.main.humidity}%</b>
      </div>
      <div>
        ${weatherIcons.wind}
        <p>Wind</p>
        <b>${data.wind.speed} m/s</b>
      </div>
      <div>
        ${weatherIcons.pressure}
        <p>Pressure</p>
        <b>${data.main.pressure} hPa</b>
      </div>
    </div>
  `;

  card.addEventListener("click", () => {
    applyThemeFromWeather(weather, temp);
    // Add click animation
    card.style.transform = 'scale(0.98)';
    setTimeout(() => {
      card.style.transform = '';
    }, 200);
  });

  return card;
}

async function searchCity() {
  const city = document.getElementById("cityInput").value.trim();
  if (!city) {
    showNotification("Please enter a city name", "error");
    return;
  }

  // Show loading state
  searchContainer.innerHTML = '<div class="loading">Loading weather data...</div>';
  
  try {
    const data = await fetchWeather(city);
    if (!data || data.cod !== 200) {
      searchContainer.innerHTML = '<div class="error-message">City not found. Please try again.</div>';
      showNotification("City not found", "error");
      return;
    }

    searchContainer.innerHTML = "";
    searchContainer.appendChild(createSearchCard(data));
    addRecent(data);
    showNotification(`Weather loaded for ${data.name}`, "success");
  } catch (error) {
    searchContainer.innerHTML = '<div class="error-message">Error fetching weather data. Please try again.</div>';
    showNotification("Error loading weather", "error");
  }
}

function createSearchCard(data) {
  const card = document.createElement("div");
  card.className = "search-weather-card";

  const weather = data.weather[0].main;
  const icon = data.weather[0].icon;
  const temp = data.main?.temp;

  const sunrise = new Date(data.sys.sunrise * 1000).toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
  const sunset = new Date(data.sys.sunset * 1000).toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });

  card.innerHTML = `
    <div class="search-left">
      <h2>${data.name}, ${data.sys.country}</h2>
      <div class="big-temp">${Math.round(data.main.temp)}°C</div>
      <p class="desc">${data.weather[0].description}</p>
      <p>${weatherIcons.feelsLike} Feels like ${Math.round(data.main.feels_like)}°C</p>

      <div class="extra-info">
        <div class="info-box">
          ${weatherIcons.tempMin}
          <p>Min</p>
          <b>${Math.round(data.main.temp_min)}°C</b>
        </div>
        <div class="info-box">
          ${weatherIcons.tempMax}
          <p>Max</p>
          <b>${Math.round(data.main.temp_max)}°C</b>
        </div>
        <div class="info-box">
          ${weatherIcons.humidity}
          <p>Humidity</p>
          <b>${data.main.humidity}%</b>
        </div>
        <div class="info-box">
          ${weatherIcons.wind}
          <p>Wind</p>
          <b>${data.wind.speed} m/s</b>
        </div>
        <div class="info-box">
          ${weatherIcons.pressure}
          <p>Pressure</p>
          <b>${data.main.pressure} hPa</b>
        </div>
        <div class="info-box">
          ${weatherIcons.visibility}
          <p>Visibility</p>
          <b>${(data.visibility / 1000).toFixed(1)} km</b>
        </div>
      </div>

      <div class="sun-time">
        <span>${weatherIcons.sunrise} Sunrise: ${sunrise}</span>
        <span>${weatherIcons.sunset} Sunset: ${sunset}</span>
      </div>
    </div>

    <div class="search-right">
      <img src="https://openweathermap.org/img/wn/${icon}@4x.png" alt="${data.weather[0].description}">
    </div>
  `;

  card.addEventListener("click", () => {
    applyThemeFromWeather(weather, temp);
    // Add click animation
    card.style.transform = 'scale(0.99)';
    setTimeout(() => {
      card.style.transform = '';
    }, 200);
  });

  return card;
}

/* RECENT */
function addRecent(data) {
  recentCities = recentCities.filter(c => c.name !== data.name);
  recentCities.unshift(data);
  if (recentCities.length > 5) recentCities.pop();

  recentContainer.innerHTML = "";
  recentCities.forEach(c => recentContainer.appendChild(createCard(c)));
}

/* BACKGROUND + FX (theme system) */
function applyThemeFromWeather(weatherMain, tempC) {
  const weather = String(weatherMain || "").toLowerCase();

  // 1) Weather-based theme + FX (highest priority)
  if (weather.includes("thunder")) return setTheme("thunder", "thunder");
  if (weather.includes("snow")) return setTheme("snow", "snow");
  if (weather.includes("rain") || weather.includes("drizzle")) return setTheme("rain", "rain");
  if (weather.includes("mist") || weather.includes("fog") || weather.includes("haze") || weather.includes("smoke")) {
    return setTheme("mist", "mist");
  }
  if (weather.includes("cloud")) return setTheme("clouds", "");
  if (weather.includes("clear")) return setTheme("clear", "sun");

  // 2) Otherwise fall back to temperature-based theme
  setTheme(getTempTheme(tempC), "");
}

function getTempTheme(tempC) {
  const t = Number(tempC);
  if (!Number.isFinite(t)) return "default";
  if (t >= 33) return "temp-hot";
  if (t >= 20) return "temp-warm";
  if (t >= 6) return "temp-cold";
  return "temp-freezing";
}

function setTheme(theme, fx) {
  document.body.dataset.theme = theme || "default";
  document.body.dataset.fx = fx || "";

  // Keep the layer "warm" so first animation frame shows instantly on click
  if (fxLayer) fxLayer.style.transform = "translateZ(0)";
}

/* Notification system */
function showNotification(message, type = "info") {
  // Remove existing notification if any
  const existing = document.querySelector('.notification');
  if (existing) existing.remove();

  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.innerHTML = `
    <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
    <span>${message}</span>
  `;
  
  document.body.appendChild(notification);
  
  // Trigger animation
  setTimeout(() => notification.classList.add('show'), 10);
  
  // Remove after 3 seconds
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Allow Enter key to search
document.getElementById("cityInput").addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    searchCity();
  }
});
