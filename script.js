const API_KEY = "e3843b7e0843cf37c03763b74005d22f";

const popularCities = [
  "Mumbai","Delhi","Pune","Bangalore","Chennai",
  "Hyderabad","Kolkata","Jaipur","Indore","Nagpur"
];

const popularContainer = document.getElementById("popularCities");
const searchContainer = document.getElementById("searchResult");
const recentContainer = document.getElementById("recentCities");

let recentCities = [];

/* Load popular cities */
popularCities.forEach(city => loadCity(city, popularContainer));

async function loadCity(city, container) {
  const data = await fetchWeather(city);
  if (data) container.appendChild(createCard(data));
}

async function fetchWeather(city) {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
  );
  return await res.json();
}

function createCard(data) {
  const card = document.createElement("div");
  card.className = "weather-card";

  const weather = data.weather[0].main;
  const icon = data.weather[0].icon;

  card.innerHTML = `
    <h3>${data.name}</h3>
    <img src="https://openweathermap.org/img/wn/${icon}@2x.png">
    <div class="temp">${data.main.temp}°C</div>
    <div class="desc">${data.weather[0].description}</div>
    <div class="details">
      <div><p>Humidity</p><b>${data.main.humidity}%</b></div>
      <div><p>Wind</p><b>${data.wind.speed} m/s</b></div>
      <div><p>Pressure</p><b>${data.main.pressure} hPa</b></div>
    </div>
  `;

  card.addEventListener("click", () => {
    changeBackground(weather);
  });

  return card;
}

async function searchCity() {
  const city = document.getElementById("cityInput").value.trim();
  if (!city) return;

  searchContainer.innerHTML = "";
  const data = await fetchWeather(city);
  if (!data || data.cod !== 200) return;

  searchContainer.appendChild(createSearchCard(data));
  addRecent(data);
}
function createSearchCard(data) {
  const card = document.createElement("div");
  card.className = "search-weather-card";

  const weather = data.weather[0].main;
  const icon = data.weather[0].icon;

  const sunrise = new Date(data.sys.sunrise * 1000).toLocaleTimeString();
  const sunset = new Date(data.sys.sunset * 1000).toLocaleTimeString();

  card.innerHTML = `
    <div class="search-left">
      <h2>${data.name}, ${data.sys.country}</h2>
      <div class="big-temp">${data.main.temp}°C</div>
      <p class="desc">${data.weather[0].description}</p>
      <p>Feels like ${data.main.feels_like}°C</p>

      <div class="extra-info">
        <div class="info-box">Min<br><b>${data.main.temp_min}°C</b></div>
        <div class="info-box">Max<br><b>${data.main.temp_max}°C</b></div>
        <div class="info-box">Humidity<br><b>${data.main.humidity}%</b></div>
        <div class="info-box">Wind<br><b>${data.wind.speed} m/s</b></div>
        <div class="info-box">Pressure<br><b>${data.main.pressure} hPa</b></div>
        <div class="info-box">Visibility<br><b>${data.visibility / 1000} km</b></div>
      </div>

      <div class="sun-time">
        🌅 Sunrise: ${sunrise} &nbsp; | &nbsp; 🌇 Sunset: ${sunset}
      </div>
    </div>

    <div class="search-right">
      <img src="https://openweathermap.org/img/wn/${icon}@4x.png">
    </div>
  `;

  card.addEventListener("click", () => {
    changeBackground(weather);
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

/* BACKGROUND CHANGE */
function changeBackground(weather) {
  const body = document.body;

  switch (weather) {
    case "Clear":
      body.style.background = "linear-gradient(135deg,#fbc531,#e1b12c)";
      break;
    case "Clouds":
      body.style.background = "linear-gradient(135deg,#7f8fa6,#718093)";
      break;
    case "Rain":
    case "Drizzle":
      body.style.background = "linear-gradient(135deg,#2f3640,#353b48)";
      break;
    case "Snow":
      body.style.background = "linear-gradient(135deg,#dcdde1,#f5f6fa)";
      break;
    default:
      body.style.background = "linear-gradient(135deg,#1e272e,#485460)";
  }
}
