import "./intelligence.css";
import {
    initializeIntelligence,
    updateIntelligence
} from "./modules/intelligence.js";
import "./style.css";
import "./advanced.css";

import { fetchWeather } from "./modules/weatherAPI.js";
import { processWeather } from "./modules/weatherData.js";
import { renderWeather } from "./modules/weatherUI.js";
import WeatherEffects from "./modules/weatherEffects.js";
import AdvancedUI from "./modules/advancedUI.js";

import { addRecentSearch } from "./modules/storage.js";

const effects = new WeatherEffects();

const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const status = document.getElementById("status");
const loading = document.getElementById("loading");

const celsiusButton = document.getElementById("celsius-btn");
const fahrenheitButton = document.getElementById("fahrenheit-btn");
const effectsButton = document.getElementById("effects-btn");

let currentWeather = null;
let requestId = 0;

function readPreference(key, fallback) {
    try {
        return localStorage.getItem(key) || fallback;
    } catch {
        return fallback;
    }
}

function savePreference(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch {
        console.warn("Preferences could not be saved.");
    }
}

let unit = readPreference("atmos-unit", "C") === "F"
    ? "F"
    : "C";

const advancedUI = new AdvancedUI({
    searchWeather,
    effects,
    getUnit: () => unit
});

initializeIntelligence(advancedUI, () => unit);

function updateUnitButtons() {
    celsiusButton.classList.toggle(
        "active",
        unit === "C"
    );

    fahrenheitButton.classList.toggle(
        "active",
        unit === "F"
    );

    celsiusButton.setAttribute(
        "aria-pressed",
        unit === "C"
    );

    fahrenheitButton.setAttribute(
        "aria-pressed",
        unit === "F"
    );
}

function updateEffectsButton() {
    effectsButton.classList.toggle(
        "disabled-effect",
        !effects.enabled
    );

    effectsButton.setAttribute(
        "aria-pressed",
        effects.enabled
    );

    effectsButton.title = effects.enabled
        ? "Disable weather animations"
        : "Enable weather animations";

    document.body.classList.toggle(
        "effects-disabled",
        !effects.enabled
    );
}

async function searchWeather(location) {
    const city = location.trim();

    if (!city) return;

    const id = ++requestId;

    loading.hidden = false;
    status.textContent = "";

    try {
        const rawData = await fetchWeather(city);

        if (id !== requestId) return;

        currentWeather = processWeather(rawData);

        renderWeather(currentWeather, unit);

        addRecentSearch(currentWeather.location);

        advancedUI.setWeather(currentWeather);

        updateIntelligence(currentWeather);

        savePreference("atmos-last-city", city);

        input.value = "";

        console.log("Atmos weather:", currentWeather);

    } catch (error) {
        if (id !== requestId) return;

        status.textContent = error.message;

        console.error(error);

    } finally {
        if (id === requestId) {
            loading.hidden = true;
        }
    }
}

function changeUnit(newUnit) {
    unit = newUnit;

    savePreference("atmos-unit", unit);

    updateUnitButtons();

    if (currentWeather) {
        renderWeather(currentWeather, unit);

        advancedUI.refresh();
        updateIntelligence(currentWeather);
    }
}

function openWindowMode() {
    if (!currentWeather) return;

    advancedUI.changeView("overview");

    document.body.classList.add("window-mode");

    document.getElementById("window-overlay")
        .hidden = false;

    document.getElementById("close-window-btn")
        .focus();
}

function closeWindowMode() {
    document.body.classList.remove("window-mode");

    document.getElementById("window-overlay")
        .hidden = true;

    document.getElementById("window-btn").focus();
}

form.addEventListener("submit", event => {
    event.preventDefault();

    searchWeather(input.value);
});

celsiusButton.addEventListener(
    "click",
    () => changeUnit("C")
);

fahrenheitButton.addEventListener(
    "click",
    () => changeUnit("F")
);

effectsButton.addEventListener("click", () => {
    effects.toggle();

    updateEffectsButton();
});

document.getElementById("window-btn")
    .addEventListener("click", openWindowMode);

document.getElementById("close-window-btn")
    .addEventListener("click", closeWindowMode);

document.addEventListener("keydown", event => {
    if (
        event.key === "Escape" &&
        document.body.classList.contains("window-mode")
    ) {
        closeWindowMode();
    }
});

updateUnitButtons();
updateEffectsButton();

searchWeather(
    readPreference("atmos-last-city", "Riga, Latvia")
);
