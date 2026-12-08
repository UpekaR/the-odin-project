
function toNumber(value) {
    if (value === null || value === undefined || value === "") {
        return null;
    }

    const number = Number(value);

    return Number.isFinite(number) ? number : null;
}

function processConditions(data) {
    return {
        time: data.datetime,
        timestamp: toNumber(data.datetimeEpoch),
        temperature: toNumber(data.temp),
        feelsLike: toNumber(data.feelslike),
        humidity: toNumber(data.humidity),
        windSpeed: toNumber(data.windspeed),
        windDirection: toNumber(data.winddir),
        visibility: toNumber(data.visibility),
        pressure: toNumber(data.pressure),
        uvIndex: toNumber(data.uvindex),
        precipitation: toNumber(data.precip),
        precipitationProbability: toNumber(data.precipprob),
        precipitationType: data.preciptype || [],
        cloudCover: toNumber(data.cloudcover),
        snow: toNumber(data.snow),
        conditions: data.conditions,
        icon: data.icon
    };
}

function getLocalDateTime(timezone) {
    const formatter = new Intl.DateTimeFormat("en-CA", {
        timeZone: timezone || "UTC",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23"
    });

    const parts = formatter.formatToParts(new Date());

    const get = type =>
        parts.find(part => part.type === type)?.value;

    return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}:${get("second")}`;
}

export function processWeather(data) {
    if (!data.currentConditions || !data.days?.length) {
        throw new Error("Weather information is incomplete.");
    }

    const current = data.currentConditions;
    const today = data.days[0];

    const currentTimestamp = toNumber(current.datetimeEpoch);

    const localNow = getLocalDateTime(data.timezone);

    // Collect hourly records and preserve their dates.

    const allHours = data.days.flatMap(day =>
        (day.hours || []).map(hour => ({
            ...processConditions(hour),
            date: day.datetime,
            sunrise: day.sunrise,
            sunset: day.sunset,
            sunriseEpoch: toNumber(day.sunriseEpoch),
            sunsetEpoch: toNumber(day.sunsetEpoch)
        }))
    );

    // Select the next 24 forecast hours.
    // Use local date and time when timestamps are unavailable.

    const hourly = allHours
        .filter(hour => {
            if (
                hour.timestamp !== null &&
                currentTimestamp !== null
            ) {
                return hour.timestamp >= currentTimestamp;
            }

            if (hour.date && hour.time) {
                return `${hour.date}T${hour.time}` >= localNow;
            }

            return false;
        })
        .slice(0, 24);

    const daily = data.days.slice(0, 7).map(day => ({
        ...processConditions(day),
        date: day.datetime,
        minimum: toNumber(day.tempmin),
        maximum: toNumber(day.tempmax),
        sunrise: day.sunrise,
        sunset: day.sunset,
        sunriseEpoch: toNumber(day.sunriseEpoch),
        sunsetEpoch: toNumber(day.sunsetEpoch),
        moonPhase: day.moonphase,
        description: day.description
    }));

    // Debugging information.

    console.log("Total hourly records:", allHours.length);
    console.log("Upcoming forecast hours:", hourly.length);
    console.table(hourly);

    return {
        location: data.resolvedAddress,
        latitude: data.latitude,
        longitude: data.longitude,
        timezone: data.timezone,
        description: data.description,

        current: {
            ...processConditions(current),
            date: today.datetime,
            minimum: toNumber(today.tempmin),
            maximum: toNumber(today.tempmax),
            sunrise: current.sunrise || today.sunrise,
            sunset: current.sunset || today.sunset,
            sunriseEpoch: toNumber(
                current.sunriseEpoch || today.sunriseEpoch
            ),
            sunsetEpoch: toNumber(
                current.sunsetEpoch || today.sunsetEpoch
            ),
            moonPhase: today.moonphase
        },

        hourly,
        daily
    };
}
