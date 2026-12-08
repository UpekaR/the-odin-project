
const temperatureThemes = [
    {
        max: 0,
        name: "Frozen world",
        background: "#243e59",
        secondary: "#10243b",
        surface: "rgba(155, 205, 240, 0.13)",
        accent: "#c5eaff"
    },
    {
        max: 10,
        name: "Cool atmosphere",
        background: "#425e75",
        secondary: "#203749",
        surface: "rgba(180, 210, 230, 0.12)",
        accent: "#d0e6f5"
    },
    {
        max: 20,
        name: "Fresh and mild",
        background: "#426e65",
        secondary: "#203f3c",
        surface: "rgba(170, 230, 200, 0.12)",
        accent: "#c6f0dc"
    },
    {
        max: 30,
        name: "Golden warmth",
        background: "#b58046",
        secondary: "#705033",
        surface: "rgba(255, 225, 175, 0.15)",
        accent: "#ffedc5"
    },
    {
        max: 40,
        name: "Summer heat",
        background: "#a84f30",
        secondary: "#682b24",
        surface: "rgba(255, 190, 130, 0.15)",
        accent: "#ffd6ae"
    },
    {
        max: Infinity,
        name: "Extreme heat",
        background: "#8d302e",
        secondary: "#481b25",
        surface: "rgba(255, 160, 140, 0.15)",
        accent: "#ffc4af"
    }
];

export function getTemperatureTheme(temperature) {
    return temperatureThemes.find(
        theme => temperature < theme.max
    ) || temperatureThemes[1];
}


export function getWeatherEffect(weather) {
    const icon = String(weather.icon || "").toLowerCase();

    const conditions = String(
        weather.conditions || ""
    ).toLowerCase();

    const precipitation = String(
        weather.precipitationType || ""
    ).toLowerCase();

    const hasSnow =
        icon.includes("snow") ||
        conditions.includes("snow") ||
        precipitation.includes("snow");

    const hasRain =
    icon.includes("rain") ||
    icon.includes("showers") ||
    icon.includes("drizzle") ||
    conditions.includes("rain") ||
    conditions.includes("drizzle") ||
    conditions.includes("showers") ||
    precipitation.includes("rain") ||
    precipitation.includes("drizzle") ||
    weather.precipitation > 0;

    if (
        icon.includes("thunder") ||
        conditions.includes("thunder")
    ) {
        return "thunder";
    }

    if (
        icon.includes("sleet") ||
        conditions.includes("sleet") ||
        (hasSnow && hasRain)
    ) {
        return "sleet";
    }

    if (hasSnow) return "snow";

    if (hasRain) return "rain";

    if (
        icon.includes("fog") ||
        conditions.includes("fog")
    ) {
        return "fog";
    }

    if (icon.includes("cloudy")) return "clouds";

    if (icon.includes("wind")) return "wind";

    if (icon.includes("night")) return "night";

    return "sun";
}

export function applyTheme(weather) {
    const theme = getTemperatureTheme(weather.temperature);

    const night =
        weather.icon?.includes("night") ||
        (
            Number.isFinite(weather.sunriseEpoch) &&
            Number.isFinite(weather.sunsetEpoch) &&
            (
                weather.timestamp < weather.sunriseEpoch ||
                weather.timestamp >= weather.sunsetEpoch
            )
        );

    const root = document.documentElement;

    root.style.setProperty("--sky-primary", theme.background);
    root.style.setProperty("--sky-secondary", theme.secondary);
    root.style.setProperty("--surface", theme.surface);
    root.style.setProperty("--accent", theme.accent);

    document.body.classList.toggle("night-mode", Boolean(night));

    document.body.dataset.weather = getWeatherEffect(weather);

    document.body.classList.toggle(
        "frozen",
        weather.temperature < 0
    );

    document.body.classList.toggle(
        "extreme-heat",
        weather.temperature >= 40
    );

    return theme;
}
