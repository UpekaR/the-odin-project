
const BASE_URL =
    "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline";

const cache = new Map();
const CACHE_DURATION = 5 * 60 * 1000;

export async function fetchWeather(location) {
    const city = location.trim();

    if (!city) {
        throw new Error("Please enter a location.");
    }

    const cacheKey = city.toLowerCase();
    const cached = cache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        return cached.data;
    }

    
const params = new URLSearchParams({
    unitGroup: "metric",
    include: "current,days,hours",
    contentType: "json",
    elements: [
        "datetime",
        "datetimeEpoch",
        "temp",
        "tempmax",
        "tempmin",
        "feelslike",
        "humidity",
        "windspeed",
        "winddir",
        "visibility",
        "pressure",
        "uvindex",
        "precip",
        "precipprob",
        "preciptype",
        "cloudcover",
        "snow",
        "conditions",
        "icon",
        "description",
        "sunrise",
        "sunriseEpoch",
        "sunset",
        "sunsetEpoch",
        "moonphase"
    ].join(",")
});


    const url = `${BASE_URL}/${encodeURIComponent(city)}?${params}`;

    try {
        const response = await fetch(url);

        if (response.status === 400 || response.status === 404) {
            throw new Error("Location not found. Try another city.");
        }

        if (response.status === 429) {
            throw new Error("Too many requests. Please try again later.");
        }

        if (response.status === 401) {
            throw new Error("Weather API access is currently unavailable.");
        }

        if (!response.ok) {
            throw new Error("Unable to retrieve weather information.");
        }

        const data = await response.json();
        console.log("Raw daily weather:", data.days?.[0]);
        console.log("Raw current weather:", data.currentConditions);

        cache.set(cacheKey, {
            data,
            timestamp: Date.now()
        });

        return data;

    } catch (error) {
        if (error instanceof TypeError) {
            throw new Error("Network error. Check your internet connection.");
        }

        throw error;
    }
}

