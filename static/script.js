
const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");

const weatherContent = document.getElementById("weatherContent");
const message = document.getElementById("message");

// Weather condition and icons

function getWeatherInfo(code) {

    const weather = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Rime Fog", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Drizzle", "🌦️"],
        55: ["Heavy Drizzle", "🌧️"],
        61: ["Light Rain", "🌦️"],
        63: ["Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        71: ["Light Snow", "🌨️"],
        73: ["Snow", "❄️"],
        75: ["Heavy Snow", "❄️"],
        80: ["Rain Showers", "🌧️"],
        81: ["Rain Showers", "🌧️"],
        82: ["Heavy Rain Showers", "⛈️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with Hail", "⛈️"],
        99: ["Thunderstorm with Hail", "⛈️"]
    };

    return weather[code] || ["Unknown", "🌤️"];
}


// Format time

function formatTime(value) {
    return value ? value.slice(11, 16) : "--";
}


// Display weather information

function displayWeather(data) {

    const current = data.current;
    const daily = data.daily;

    const info = getWeatherInfo(current.weather_code);

    document.getElementById("cityName").textContent =
        data.location.city + ", " + data.location.country;

    document.getElementById("weatherDate").textContent =
        new Date(current.time).toLocaleString();

    document.getElementById("temperature").textContent =
        current.temperature_2m + "°C";

    document.getElementById("weatherIcon").textContent =
        info[1];

    document.getElementById("condition").textContent =
        info[0];

    document.getElementById("humidity").textContent =
        current.relative_humidity_2m + "%";

    document.getElementById("wind").textContent =
        current.wind_speed_10m + " km/h";

    document.getElementById("feels").textContent =
        current.apparent_temperature + "°C";

    document.getElementById("rain").textContent =
        current.precipitation + " mm";

    document.getElementById("sunrise").textContent =
        formatTime(daily.sunrise[0]);

    document.getElementById("sunset").textContent =
        formatTime(daily.sunset[0]);


    // Five-day forecast

    const forecast = document.getElementById("forecast");

    forecast.innerHTML = "";

    daily.time.forEach((date, index) => {

        const dayInfo = getWeatherInfo(
            daily.weather_code[index]
        );

        const day = new Date(date).toLocaleDateString(
            "en-US",
            { weekday: "short", day: "numeric" }
        );

        const card = document.createElement("div");

        card.className = "forecast-card";

        const title = document.createElement("h3");
        title.textContent = day;

        const icon = document.createElement("div");
        icon.className = "icon";
        icon.textContent = dayInfo[1];

        const condition = document.createElement("p");
        condition.textContent = dayInfo[0];

        const max = document.createElement("p");
        max.textContent =
            "Max: " + daily.temperature_2m_max[index] + "°C";

        const min = document.createElement("p");
        min.textContent =
            "Min: " + daily.temperature_2m_min[index] + "°C";

        const rain = document.createElement("p");
        rain.textContent =
            "Rain: " +
            (daily.precipitation_probability_max[index] ?? "--")
            + "%";

        card.append(title, icon, condition, max, min, rain);

        forecast.appendChild(card);

    });

    weatherContent.hidden = false;

}


// Search weather from Flask backend

async function searchWeather() {

    const city = cityInput.value.trim();

    if (!city) {
        message.textContent = "Please enter a city name.";
        weatherContent.hidden = true;
        return;
    }

    message.textContent = "Fetching weather data...";
    weatherContent.hidden = true;

    searchBtn.disabled = true;

    try {

        const response = await fetch(
            `/api/weather?city=${encodeURIComponent(city)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "Something went wrong."
            );
        }

        displayWeather(data);

        message.textContent = "";

    } catch (error) {

        message.textContent = error.message;

    } finally {

        searchBtn.disabled = false;

    }

}


// Search button click

searchBtn.addEventListener("click", searchWeather);


// Press Enter to search

cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        searchWeather();
    }

});


// Default city

cityInput.value = "Greater Noida";

searchWeather();
