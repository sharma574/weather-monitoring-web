
from flask import Flask, render_template, request, jsonify
import requests

app = Flask(__name__)

GEO_URL = "https://geocoding-api.open-meteo.com/v1/search"
WEATHER_URL = "https://api.open-meteo.com/v1/forecast"


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/weather")
def get_weather():

    city = request.args.get("city", "").strip()

    if not city:
        return jsonify({"error": "Please enter a city name."}), 400

    try:

        # Find city coordinates
        geo_response = requests.get(
            GEO_URL,
            params={
                "name": city,
                "count": 1,
                "language": "en",
                "format": "json"
            },
            timeout=10
        )

        geo_response.raise_for_status()
        geo_data = geo_response.json()

        if not geo_data.get("results"):
            return jsonify({"error": "City not found."}), 404

        place = geo_data["results"][0]

        latitude = place["latitude"]
        longitude = place["longitude"]

        # Fetch weather information
        weather_response = requests.get(
            WEATHER_URL,
            params={
                "latitude": latitude,
                "longitude": longitude,
                "current": [
                    "temperature_2m",
                    "relative_humidity_2m",
                    "apparent_temperature",
                    "is_day",
                    "precipitation",
                    "weather_code",
                    "wind_speed_10m"
                ],
                "daily": [
                    "weather_code",
                    "temperature_2m_max",
                    "temperature_2m_min",
                    "sunrise",
                    "sunset",
                    "precipitation_probability_max"
                ],
                "forecast_days": 5,
                "timezone": "auto"
            },
            timeout=10
        )

        weather_response.raise_for_status()
        weather_data = weather_response.json()

        return jsonify({
            "location": {
                "city": place["name"],
                "country": place.get("country", "")
            },
            "current": weather_data["current"],
            "daily": weather_data["daily"]
        })

    except requests.RequestException:

        return jsonify({
            "error": "Unable to fetch weather data. Please try again."
        }), 503

    except (KeyError, IndexError, ValueError):

        return jsonify({
            "error": "Weather data is temporarily unavailable."
        }), 500


if __name__ == "__main__":
    app.run(debug=True)
