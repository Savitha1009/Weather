/* ==========================================================================
   SKYLINE WEATHER APPLICATION LOGIC
   Features: Debounced Geocoding Autocomplete, Async/Await Fetch Operations,
             Robust Error & Offline Handling, LocalStorage History Cache,
             Dynamic SVGs, and Responsive Theme Shifting.
   ========================================================================== */

// 1. Weather Interpretations (WMO Code Mapping)
const WEATHER_CODES = {
  0: { label: "Clear sky", theme: "sunny", icon: "clear-day" },
  1: { label: "Mainly clear", theme: "sunny", icon: "clear-day" },
  2: { label: "Partly cloudy", theme: "cloudy", icon: "cloudy" },
  3: { label: "Overcast", theme: "cloudy", icon: "cloudy" },
  45: { label: "Foggy", theme: "cloudy", icon: "fog" },
  48: { label: "Depositing rime fog", theme: "cloudy", icon: "fog" },
  51: { label: "Light drizzle", theme: "rainy", icon: "rain" },
  53: { label: "Moderate drizzle", theme: "rainy", icon: "rain" },
  55: { label: "Dense drizzle", theme: "rainy", icon: "rain" },
  56: { label: "Light freezing drizzle", theme: "snowy", icon: "snow" },
  57: { label: "Dense freezing drizzle", theme: "snowy", icon: "snow" },
  61: { label: "Slight rain", theme: "rainy", icon: "rain" },
  63: { label: "Moderate rain", theme: "rainy", icon: "rain" },
  65: { label: "Heavy rain", theme: "rainy", icon: "rain" },
  66: { label: "Light freezing rain", theme: "snowy", icon: "snow" },
  67: { label: "Heavy freezing rain", theme: "snowy", icon: "snow" },
  71: { label: "Slight snowfall", theme: "snowy", icon: "snow" },
  73: { label: "Moderate snowfall", theme: "snowy", icon: "snow" },
  75: { label: "Heavy snowfall", theme: "snowy", icon: "snow" },
  77: { label: "Snow grains", theme: "snowy", icon: "snow" },
  80: { label: "Slight rain showers", theme: "rainy", icon: "rain" },
  81: { label: "Moderate rain showers", theme: "rainy", icon: "rain" },
  82: { label: "Violent rain showers", theme: "rainy", icon: "rain" },
  85: { label: "Slight snow showers", theme: "snowy", icon: "snow" },
  86: { label: "Heavy snow showers", theme: "snowy", icon: "snow" },
  95: { label: "Thunderstorm", theme: "rainy", icon: "thunderstorm" },
  96: { label: "Thunderstorm with slight hail", theme: "rainy", icon: "thunderstorm" },
  99: { label: "Thunderstorm with heavy hail", theme: "rainy", icon: "thunderstorm" }
};

// 2. SVG Icon Library Definitions
const SVG_ICONS = {
  "clear-day": `
    <svg class="weather-svg" viewBox="0 0 64 64" width="100%" height="100%">
      <g class="animate-spin-slow">
        <circle cx="32" cy="32" r="12" fill="#ffa000" stroke="#ffb300" stroke-width="2"/>
        <path d="M32 8 v4 M32 48 v4 M8 32 h4 M48 32 h4 M15.5 15.5 l3 3 M45.5 45.5 l3 3 M15.5 48.5 l3-3 M45.5 18.5 l3-3" stroke="#ffb300" stroke-width="3" stroke-linecap="round"/>
      </g>
    </svg>`,
  "clear-night": `
    <svg class="weather-svg" viewBox="0 0 64 64" width="100%" height="100%">
      <path d="M40 38a16 16 0 1 1-16-16 1 1 0 0 0 1-1 12 12 0 1 0 16 16 1 1 0 0 0-1 1z" fill="#7c3aed" stroke="#8b5cf6" stroke-width="2"/>
      <circle cx="48" cy="18" r="1.5" fill="#fff" opacity="0.8"/>
      <circle cx="16" cy="12" r="1" fill="#fff" opacity="0.6"/>
      <circle cx="28" cy="8" r="1.2" fill="#fff" opacity="0.5"/>
    </svg>`,
  "cloudy": `
    <svg class="weather-svg" viewBox="0 0 64 64" width="100%" height="100%">
      <path class="animate-drift" d="M46 34a10 10 0 0 0-8.8-5.3 12 12 0 1 0-21.7 4.1A8 8 0 0 0 17 48h29a8 8 0 0 0 0-16z" fill="#94a3b8" opacity="0.75"/>
      <path class="animate-drift" style="animation-delay: -3s" d="M38 40a7 7 0 0 0-6.1-3.7A8.4 8.4 0 1 0 16.6 39 5.6 5.6 0 0 0 17 50h21a5.6 5.6 0 0 0 0-10z" fill="#cbd5e1"/>
    </svg>`,
  "rain": `
    <svg class="weather-svg" viewBox="0 0 64 64" width="100%" height="100%">
      <path class="animate-drift" d="M46 30a10 10 0 0 0-8.8-5.3 12 12 0 1 0-21.7 4.1A8 8 0 0 0 17 44h29a8 8 0 0 0 0-16z" fill="#475569"/>
      <path class="animate-rain" d="M22 48v6 M32 50v6 M42 48v6" stroke="#60a5fa" stroke-width="3" stroke-linecap="round" stroke-dasharray="6,6"/>
    </svg>`,
  "snow": `
    <svg class="weather-svg" viewBox="0 0 64 64" width="100%" height="100%">
      <path class="animate-drift" d="M46 30a10 10 0 0 0-8.8-5.3 12 12 0 1 0-21.7 4.1A8 8 0 0 0 17 44h29a8 8 0 0 0 0-16z" fill="#475569"/>
      <g class="animate-snow" stroke="#e2e8f0" stroke-linecap="round" stroke-width="2">
        <line x1="22" y1="48" x2="22" y2="50"/>
        <line x1="21" y1="49" x2="23" y2="49"/>
        <line x1="32" y1="50" x2="32" y2="52"/>
        <line x1="31" y1="51" x2="33" y2="51"/>
        <line x1="42" y1="48" x2="42" y2="50"/>
        <line x1="41" y1="49" x2="43" y2="49"/>
      </g>
    </svg>`,
  "thunderstorm": `
    <svg class="weather-svg" viewBox="0 0 64 64" width="100%" height="100%">
      <path class="animate-drift" d="M46 30a10 10 0 0 0-8.8-5.3 12 12 0 1 0-21.7 4.1A8 8 0 0 0 17 44h29a8 8 0 0 0 0-16z" fill="#334155"/>
      <path class="animate-flash" d="M30 42 l-4 8 h6 l-2 6 l8-10 h-6 z" fill="#fbbf24" stroke="#fbbf24" stroke-width="1"/>
    </svg>`,
  "fog": `
    <svg class="weather-svg" viewBox="0 0 64 64" width="100%" height="100%">
      <path class="animate-drift" d="M46 26a10 10 0 0 0-8.8-5.3 12 12 0 1 0-21.7 4.1A8 8 0 0 0 17 40h29a8 8 0 0 0 0-14z" fill="#94a3b8" opacity="0.6"/>
      <line x1="12" y1="44" x2="52" y2="44" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
      <line x1="16" y1="50" x2="48" y2="50" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
    </g>
    </svg>`
};

// 3. Application State
const state = {
  recentSearches: [],
  currentData: null,
  activeQueryController: null,
  defaultLocation: { name: "London", country: "United Kingdom", latitude: 51.5085, longitude: -0.1257 }
};

// 4. Utility Functions

// Dynamic UI Toast Alerts
function showToast(message, type = 'error') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  const iconMarkup = type === 'error' 
    ? `<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2.5" fill="none"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`
    : `<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2.5" fill="none"><polyline points="20 6 9 17 4 12"/></svg>`;

  toast.innerHTML = `
    ${iconMarkup}
    <div class="toast-message">${escapeHTML(message)}</div>
    <button class="toast-close-btn" aria-label="Close message">
      <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
    </button>
  `;

  // Close event listener
  toast.querySelector('.toast-close-btn').addEventListener('click', () => {
    toast.classList.add('toast-fade-out');
    toast.addEventListener('animationend', () => toast.remove());
  });

  container.appendChild(toast);

  // Auto remove toast
  setTimeout(() => {
    if (toast.parentNode) {
      toast.classList.add('toast-fade-out');
      toast.addEventListener('animationend', () => toast.remove());
    }
  }, 4000);
}

// Sanitize inputs
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

// Convert wind direction degrees to human-readable strings
function getWindDirection(deg) {
  const directions = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  const val = Math.floor((deg / 22.5) + 0.5);
  return directions[val % 16];
}

// Map WMO codes to theme, text, and SVG icon name
function getWeatherDataDescriptor(code, isDay = 1) {
  const match = WEATHER_CODES[code];
  if (!match) return { label: "Unknown conditions", theme: "sunny", icon: "clear-day" };
  
  // Custom night overrides for clear and mainly clear
  if (isDay === 0 && match.icon === "clear-day") {
    return {
      label: match.label,
      theme: "night",
      icon: "clear-night"
    };
  }

  return match;
}

// Parse Open-Meteo local date strings to human-friendly dates
function formatLocalTime(timeStr) {
  try {
    const parts = timeStr.split('T');
    if (parts.length < 2) return timeStr;
    const dateParts = parts[0].split('-');
    const timeParts = parts[1].split(':');
    
    const year = parseInt(dateParts[0], 10);
    const month = parseInt(dateParts[1], 10) - 1;
    const day = parseInt(dateParts[2], 10);
    const hour = parseInt(timeParts[0], 10);
    const minute = parseInt(timeParts[1], 10);
    
    const localDate = new Date(year, month, day, hour, minute);
    
    const dayName = localDate.toLocaleDateString('en-US', { weekday: 'long' });
    const monthName = localDate.toLocaleDateString('en-US', { month: 'short' });
    
    let ampm = 'AM';
    let displayHour = hour;
    if (displayHour >= 12) {
      ampm = 'PM';
      if (displayHour > 12) displayHour -= 12;
    }
    if (displayHour === 0) displayHour = 12;
    const displayMinute = minute < 10 ? '0' + minute : minute;
    
    return `${dayName}, ${monthName} ${day} • ${displayHour}:${displayMinute} ${ampm}`;
  } catch (e) {
    return timeStr;
  }
}

// Extract human readable day name from dates like "2026-06-20"
function getDayOfWeek(dateStr) {
  try {
    const parts = dateStr.split('-');
    const date = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    
    const today = new Date();
    if (date.toDateString() === today.toDateString()) {
      return "Today";
    }
    
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  } catch (e) {
    return dateStr;
  }
}

// Debouncer helper
function debounce(func, delay) {
  let timeoutId;
  return function(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func.apply(this, args);
    }, delay);
  };
}

// 5. API Fetch Utilities (Asynchronous Calls)

// Fetch City coordinates via Geocoding
async function fetchCitySuggestions(query) {
  if (!navigator.onLine) {
    throw new Error("Offline. Check your internet connection.");
  }

  // Cancel any active suggestions call
  if (state.activeQueryController) {
    state.activeQueryController.abort();
  }
  
  state.activeQueryController = new AbortController();
  
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;
  
  try {
    const response = await fetch(url, { signal: state.activeQueryController.signal });
    
    if (!response.ok) {
      throw new Error(`Geocoding server responded with status: ${response.status}`);
    }
    
    const data = await response.json();
    return data.results || [];
  } catch (err) {
    if (err.name === 'AbortError') {
      return null; // Silent return for cancelled requests
    }
    throw err;
  }
}

// Fetch Comprehensive weather metrics
async function fetchWeatherData(lat, lon, timezone = 'auto') {
  if (!navigator.onLine) {
    throw new Error("Offline. Check your internet connection.");
  }

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,pressure_msl,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_probability_max&timezone=${timezone}`;
  
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Weather details could not be retrieved. Status: ${response.status}`);
  }
  
  const data = await response.json();
  
  // Basic structures check to prevent rendering empty elements
  if (!data.current || !data.hourly || !data.daily) {
    throw new Error("Parsed weather data is incomplete or corrupted.");
  }
  
  return data;
}

// Reverse Geocoding for geolocation click
async function reverseGeocode(lat, lon) {
  if (!navigator.onLine) return null;
  
  const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const data = await response.json();
    
    const city = data.city || data.locality || data.principalSubdivision || "";
    const country = data.countryName || "";
    
    return {
      name: city || "Current Coordinates",
      country: country
    };
  } catch (e) {
    return null;
  }
}

// 6. UI Render Engine

// Switch theme classes dynamically based on descriptor
function updateAdaptiveTheme(descriptor) {
  document.body.className = ''; // Reset
  document.body.classList.add(`theme-${descriptor.theme}`);
}

// Render Weather metrics to DOM
function renderDashboard(locationName, weatherData) {
  const { current, hourly, daily } = weatherData;
  const descriptor = getWeatherDataDescriptor(current.weather_code, current.is_day);
  
  // Theme Update
  updateAdaptiveTheme(descriptor);

  // Hero Data
  document.getElementById('location-name').textContent = locationName;
  document.getElementById('local-time').textContent = formatLocalTime(current.time);
  document.getElementById('current-temp').textContent = Math.round(current.temperature_2m);
  document.getElementById('weather-desc').textContent = descriptor.label;
  
  const iconContainer = document.getElementById('hero-weather-icon');
  iconContainer.innerHTML = SVG_ICONS[descriptor.icon] || SVG_ICONS["clear-day"];

  // Hero High / Low
  if (daily.temperature_2m_max && daily.temperature_2m_min) {
    document.getElementById('temp-max').textContent = `${Math.round(daily.temperature_2m_max[0])}°`;
    document.getElementById('temp-min').textContent = `${Math.round(daily.temperature_2m_min[0])}°`;
  }

  // Details Widgets
  document.getElementById('val-apparent-temp').textContent = `${Math.round(current.apparent_temperature)}°C`;
  const apparentDiff = current.apparent_temperature - current.temperature_2m;
  document.getElementById('desc-apparent-temp').textContent = 
    apparentDiff > 1.5 ? "Feels warmer than actual temp" : 
    apparentDiff < -1.5 ? "Feels colder than actual temp" : "Feels identical to actual temp";

  document.getElementById('val-humidity').textContent = `${current.relative_humidity_2m}%`;
  document.getElementById('desc-humidity').textContent = 
    current.relative_humidity_2m > 70 ? "Humid, moist air" : 
    current.relative_humidity_2m < 35 ? "Dry, crisp air" : "Comfortable, normal humidity";

  document.getElementById('val-wind').textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  document.getElementById('val-wind-dir').textContent = 
    `Blowing ${getWindDirection(current.wind_direction_10m)} (${current.wind_direction_10m}°)`;

  const uvMax = daily.uv_index_max ? daily.uv_index_max[0] : 0;
  document.getElementById('val-uv').textContent = uvMax.toFixed(1);
  document.getElementById('desc-uv').textContent = 
    uvMax >= 8 ? "Very High (Protection required)" : 
    uvMax >= 6 ? "High (Wear sunscreen)" : 
    uvMax >= 3 ? "Moderate (Safe outdoor levels)" : "Low intensity (Minimal risk)";

  if (daily.sunrise && daily.sunset) {
    const sunriseStr = daily.sunrise[0].split('T')[1];
    const sunsetStr = daily.sunset[0].split('T')[1];
    document.getElementById('val-sun-times').innerHTML = `
      <span style="display:block">☀️ ${sunriseStr}</span>
      <span style="display:block">🌙 ${sunsetStr}</span>
    `;
  }

  document.getElementById('val-pressure').textContent = `${Math.round(current.pressure_msl)} hPa`;
  document.getElementById('desc-pressure').textContent = 
    current.pressure_msl > 1013 ? "High pressure system (Stable)" : "Low pressure system (Unstable)";

  // Hourly Graph Slider Integration
  renderHourlyTrend(current.time, hourly);

  // 7 Day Forecast list
  renderWeeklyForecast(daily);
}

// Render hourly cards (24 Hours sliding container)
function renderHourlyTrend(currentTimeStr, hourly) {
  const container = document.getElementById('hourly-slider-container');
  container.innerHTML = ''; // Reset

  const currentHourStr = currentTimeStr.slice(0, 13) + ':00';
  let startIndex = hourly.time.indexOf(currentHourStr);
  if (startIndex === -1) {
    startIndex = 0;
  }

  // Display next 24 hours
  const hoursToDisplay = 24;
  for (let i = startIndex; i < startIndex + hoursToDisplay && i < hourly.time.length; i++) {
    const time = hourly.time[i];
    const temp = hourly.temperature_2m[i];
    const code = hourly.weather_code[i];
    
    // We assume hourly elements are mostly during daylight coordinates or let getWeatherDataDescriptor evaluate standard values.
    // Hourly WMO isDay mapping checks: we can inspect the hour. If between 6 and 19, isDay=1, else 0.
    const hr = parseInt(time.split('T')[1].split(':')[0], 10);
    const itemIsDay = (hr >= 6 && hr <= 19) ? 1 : 0;
    const desc = getWeatherDataDescriptor(code, itemIsDay);

    const timeLabel = time.split('T')[1];

    const card = document.createElement('div');
    card.className = 'hourly-item';
    card.innerHTML = `
      <span class="hourly-time">${timeLabel}</span>
      <div class="hourly-icon">${SVG_ICONS[desc.icon] || SVG_ICONS["clear-day"]}</div>
      <span class="hourly-temp">${Math.round(temp)}°</span>
    `;
    container.appendChild(card);
  }
}

// Render weekly forecast rows
function renderWeeklyForecast(daily) {
  const container = document.getElementById('weekly-forecast-container');
  container.innerHTML = ''; // Reset

  for (let i = 0; i < daily.time.length; i++) {
    const date = daily.time[i];
    const code = daily.weather_code[i];
    const maxTemp = daily.temperature_2m_max[i];
    const minTemp = daily.temperature_2m_min[i];
    const prob = daily.precipitation_probability_max ? daily.precipitation_probability_max[i] : null;

    const desc = getWeatherDataDescriptor(code, 1); // standard day representation for list
    const dayLabel = getDayOfWeek(date);

    const row = document.createElement('div');
    row.className = 'forecast-row';
    row.innerHTML = `
      <div class="forecast-day">${dayLabel}</div>
      <div class="forecast-icon-col">${SVG_ICONS[desc.icon]}</div>
      <div class="forecast-desc-col">
        <span>${desc.label}</span>
        ${prob && prob > 20 ? `<span style="font-size: 0.75rem; color: var(--info-color); display:block">💧 ${prob}%</span>` : ''}
      </div>
      <div class="forecast-temp-col">
        <span class="forecast-temp-max">${Math.round(maxTemp)}°</span>
        <span class="forecast-temp-min">${Math.round(minTemp)}°</span>
      </div>
    `;
    container.appendChild(row);
  }
}

// 7. Input Controller, Suggestions & Search Methods

// Display suggestions dropdown
function renderSuggestions(results) {
  const list = document.getElementById('suggestions-list');
  list.innerHTML = '';
  
  if (!results || results.length === 0) {
    list.classList.add('hidden');
    return;
  }

  results.forEach(city => {
    const li = document.createElement('li');
    const adminStr = city.admin1 ? `${city.admin1}, ` : '';
    const descText = `${adminStr}${city.country || ''}`;
    
    li.innerHTML = `
      <strong>${escapeHTML(city.name)}</strong>
      <span>${escapeHTML(descText)}</span>
    `;

    li.addEventListener('click', () => {
      list.classList.add('hidden');
      document.getElementById('city-search').value = '';
      loadLocationWeather(city.name, city.country, city.latitude, city.longitude);
    });

    list.appendChild(li);
  });

  list.classList.remove('hidden');
}

// Perform Weather Loading Orchestration
async function loadLocationWeather(name, country, lat, lon) {
  const overlay = document.getElementById('loading-overlay');
  overlay.classList.remove('hidden');

  try {
    const weatherData = await fetchWeatherData(lat, lon);
    const fullName = country ? `${name}, ${country}` : name;
    
    renderDashboard(fullName, weatherData);
    
    // Add to history
    cacheSearchLocation(name, country, lat, lon);
  } catch (err) {
    showToast(err.message || "Failed to load weather data.");
  } finally {
    overlay.classList.add('hidden');
  }
}

// Geolocation click handler
async function handleGeolocationLocate() {
  if (!navigator.geolocation) {
    showToast("Geolocation services are not supported by your browser.");
    return;
  }

  const overlay = document.getElementById('loading-overlay');
  overlay.classList.remove('hidden');

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const { latitude, longitude } = position.coords;
      try {
        const reverseNameObj = await reverseGeocode(latitude, longitude);
        const name = reverseNameObj ? reverseNameObj.name : "Your Location";
        const country = reverseNameObj ? reverseNameObj.country : "";
        await loadLocationWeather(name, country, latitude, longitude);
      } catch (err) {
        showToast("Error parsing coordinates details.");
      } finally {
        overlay.classList.add('hidden');
      }
    },
    (error) => {
      overlay.classList.add('hidden');
      let msg = "Geolocation permission denied.";
      if (error.code === error.POSITION_UNAVAILABLE) msg = "Location information unavailable.";
      if (error.code === error.TIMEOUT) msg = "Location request timed out.";
      showToast(msg);
    },
    { timeout: 7000, enableHighAccuracy: true }
  );
}

// 8. Recent Searches Cache (localStorage)

function loadSearchCache() {
  try {
    const raw = localStorage.getItem('skyline_recent_searches');
    state.recentSearches = raw ? JSON.parse(raw) : [];
  } catch (e) {
    state.recentSearches = [];
  }
  renderRecentBadges();
}

function cacheSearchLocation(name, country, latitude, longitude) {
  // Avoid duplicate coords/names in recent lists
  state.recentSearches = state.recentSearches.filter(
    item => !(item.name === name && item.country === country) && 
            !(Math.abs(item.latitude - latitude) < 0.01 && Math.abs(item.longitude - longitude) < 0.01)
  );

  state.recentSearches.unshift({ name, country, latitude, longitude });
  
  // Cap at 6 searches
  if (state.recentSearches.length > 6) {
    state.recentSearches.pop();
  }

  try {
    localStorage.setItem('skyline_recent_searches', JSON.stringify(state.recentSearches));
  } catch (e) {}
  
  renderRecentBadges();
}

function renderRecentBadges() {
  const container = document.getElementById('recent-locations-container');
  const clearBtn = document.getElementById('clear-recent-btn');
  container.innerHTML = '';

  if (state.recentSearches.length === 0) {
    container.innerHTML = `<p class="empty-recent-msg">No recently searched locations.</p>`;
    clearBtn.classList.add('hidden');
    return;
  }

  clearBtn.classList.remove('hidden');

  state.recentSearches.forEach(city => {
    const badge = document.createElement('div');
    badge.className = 'recent-badge';
    badge.innerHTML = `
      <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" stroke-width="2.5" fill="none"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
      <span>${escapeHTML(city.name)}</span>
    `;

    badge.addEventListener('click', () => {
      loadLocationWeather(city.name, city.country, city.latitude, city.longitude);
    });

    container.appendChild(badge);
  });
}

function clearSearchCache() {
  state.recentSearches = [];
  try {
    localStorage.removeItem('skyline_recent_searches');
  } catch (e) {}
  renderRecentBadges();
  showToast("Recent search history cleared.", "success");
}

// 9. Initial Setup & Listeners
document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('city-search');
  if (!searchInput) {
    // Exit setup early if DOM elements are missing (e.g. when loaded in test.html)
    return;
  }

  // Load cache
  loadSearchCache();

  const list = document.getElementById('suggestions-list');
  const locateBtn = document.getElementById('current-location-btn');
  const clearBtn = document.getElementById('clear-recent-btn');

  // Debounced search queries
  const debouncedSearch = debounce(async (val) => {
    const trimmed = val.trim();
    if (trimmed.length < 2) {
      list.classList.add('hidden');
      return;
    }
    try {
      const results = await fetchCitySuggestions(trimmed);
      if (results !== null) {
        renderSuggestions(results);
      }
    } catch (e) {
      showToast("Suggestions loading failed.");
    }
  }, 300);

  searchInput.addEventListener('input', (e) => {
    debouncedSearch(e.target.value);
  });

  // Hide suggestions list on click outside
  document.addEventListener('click', (e) => {
    if (!searchInput.contains(e.target) && !list.contains(e.target)) {
      list.classList.add('hidden');
    }
  });

  // Locate click
  locateBtn.addEventListener('click', handleGeolocationLocate);

  // Clear cache click
  clearBtn.addEventListener('click', clearSearchCache);

  // Offline detection alerts
  window.addEventListener('offline', () => {
    showToast("Internet connection lost. You are now offline.");
  });

  window.addEventListener('online', () => {
    showToast("Internet connection restored. Online.", "success");
  });

  // Initial Load: check if history exists and load most recent, else load default
  if (state.recentSearches.length > 0) {
    const last = state.recentSearches[0];
    loadLocationWeather(last.name, last.country, last.latitude, last.longitude);
  } else {
    loadLocationWeather(
      state.defaultLocation.name, 
      state.defaultLocation.country, 
      state.defaultLocation.latitude, 
      state.defaultLocation.longitude
    );
  }
});

// Export functions for testability in Node/Verification scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    getWeatherDataDescriptor,
    formatLocalTime,
    getDayOfWeek,
    getWindDirection,
    WEATHER_CODES
  };
}
