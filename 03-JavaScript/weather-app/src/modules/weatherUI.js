
import {
    formatTemperature,
    formatTime,
    formatDay,
    getLocalTime,
    getWindDirection,
    getWeatherIcon
} from "./utils.js";

import { applyTheme } from "./themes.js";

function setText(id, value) {
    document.getElementById(id).textContent = value;
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

function measurement(value, suffix = "") {
    return Number.isFinite(value)
        ? `${Math.round(value * 10) / 10}${suffix}`
        : "—";
}

function getUVDescription(value) {
    if (!Number.isFinite(value)) return "Unavailable";
    if (value < 3) return "Low";
    if (value < 6) return "Moderate";
    if (value < 8) return "High";
    if (value < 11) return "Very high";

    return "Extreme";
}

function renderCurrent(weather, unit) {
    const current = weather.current;

    const theme = applyTheme(current);

    const temperature =
        formatTemperature(current.temperature, unit);

    setText("location", weather.location);

    setText(
        "local-time",
        `Local time · ${getLocalTime(weather.timezone)}`
    );

    setText("temperature", `${temperature}${unit}`);

    setText("weather-icon", getWeatherIcon(current.icon));

    setText("conditions", current.conditions || "—");

    setText(
        "feels-like",
        `Feels like ${formatTemperature(current.feelsLike, unit)}`
    );

    setText(
        "high-low",
        `H: ${formatTemperature(current.maximum, unit)}  ·  L: ${formatTemperature(current.minimum, unit)}`
    );

    setText("hero-symbol", getWeatherIcon(current.icon));

    setText("theme-name", theme.name);

    setText(
        "weather-description",
        weather.daily[0]?.description ||
        weather.description ||
        ""
    );

    setText("window-location", weather.location);
    setText("window-temperature", `${temperature}${unit}`);
    setText("window-conditions", current.conditions || "—");
}

function renderHourly(weather, unit) {
    const container = document.getElementById("hourly-forecast");

    container.replaceChildren();

    const hours = [
        {
            ...weather.current,
            displayTime: "Now"
        },
        ...weather.hourly
    ].slice(0, 24);

    hours.forEach(hour => {
        const card = createElement("article", "hour-card");

        card.append(
            createElement(
                "p",
                "hour-time",
                hour.displayTime || formatTime(hour.time)
            ),
            createElement(
                "div",
                "hour-icon",
                getWeatherIcon(hour.icon)
            ),
            createElement(
                "strong",
                "hour-temperature",
                formatTemperature(hour.temperature, unit)
            ),
            createElement(
                "small",
                "rain-chance",
                Number.isFinite(hour.precipitationProbability)
                    ? `💧 ${hour.precipitationProbability}%`
                    : "—"
            )
        );

        container.appendChild(card);
    });
}

function renderDaily(weather, unit) {
    const container = document.getElementById("daily-forecast");

    container.replaceChildren();

    const validDays = weather.daily.filter(day =>
        Number.isFinite(day.minimum) &&
        Number.isFinite(day.maximum)
    );

    const lowest = validDays.length
        ? Math.min(...validDays.map(day => day.minimum))
        : 0;

    const highest = validDays.length
        ? Math.max(...validDays.map(day => day.maximum))
        : 1;

    const range = Math.max(highest - lowest, 1);

    weather.daily.forEach((day, index) => {
        const row = createElement("div", "day-row");

        const name = createElement(
            "span",
            "day-name",
            index === 0 ? "Today" : formatDay(day.date)
        );

        const icon = createElement(
            "span",
            "day-icon",
            getWeatherIcon(day.icon)
        );

        const minimum = createElement(
            "span",
            "day-min",
            formatTemperature(day.minimum, unit)
        );

        const track = createElement("div", "temperature-track");
        const bar = createElement("div", "temperature-bar");

        if (
            Number.isFinite(day.minimum) &&
            Number.isFinite(day.maximum)
        ) {
            bar.style.left =
                `${((day.minimum - lowest) / range) * 100}%`;

            bar.style.width =
                `${Math.max(3, ((day.maximum - day.minimum) / range) * 100)}%`;
        }

        track.appendChild(bar);

        const maximum = createElement(
            "strong",
            "day-max",
            formatTemperature(day.maximum, unit)
        );

        row.append(name, icon, minimum, track, maximum);

        container.appendChild(row);
    });
}

function renderDetails(weather, unit) {
    const current = weather.current;

    const details = [
        {
            icon: "💧",
            title: "Humidity",
            value: measurement(current.humidity, "%"),
            description: "Moisture in the air"
        },
        {
            icon: "💨",
            title: "Wind",
            value: measurement(current.windSpeed, " km/h"),
            description: getWindDirection(current.windDirection)
        },
        {
            icon: "👁",
            title: "Visibility",
            value: measurement(current.visibility, " km"),
            description: "How far you can see"
        },
        {
            icon: "☀",
            title: "UV index",
            value: measurement(current.uvIndex),
            description: getUVDescription(current.uvIndex)
        },
        {
            icon: "🌡",
            title: "Feels like",
            value: formatTemperature(current.feelsLike, unit),
            description: "Perceived temperature"
        },
        {
            icon: "◉",
            title: "Pressure",
            value: measurement(current.pressure, " hPa"),
            description: "Atmospheric pressure"
        },
        {
            icon: "☁",
            title: "Cloud cover",
            value: measurement(current.cloudCover, "%"),
            description: "Cloud-covered sky"
        },
        {
            icon: "☂",
            title: "Precipitation",
            value: measurement(current.precipitation, " mm"),
            description: "Reported precipitation"
        }
    ];

    const container = document.getElementById("weather-details");

    container.replaceChildren();

    details.forEach(detail => {
        const card = createElement("article", "detail-card");

        card.append(
            createElement(
                "p",
                "detail-label",
                `${detail.icon}  ${detail.title}`
            ),
            createElement("h3", "", detail.value),
            createElement("small", "", detail.description)
        );

        container.appendChild(card);
    });
}


function renderSunJourney(weather) {
    const current = weather.current;
    const today = weather.daily[0] || {};
    const sun = document.getElementById("sun-position");

    const formatter = new Intl.DateTimeFormat("en-GB", {
        timeZone: weather.timezone || "UTC",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
    });

    function normalizeTime(time, epoch) {
        if (typeof time === "string") {
            const match = time.match(/(\d{2}):(\d{2})/);

            if (match) {
                return `${match[1]}:${match[2]}`;
            }
        }

        if (Number.isFinite(epoch) && epoch > 0) {
            const milliseconds =
                epoch > 1e12 ? epoch : epoch * 1000;

            return formatter.format(new Date(milliseconds));
        }

        return null;
    }

    function toMinutes(time) {
        if (!time) return null;

        const [hours, minutes] = time.split(":").map(Number);

        return hours * 60 + minutes;
    }

    const sunriseTime = normalizeTime(
        current.sunrise || today.sunrise,
        current.sunriseEpoch || today.sunriseEpoch
    );

    const sunsetTime = normalizeTime(
        current.sunset || today.sunset,
        current.sunsetEpoch || today.sunsetEpoch
    );

    setText("sunrise", sunriseTime || "—");
    setText("sunset", sunsetTime || "—");

    console.log("Sun Journey:", {
        sunrise: sunriseTime,
        sunset: sunsetTime,
        timezone: weather.timezone,
        rawSunrise: today.sunrise,
        rawSunset: today.sunset,
        sunriseEpoch: today.sunriseEpoch,
        sunsetEpoch: today.sunsetEpoch
    });

    const sunrise = toMinutes(sunriseTime);
    const sunset = toMinutes(sunsetTime);

    if (
        sunrise === null ||
        sunset === null ||
        sunset <= sunrise
    ) {
        setText("daylight", "Unavailable");
        sun.style.visibility = "hidden";
        return;
    }

    const now = toMinutes(formatter.format(new Date()));

    const daylight = sunset - sunrise;

    setText(
        "daylight",
        `${Math.floor(daylight / 60)}h ${daylight % 60}m`
    );

    const progress = Math.max(
        0,
        Math.min(1, (now - sunrise) / daylight)
    );

    const x = 20 + 280 * progress;

    const y =
        120 * (1 - progress) ** 2 +
        2 * (1 - progress) * progress * -70 +
        120 * progress ** 2;

    sun.setAttribute("cx", x);
    sun.setAttribute("cy", y);
    sun.setAttribute("r", "8");
    sun.setAttribute("fill", "#ffd36a");

    sun.style.visibility = "visible";

    sun.style.opacity =
        now >= sunrise && now <= sunset ? "1" : "0.35";
}

export function renderWeather(weather, unit = "C") {
    renderCurrent(weather, unit);
    renderHourly(weather, unit);
    renderDaily(weather, unit);
    renderDetails(weather, unit);
    renderSunJourney(weather);

    document.getElementById("dashboard").hidden = false;
}
