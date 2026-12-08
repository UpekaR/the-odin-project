
import { formatTemperature, formatTime } from "./utils.js";

let weather = null;
let getUnit = () => "C";

let audioContext;
let audioSource;
let audioGain;
let audioFilter;

function getClothing(current) {
    const temperature =
        current.feelsLike ?? current.temperature;

    const clothes = [];

    if (!Number.isFinite(temperature)) {
        return ["Temperature data unavailable"];
    }

    if (temperature < -10) {
        clothes.push("Thermal layers", "Heavy winter coat",
            "Winter boots", "Gloves and scarf");
    } else if (temperature < 0) {
        clothes.push("Winter coat", "Warm trousers",
            "Boots", "Gloves");
    } else if (temperature < 10) {
        clothes.push("Warm jacket", "Sweater",
            "Long trousers");
    } else if (temperature < 20) {
        clothes.push("Light jacket", "Comfortable layers",
            "Sneakers");
    } else if (temperature < 28) {
        clothes.push("Light clothing", "T-shirt",
            "Comfortable shoes");
    } else {
        clothes.push("Breathable clothing", "Sun hat",
            "Sunglasses");
    }

    if (
        current.icon?.includes("rain") ||
        current.precipitationProbability >= 50
    ) {
        clothes.push("Umbrella", "Waterproof shoes");
    }

    if (current.windSpeed >= 30) {
        clothes.push("Windproof outer layer");
    }

    if (current.uvIndex >= 3) {
        clothes.push("Sunscreen");
    }

    return clothes;
}

function getOutdoorHours(hours) {
    return hours
        .filter(hour =>
            Number.isFinite(hour.temperature) &&
            Number.isFinite(hour.precipitationProbability) &&
            Number.isFinite(hour.windSpeed) &&
            hour.precipitationProbability <= 30 &&
            hour.windSpeed <= 25 &&
            hour.temperature >= 5 &&
            hour.temperature <= 28
        )
        .slice(0, 5);
}

function getRainWindows(hours) {
    return hours
        .filter(hour =>
            Number.isFinite(hour.precipitationProbability) &&
            hour.precipitationProbability <= 20
        )
        .slice(0, 6);
}

function shiftTime(time, minutes) {
    if (!time) return "—";

    const [hours, mins] = time.split(":").map(Number);

    if (!Number.isFinite(hours) || !Number.isFinite(mins)) {
        return "—";
    }

    const total = (
        hours * 60 + mins + minutes + 1440
    ) % 1440;

    return `${String(Math.floor(total / 60)).padStart(2, "0")}:${
        String(total % 60).padStart(2, "0")
    }`;
}

function getMoonPhase() {
    const reference = Date.UTC(2000, 0, 6, 18, 14);

    const cycle = 29.53058867;

    const days = (Date.now() - reference) / 86400000;

    const age = ((days % cycle) + cycle) % cycle;

    const phases = [
        ["🌑", "New moon"],
        ["🌒", "Waxing crescent"],
        ["🌓", "First quarter"],
        ["🌔", "Waxing gibbous"],
        ["🌕", "Full moon"],
        ["🌖", "Waning gibbous"],
        ["🌗", "Last quarter"],
        ["🌘", "Waning crescent"]
    ];

    const index = Math.round(age / cycle * 8) % 8;

    const illumination =
        (1 - Math.cos(2 * Math.PI * age / cycle)) / 2;

    return {
        icon: phases[index][0],
        name: phases[index][1],
        illumination: Math.round(illumination * 100),
        age: age.toFixed(1)
    };
}

function createCard(title, value, description) {
    const card = document.createElement("article");
    card.className = "intelligence-card";

    const heading = document.createElement("p");
    heading.className = "detail-label";
    heading.textContent = title;

    const main = document.createElement("h3");
    main.textContent = value;

    const text = document.createElement("p");
    text.className = "intelligence-description";
    text.textContent = description;

    card.append(heading, main, text);

    return card;
}

function renderHours(container, hours, emptyMessage) {
    container.replaceChildren();

    if (!hours.length) {
        container.textContent = emptyMessage;
        return;
    }

    hours.forEach(hour => {
        container.appendChild(
            createCard(
                [hour.date, formatTime(hour.time)]
                    .filter(Boolean).join(" · "),
                formatTemperature(hour.temperature, getUnit()),
                `${hour.precipitationProbability}% precipitation chance`
            )
        );
    });
}

function stopAudio() {
    if (audioSource) {
        audioSource.stop();
        audioSource.disconnect();
        audioSource = null;
    }
}

async function playAudio(type) {
    stopAudio();

    if (type === "off") return;

    const Audio = window.AudioContext ||
        window.webkitAudioContext;

    if (!Audio) {
        throw new Error("Audio is not supported in this browser.");
    }

    if (!audioContext) {
        audioContext = new Audio();
    }

    await audioContext.resume();

    stopAudio();

    const bufferSize = audioContext.sampleRate * 4;

    const buffer = audioContext.createBuffer(
        1, bufferSize, audioContext.sampleRate
    );

    const output = buffer.getChannelData(0);

    let last = 0;

    for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;

        if (type === "rain") {
            output[i] = white * 0.5;
        } else {
            last = (last + 0.02 * white) / 1.02;
            output[i] = last * 3.5;
        }
    }

    audioSource = audioContext.createBufferSource();
    audioSource.buffer = buffer;
    audioSource.loop = true;

    audioFilter = audioContext.createBiquadFilter();

    audioFilter.type = "lowpass";

    audioFilter.frequency.value = {
        rain: 3000,
        wind: 450,
        storm: 180
    }[type] || 1000;

    audioGain = audioContext.createGain();

    audioGain.gain.value =
        Number(document.getElementById("ambient-volume").value) / 100
        * 0.35;

    audioSource.connect(audioFilter);
    audioFilter.connect(audioGain);
    audioGain.connect(audioContext.destination);

    audioSource.start();
}

export function updateIntelligence(data) {
    weather = data;

    if (!weather) return;

    const current = weather.current;

    const clothes = document.getElementById("clothing-list");

    clothes.replaceChildren();

    getClothing(current).forEach(item => {
        const tag = document.createElement("span");
        tag.className = "clothing-tag";
        tag.textContent = item;

        clothes.appendChild(tag);
    });

    document.getElementById("lifestyle-location")
        .textContent = weather.location;

    renderHours(
        document.getElementById("outdoor-hours"),
        getOutdoorHours(weather.hourly),
        "No forecast hours match the preferred outdoor conditions."
    );

    renderHours(
        document.getElementById("rain-windows"),
        getRainWindows(weather.hourly),
        "No low-precipitation hours found."
    );

    const sunrise = current.sunrise ||
        weather.daily[0]?.sunrise;

    const sunset = current.sunset ||
        weather.daily[0]?.sunset;

    document.getElementById("morning-golden")
        .textContent = sunrise
            ? `${formatTime(sunrise)} – ${shiftTime(sunrise, 60)}`
            : "Unavailable";

    document.getElementById("evening-golden")
        .textContent = sunset
            ? `${shiftTime(sunset, -60)} – ${formatTime(sunset)}`
            : "Unavailable";

    const moon = getMoonPhase();

    document.getElementById("moon-icon")
        .textContent = moon.icon;

    document.getElementById("moon-name")
        .textContent = moon.name;

    document.getElementById("moon-illumination")
        .textContent = `Approximately ${moon.illumination}% illuminated`;

    document.getElementById("moon-age")
        .textContent = `${moon.age} days into the lunar cycle`;
}

export function initializeIntelligence(advancedUI, unitGetter) {
    getUnit = unitGetter;

    const navigation = document.querySelector(".weather-navigation");

    const button = document.createElement("button");

    button.dataset.page = "lifestyle";
    button.innerHTML = "<span>✧</span> Lifestyle";

    navigation.insertBefore(
        button,
        document.getElementById("sidebar-window-btn")
    );

    const page = document.createElement("section");

    page.id = "lifestyle-page";
    page.className = "weather-page";
    page.hidden = true;

    page.innerHTML = `
        <section class="glass section">
            <p class="eyebrow">YOUR DAY, DECODED</p>
            <h2>Atmos. Intelligence</h2>
            <p id="lifestyle-location"></p>
            <p class="section-description">
                A little help planning your day around the sky.
            </p>
        </section>

        <section class="glass section">
            <p class="eyebrow">DRESS FOR THE SKY</p>
            <h2>What to wear</h2>
            <div id="clothing-list" class="clothing-list"></div>
        </section>

        <section class="glass section">
            <p class="eyebrow">STEP OUTSIDE</p>
            <h2>Outdoor planner</h2>
            <p class="section-description">
                Forecast hours matching mild temperatures,
                lighter winds and lower precipitation chances.
            </p>
            <div id="outdoor-hours" class="intelligence-grid"></div>
        </section>

        <section class="glass section">
            <p class="eyebrow">DODGE THE DROPS</p>
            <h2>Rain Window</h2>
            <p class="section-description">
                Forecast hours with a precipitation chance
                of 20% or less. Dry weather is not guaranteed.
            </p>
            <div id="rain-windows" class="intelligence-grid"></div>
        </section>

        <section class="glass section">
            <p class="eyebrow">CHASE THE LIGHT</p>
            <h2>Golden Hour Finder</h2>

            <div class="golden-grid">
                <article class="golden-card morning">
                    <div>🌅</div>
                    <p>Morning light</p>
                    <h3 id="morning-golden">—</h3>
                </article>

                <article class="golden-card evening">
                    <div>🌇</div>
                    <p>Evening light</p>
                    <h3 id="evening-golden">—</h3>
                </article>
            </div>

            <p class="section-description">
                Approximate one-hour photography windows
                after sunrise and before sunset.
            </p>
        </section>

        <section class="glass section">
            <p class="eyebrow">BEYOND OUR SKY</p>
            <h2>Moon phase</h2>

            <div class="moon-display">
                <div id="moon-icon">🌙</div>
                <h3 id="moon-name">—</h3>
                <p id="moon-illumination">—</p>
                <p id="moon-age">—</p>
            </div>

            <p class="section-description">
                Approximate astronomical calculation.
            </p>
        </section>

        <section class="glass section">
            <p class="eyebrow">SOUND OF THE SKY</p>
            <h2>Ambient Studio</h2>

            <p class="section-description">
                Relax, study or work with atmospheric sounds.
            </p>

            <div class="ambient-controls">
                <button data-sound="rain">🌧 Rain</button>
                <button data-sound="wind">💨 Wind</button>
                <button data-sound="storm">⛈ Storm ambience</button>
                <button data-sound="off" class="selected">
                    ■ Stop
                </button>
            </div>

            <label for="ambient-volume">Volume</label>

            <input id="ambient-volume"
                type="range"
                min="0"
                max="100"
                value="35">

            <p id="audio-status" role="status">
                Ambient audio is off.
            </p>
        </section>
    `;

    document.querySelector(".workspace-content")
        .appendChild(page);

    button.addEventListener("click", () => {
        advancedUI.changeView("lifestyle");
        updateIntelligence(weather);
    });

    page.querySelectorAll("[data-sound]").forEach(control => {
        control.addEventListener("click", async () => {
            const status = document.getElementById("audio-status");

            try {
                await playAudio(control.dataset.sound);

                page.querySelectorAll("[data-sound]")
                    .forEach(item => {
                        item.classList.toggle(
                            "selected", item === control
                        );
                    });

                status.textContent =
                    control.dataset.sound === "off"
                        ? "Ambient audio is off."
                        : `Playing ${control.dataset.sound} ambience.`;

            } catch (error) {
                status.textContent = error.message;
            }
        });
    });

    document.getElementById("ambient-volume")
        .addEventListener("input", event => {
            if (audioGain) {
                audioGain.gain.value =
                    Number(event.target.value) / 100 * 0.35;
            }
        });
}
