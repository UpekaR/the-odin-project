
import { fetchWeather } from "./weatherAPI.js";
import { processWeather } from "./weatherData.js";

import {
    getFavourites,
    toggleFavourite,
    getRecentSearches,
    clearRecentSearches
} from "./storage.js";

import {
    formatTemperature,
    formatTime,
    getWeatherIcon
} from "./utils.js";

import {
    applyTheme,
    getTemperatureTheme
} from "./themes.js";

import { renderForecastChart } from "./forecastChart.js";

export default class AdvancedUI {
    constructor({ searchWeather, effects, getUnit }) {
        this.searchWeather = searchWeather;
        this.effects = effects;
        this.getUnit = getUnit;

        this.weather = null;
        this.activeView = "overview";
        this.comparison = [];
        this.metric = "temperature";

        this.buildInterface();
        this.bindEvents();
        this.renderSavedCities();
    }

    buildInterface() {
        const dashboard = document.getElementById("dashboard");

        const layout = document.createElement("div");
        layout.className = "workspace-layout";

        dashboard.before(layout);

        layout.innerHTML = `
            <aside class="weather-sidebar glass">

                <p class="eyebrow">EXPLORE ATMOS.</p>

                <nav class="weather-navigation">

                    <button data-page="overview" class="selected">
                        <span>◫</span> Overview
                    </button>

                    <button data-page="forecast">
                        <span>⌁</span> Forecast
                    </button>

                    <button data-page="time-machine">
                        <span>◷</span> Time Machine
                    </button>

                    <button data-page="compare">
                        <span>◎</span> Compare Cities
                    </button>

                    <button data-page="my-cities">
                        <span>♡</span> My Cities
                    </button>

                    <button id="sidebar-window-btn">
                        <span>▣</span> Digital Window
                    </button>

                </nav>

                <div class="sidebar-bottom">
                    <p>Every sky tells a story.</p>
                    <small>Discover yours.</small>
                </div>

            </aside>

            <div class="workspace-content">

                <section id="forecast-page"
                    class="weather-page" hidden>

                    <div class="glass section">

                        <p class="eyebrow">LOOKING AHEAD</p>

                        <h2>Forecast analytics</h2>

                        <p class="section-description">
                            Explore the next 24 hours.
                        </p>

                        <div class="metric-controls">

                            <button data-metric="temperature"
                                class="selected">
                                Temperature
                            </button>

                            <button data-metric="humidity">
                                Humidity
                            </button>

                            <button data-metric="windSpeed">
                                Wind speed
                            </button>

                            <button
                                data-metric="precipitationProbability">
                                Rain chance
                            </button>

                        </div>

                        <div id="forecast-chart"></div>

                    </div>

                    <div class="glass section">
                        <h2>Forecast summary</h2>
                        <div id="forecast-summary"
                            class="details-grid">
                        </div>
                    </div>

                </section>

                <section id="time-machine-page"
                    class="weather-page" hidden>

                    <div class="glass section">

                        <p class="eyebrow">TRAVEL THROUGH TIME</p>

                        <h2>Weather Time Machine</h2>

                        <p class="section-description">
                            Explore tomorrow before it arrives.
                            Move the timeline to experience
                            the forecast.
                        </p>

                        <div class="time-machine-display">

                            <p id="machine-location"></p>

                            <div id="machine-icon">☀️</div>

                            <h3 id="machine-temperature">—</h3>

                            <p id="machine-conditions">—</p>

                            <strong id="machine-time">Now</strong>

                            <p id="machine-theme"></p>

                        </div>

                        <input
                            id="machine-slider"
                            type="range"
                            min="0"
                            max="23"
                            value="0"
                            aria-label="Forecast hour"
                        >

                        <div class="timeline-labels">
                            <span>Now</span>
                            <span>+6h</span>
                            <span>+12h</span>
                            <span>+18h</span>
                            <span>+24h</span>
                        </div>

                        <div class="machine-actions">

                            <button id="machine-reset"
                                class="action-btn">
                                Return to now
                            </button>

                        </div>

                        <p class="section-description">
                            Future conditions are forecasts,
                            not live observations.
                        </p>

                    </div>

                    <div class="glass section">

                        <h2>Conditions at this hour</h2>

                        <div id="machine-details"
                            class="details-grid">
                        </div>

                    </div>

                </section>

                <section id="compare-page"
                    class="weather-page" hidden>

                    <div class="glass section">

                        <p class="eyebrow">ONE WORLD, MANY SKIES</p>

                        <h2>Compare cities</h2>

                        <p class="section-description">
                            Explore up to four locations
                            side by side.
                        </p>

                        <form id="compare-form"
                            class="inline-form">

                            <input
                                id="compare-input"
                                placeholder="Add a city..."
                                aria-label="City to compare"
                                required
                            >

                            <button class="action-btn">
                                Add city
                            </button>

                        </form>

                        <p id="compare-status" role="status"></p>

                        <div class="quick-cities">

                            <button data-compare-city="Riga, Latvia">
                                Riga
                            </button>

                            <button data-compare-city="Colombo, Sri Lanka">
                                Colombo
                            </button>

                            <button data-compare-city="Milan, Italy">
                                Milan
                            </button>

                            <button data-compare-city="Rovaniemi, Finland">
                                Rovaniemi
                            </button>

                        </div>

                    </div>

                    <div id="comparison-grid"
                        class="comparison-grid">
                    </div>

                </section>

                <section id="my-cities-page"
                    class="weather-page" hidden>

                    <div class="glass section">

                        <p class="eyebrow">YOUR LITTLE WORLD</p>

                        <h2>Favourite cities</h2>

                        <p class="section-description">
                            Keep the places you love close.
                        </p>

                        <button id="save-current-city"
                            class="action-btn">
                            ♡ Save current city
                        </button>

                        <div id="favourite-cities"
                            class="saved-city-list">
                        </div>

                    </div>

                    <div class="glass section">

                        <div class="section-title-row">

                            <h2>Recent searches</h2>

                            <button id="clear-history"
                                class="small-btn">
                                Clear history
                            </button>

                        </div>

                        <div id="recent-cities"
                            class="saved-city-list">
                        </div>

                    </div>

                </section>

            </div>
        `;

        const content = layout.querySelector(".workspace-content");

        content.prepend(dashboard);

        this.layout = layout;
        this.dashboard = dashboard;

        const favouriteButton = document.createElement("button");

        favouriteButton.id = "hero-favourite-btn";
        favouriteButton.className = "action-btn";
        favouriteButton.textContent = "♡ Save city";

        document.querySelector(".hero-information")
            .appendChild(favouriteButton);
    }

    bindEvents() {
        this.layout.querySelectorAll("[data-page]")
            .forEach(button => {
                button.addEventListener("click", () => {
                    this.changeView(button.dataset.page);
                });
            });

        document.getElementById("sidebar-window-btn")
            .addEventListener("click", () => {
                document.getElementById("window-btn").click();
            });

        this.layout.querySelectorAll("[data-metric]")
            .forEach(button => {
                button.addEventListener("click", () => {
                    this.metric = button.dataset.metric;

                    this.layout.querySelectorAll("[data-metric]")
                        .forEach(item => {
                            item.classList.toggle(
                                "selected",
                                item === button
                            );
                        });

                    this.renderChart();
                });
            });

        document.getElementById("machine-slider")
            .addEventListener("input", event => {
                this.renderTimeMachine(
                    Number(event.target.value)
                );
            });

        document.getElementById("machine-reset")
            .addEventListener("click", () => {
                document.getElementById("machine-slider").value = 0;

                this.renderTimeMachine(0);
            });

        document.getElementById("compare-form")
            .addEventListener("submit", event => {
                event.preventDefault();

                const input =
                    document.getElementById("compare-input");

                this.addComparison(input.value);

                input.value = "";
            });

        this.layout.querySelectorAll("[data-compare-city]")
            .forEach(button => {
                button.addEventListener("click", () => {
                    this.addComparison(
                        button.dataset.compareCity
                    );
                });
            });

        [
            "hero-favourite-btn",
            "save-current-city"
        ].forEach(id => {
            document.getElementById(id)
                .addEventListener("click", () => {
                    if (!this.weather) return;

                    toggleFavourite(this.weather.location);

                    this.renderSavedCities();
                });
        });

        document.getElementById("clear-history")
            .addEventListener("click", () => {
                clearRecentSearches();

                this.renderSavedCities();
            });
    }

    changeView(view) {
        this.activeView = view;

        this.layout.querySelectorAll("[data-page]")
            .forEach(button => {
                const active = button.dataset.page === view;

                button.classList.toggle("selected", active);

                if (active) {
                    button.setAttribute("aria-current", "page");
                } else {
                    button.removeAttribute("aria-current");
                }
            });

        this.dashboard.hidden =
            view !== "overview" || !this.weather;

        this.layout.querySelectorAll(".weather-page")
            .forEach(page => {
                page.hidden = page.id !== `${view}-page`;
            });

        if (this.weather) {
            applyTheme(this.weather.current);

            this.effects.setWeather(this.weather.current);
        }

        if (view === "forecast") {
            this.renderChart();
        }

        if (view === "time-machine") {
            this.renderTimeMachine(
                Number(
                    document.getElementById("machine-slider").value
                )
            );
        }

        if (view === "my-cities") {
            this.renderSavedCities();
        }

        if (view === "compare") {
            this.renderComparison();
        }
    }

    setWeather(weather) {
        this.weather = weather;

        const slider =
            document.getElementById("machine-slider");

        slider.max = weather.hourly.length;
        slider.value = 0;

        this.renderSavedCities();

        this.changeView("overview");
    }

    refresh() {
        this.dashboard.hidden =
            this.activeView !== "overview" || !this.weather;

        this.renderComparison();

        if (this.activeView === "forecast") {
            this.renderChart();
        }

        if (this.activeView === "time-machine") {
            this.renderTimeMachine(
                Number(
                    document.getElementById("machine-slider").value
                )
            );
        }
    }

    renderChart() {
        if (!this.weather) return;

        renderForecastChart(
            document.getElementById("forecast-chart"),
            this.weather.hourly,
            this.metric,
            this.getUnit()
        );

        const hours = this.weather.hourly;

        const temperatures = hours
            .map(hour => hour.temperature)
            .filter(Number.isFinite);

        const humidity = hours
            .map(hour => hour.humidity)
            .filter(Number.isFinite);

        const wind = hours
            .map(hour => hour.windSpeed)
            .filter(Number.isFinite);

        const rain = hours
            .map(hour => hour.precipitationProbability)
            .filter(Number.isFinite);

        const unit = this.getUnit();

        this.renderDetails("forecast-summary", [
            [
                "Highest temperature",
                formatTemperature(
                    Math.max(...temperatures), unit
                )
            ],
            [
                "Lowest temperature",
                formatTemperature(
                    Math.min(...temperatures), unit
                )
            ],
            [
                "Average humidity",
                humidity.length
                    ? Math.round(
                        humidity.reduce((a, b) => a + b, 0)
                        / humidity.length
                    ) + "%"
                    : "—"
            ],
            [
                "Maximum wind",
                wind.length
                    ? Math.round(Math.max(...wind)) + " km/h"
                    : "—"
            ],
            [
                "Peak precipitation chance",
                rain.length
                    ? Math.max(...rain) + "%"
                    : "—"
            ]
        ]);
    }

    renderDetails(id, details) {
        const container = document.getElementById(id);

        container.replaceChildren();

        details.forEach(([label, value]) => {
            const card = document.createElement("article");
            card.className = "detail-card";

            const title = document.createElement("p");
            title.className = "detail-label";
            title.textContent = label;

            const heading = document.createElement("h3");
            heading.textContent = value;

            card.append(title, heading);

            container.appendChild(card);
        });
    }

   
renderTimeMachine(index) {
    if (!this.weather) return;

    const hour = index === 0
        ? this.weather.current
        : this.weather.hourly[index - 1];

    if (!hour) return;

    // Safely resolve the weather timestamp.

    const rawTimestamp =
        hour.timestamp ?? hour.datetimeEpoch;

    let timestamp = Number(rawTimestamp);

    if (
        rawTimestamp == null ||
        !Number.isFinite(timestamp) ||
        timestamp <= 0
    ) {
        timestamp = index === 0
            ? Date.now() / 1000
            : null;
    }

    // Support timestamps in milliseconds.

    if (timestamp !== null && timestamp > 1e12) {
        timestamp /= 1000;
    }

    let dateString = hour.date || "";

    if (timestamp !== null) {
        const date = new Date(timestamp * 1000);

        if (!Number.isNaN(date.getTime())) {
            try {
                const formatter = new Intl.DateTimeFormat(
                    "en-CA",
                    {
                        timeZone: this.weather.timezone || "UTC",
                        year: "numeric",
                        month: "2-digit",
                        day: "2-digit"
                    }
                );

                const parts = formatter.formatToParts(date);

                const getPart = type =>
                    parts.find(part => part.type === type)?.value;

                dateString =
                    `${getPart("year")}-${getPart("month")}-${getPart("day")}`;

            } catch {
                dateString = date.toISOString().slice(0, 10);
            }
        }
    }

    const day = this.weather.daily.find(
        item => item.date === dateString
    );

    const selectedWeather = {
        ...hour,
        timestamp,
        sunriseEpoch:
            day?.sunriseEpoch ?? hour.sunriseEpoch,
        sunsetEpoch:
            day?.sunsetEpoch ?? hour.sunsetEpoch
    };

    const theme = applyTheme(selectedWeather);

    this.effects.setWeather(selectedWeather);

    const unit = this.getUnit();

    const hourLabel = hour.time
        ? formatTime(hour.time)
        : `Forecast hour ${index}`;

    const displayTime = index === 0
        ? "Now"
        : [dateString, hourLabel].filter(Boolean).join(" · ");

    const values = {
        "machine-location": this.weather.location,

        "machine-icon":
            getWeatherIcon(hour.icon),

        "machine-temperature":
            formatTemperature(hour.temperature, unit) + unit,

        "machine-conditions":
            hour.conditions || "—",

        "machine-time": displayTime,

        "machine-theme": theme.name
    };

    Object.entries(values).forEach(([id, value]) => {
        document.getElementById(id).textContent = value;
    });

    const measurement = (value, suffix) =>
        Number.isFinite(value)
            ? Math.round(value) + suffix
            : "—";

    this.renderDetails("machine-details", [
        [
            "Feels like",
            formatTemperature(hour.feelsLike, unit)
        ],
        [
            "Humidity",
            measurement(hour.humidity, "%")
        ],
        [
            "Wind speed",
            measurement(hour.windSpeed, " km/h")
        ],
        [
            "Precipitation chance",
            measurement(hour.precipitationProbability, "%")
        ]
    ]);
}


    async addComparison(location) {
        const city = location.trim();

        const status =
            document.getElementById("compare-status");

        if (!city) return;

        if (this.comparisonLoading) return;

        if (this.comparison.length >= 4) {
            status.textContent =
                "Remove a city before adding another.";
            return;
        }

        this.comparisonLoading = true;

        status.textContent = `Fetching ${city}...`;

        try {
            const weather = processWeather(
                await fetchWeather(city)
            );

            const exists = this.comparison.some(
                item => item.location === weather.location
            );

            if (exists) {
                status.textContent = "This city is already added.";
                return;
            }

            this.comparison.push(weather);

            status.textContent = "";

            this.renderComparison();

        } catch (error) {
            status.textContent = error.message;

        } finally {
            this.comparisonLoading = false;
        }
    }

    renderComparison() {
        const container =
            document.getElementById("comparison-grid");

        container.replaceChildren();

        if (!this.comparison.length) {
            const empty = document.createElement("p");
            empty.className = "empty-message";
            empty.textContent =
                "Add your first city to start comparing.";

            container.appendChild(empty);
            return;
        }

        this.comparison.forEach((weather, index) => {
            const current = weather.current;

            const theme = getTemperatureTheme(
                current.temperature
            );

            const card = document.createElement("article");
            card.className = "comparison-card";

            card.style.background = `
                linear-gradient(
                    145deg,
                    ${theme.background},
                    ${theme.secondary}
                )
            `;

            const remove = document.createElement("button");
            remove.className = "remove-city";
            remove.textContent = "×";

            remove.setAttribute(
                "aria-label",
                `Remove ${weather.location}`
            );

            remove.addEventListener("click", () => {
                this.comparison.splice(index, 1);

                this.renderComparison();
            });

            const name = document.createElement("h3");
            name.textContent = weather.location;

            const icon = document.createElement("div");
            icon.className = "comparison-icon";
            icon.textContent = getWeatherIcon(current.icon);

            const temperature = document.createElement("p");
            temperature.className = "comparison-temperature";

            temperature.textContent = formatTemperature(
                current.temperature,
                this.getUnit()
            );

            const conditions = document.createElement("p");
            conditions.textContent = current.conditions || "—";

            const details = document.createElement("div");
            details.className = "comparison-details";

            const measurement = (value, suffix) =>
                Number.isFinite(value)
                    ? Math.round(value) + suffix
                    : "—";

            [
                [
                    "Feels like",
                    formatTemperature(
                        current.feelsLike,
                        this.getUnit()
                    )
                ],
                [
                    "Humidity",
                    measurement(current.humidity, "%")
                ],
                [
                    "Wind",
                    measurement(current.windSpeed, " km/h")
                ],
                [
                    "Visibility",
                    measurement(current.visibility, " km")
                ]
            ].forEach(([label, value]) => {
                const row = document.createElement("p");

                const text = document.createElement("span");
                text.textContent = label;

                const strong = document.createElement("strong");
                strong.textContent = value;

                row.append(text, strong);
                details.appendChild(row);
            });

            const explore = document.createElement("button");
            explore.className = "action-btn";
            explore.textContent = "Explore this city";

            explore.addEventListener("click", () => {
                this.searchWeather(weather.location);
            });

            card.append(
                remove,
                name,
                icon,
                temperature,
                conditions,
                details,
                explore
            );

            container.appendChild(card);
        });
    }

    renderSavedCities() {
        const favourites = getFavourites();

        const saved = this.weather
            && favourites.includes(this.weather.location);

        document.getElementById("hero-favourite-btn")
            .textContent = saved ? "♥ Saved city" : "♡ Save city";

        document.getElementById("save-current-city")
            .textContent = saved
                ? "♥ Remove current city"
                : "♡ Save current city";

        this.renderCityList(
            "favourite-cities",
            favourites,
            true
        );

        this.renderCityList(
            "recent-cities",
            getRecentSearches(),
            false
        );
    }

    renderCityList(id, cities, removable) {
        const container = document.getElementById(id);

        container.replaceChildren();

        if (!cities.length) {
            const message = document.createElement("p");
            message.className = "empty-message";

            message.textContent = removable
                ? "Your favourite places will appear here."
                : "Your search history is empty.";

            container.appendChild(message);
            return;
        }

        cities.forEach(city => {
            const row = document.createElement("div");
            row.className = "saved-city";

            const button = document.createElement("button");
            button.className = "city-name-btn";
            button.textContent = `◎  ${city}`;

            button.addEventListener("click", () => {
                this.searchWeather(city);
            });

            row.appendChild(button);

            if (removable) {
                const remove = document.createElement("button");
                remove.className = "small-btn";
                remove.textContent = "Remove";

                remove.addEventListener("click", () => {
                    toggleFavourite(city);

                    this.renderSavedCities();
                });

                row.appendChild(remove);
            }

            container.appendChild(row);
        });
    }
}
