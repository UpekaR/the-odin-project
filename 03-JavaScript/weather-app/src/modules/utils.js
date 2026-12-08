
export function formatTemperature(celsius, unit = "C") {
    if (!Number.isFinite(celsius)) {
        return "—";
    }

    const temperature = unit === "F"
        ? celsius * 9 / 5 + 32
        : celsius;

    return `${Math.round(temperature)}°`;
}

export function formatTime(time) {
    return time ? time.slice(0, 5) : "—";
}

export function formatDay(date) {
    return new Date(`${date}T12:00:00`).toLocaleDateString(
        "en-GB",
        { weekday: "long" }
    );
}

export function getLocalTime(timezone) {
    return new Intl.DateTimeFormat("en-GB", {
        timeZone: timezone,
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
    }).format(new Date());
}

export function getWindDirection(degrees) {
    if (!Number.isFinite(degrees)) {
        return "—";
    }

    const directions = [
        "N", "NE", "E", "SE",
        "S", "SW", "W", "NW"
    ];

    return directions[
        Math.round(degrees / 45) % 8
    ];
}

export function isNight(timestamp, sunrise, sunset) {
    return timestamp < sunrise || timestamp >= sunset;
}

export function getWeatherIcon(icon) {
    const icons = {
        "clear-day": "☀️",
        "clear-night": "🌙",
        "partly-cloudy-day": "🌤️",
        "partly-cloudy-night": "☁️",
        "cloudy": "☁️",
        "rain": "🌧️",
        "snow": "❄️",
        "fog": "🌫️",
        "wind": "💨",
        "thunder-rain": "⛈️",
        "thunder-showers-day": "⛈️",
        "thunder-showers-night": "⛈️",
        "showers-day": "🌦️",
        "showers-night": "🌧️",
        "snow-showers-day": "🌨️",
        "snow-showers-night": "🌨️",
        "sleet": "🌨️"
    };

    return icons[icon] || "🌡️";
}
