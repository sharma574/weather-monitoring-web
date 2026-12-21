
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherDisplay = document.getElementById("weatherDisplay");

async function getWeather(city) {
    weatherDisplay.innerHTML = "<p>Loading weather...</p>";

    try {
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found!");
        }

        const place = geoData.results[0];

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

        const response = await fetch(weatherURL);
        const data = await response.json();

        const current = data.current;
        const daily = data.daily;

        weatherDisplay.innerHTML = `
            <h2>${place.name}, ${place.country || ""}</h2>
            <h1>${current.temperature_2m}°C</h1>
            <p>Weather Code: ${current.weather_code}</p>

            <div class="weather-details">
                <p>Feels Like: ${current.apparent_temperature}°C</p>
                <p>Humidity: ${current.relative_humidity_2m}%</p>
                <p>Wind Speed: ${current.wind_speed_10m} km/h</p>
                <p>Precipitation: ${current.precipitation} mm</p>
            </div>

            <h3>5-Day Forecast</h3>
            <div class="forecast">
                ${daily.time.map((date, i) => `
                    <div class="forecast-day">
                        <p>${date}</p>
                        <p>Max: ${daily.temperature_2m_max[i]}°C</p>
                        <p>Min: ${daily.temperature_2m_min[i]}°C</p>
                    </div>
                `).join("")}
            </div>
        `;

    } catch (error) {
        weatherDisplay.innerHTML = `<p>${error.message}</p>`;
    }
}

searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();

    if (city) {
        getWeather(city);
    }
});

cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        searchBtn.click();
    }
});

getWeather("Greater Noida");
