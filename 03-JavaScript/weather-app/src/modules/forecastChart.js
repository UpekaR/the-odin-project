
const SVG_NS = "http://www.w3.org/2000/svg";

const metrics = {
    temperature: {
        label: "Temperature",
        suffix: "°"
    },
    humidity: {
        label: "Humidity",
        suffix: "%"
    },
    windSpeed: {
        label: "Wind speed",
        suffix: " km/h"
    },
    precipitationProbability: {
        label: "Chance of precipitation",
        suffix: "%"
    }
};

function svgElement(tag, attributes = {}) {
    const element = document.createElementNS(SVG_NS, tag);

    Object.entries(attributes).forEach(([key, value]) => {
        element.setAttribute(key, value);
    });

    return element;
}

export function renderForecastChart(
    container,
    hours,
    metric = "temperature",
    unit = "C"
) {
    container.replaceChildren();

    const points = hours
        .filter(hour => Number.isFinite(hour[metric]))
        .map(hour => ({
            time: hour.time,
            value: metric === "temperature" && unit === "F"
                ? hour[metric] * 9 / 5 + 32
                : hour[metric]
        }));

    if (points.length < 2) {
        container.textContent = "Not enough forecast data.";
        return;
    }

    const width = 900;
    const height = 300;

    const padding = {
        left: 65,
        right: 30,
        top: 35,
        bottom: 45
    };

    const values = points.map(point => point.value);

    let min = Math.min(...values);
    let max = Math.max(...values);

    if (min === max) {
        min -= 1;
        max += 1;
    }

    const range = max - min;

    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const getX = index =>
        padding.left + index / (points.length - 1) * chartWidth;

    const getY = value =>
        padding.top + (max - value) / range * chartHeight;

    const svg = svgElement("svg", {
        viewBox: `0 0 ${width} ${height}`,
        class: "forecast-svg",
        role: "img",
        "aria-label": metrics[metric].label + " forecast"
    });

    for (let i = 0; i <= 4; i++) {
        const value = min + range * i / 4;
        const y = getY(value);

        svg.appendChild(svgElement("line", {
            x1: padding.left,
            x2: width - padding.right,
            y1: y,
            y2: y,
            stroke: "currentColor",
            opacity: 0.13
        }));

        const label = svgElement("text", {
            x: padding.left - 12,
            y: y + 4,
            "text-anchor": "end",
            fill: "currentColor",
            "font-size": 12
        });

        label.textContent = Math.round(value)
            + metrics[metric].suffix;

        svg.appendChild(label);
    }

    const coordinates = points.map((point, index) =>
        `${getX(index)},${getY(point.value)}`
    );

    const area = svgElement("polygon", {
        points: [
            `${getX(0)},${height - padding.bottom}`,
            ...coordinates,
            `${getX(points.length - 1)},${height - padding.bottom}`
        ].join(" "),
        fill: "var(--accent)",
        opacity: 0.09
    });

    svg.appendChild(area);

    svg.appendChild(svgElement("polyline", {
        points: coordinates.join(" "),
        fill: "none",
        stroke: "var(--accent)",
        "stroke-width": 3,
        "stroke-linejoin": "round",
        "stroke-linecap": "round"
    }));

    const readout = document.createElement("p");
    readout.className = "chart-readout";
    readout.textContent = "Select a point to explore the forecast.";

    points.forEach((point, index) => {
        const circle = svgElement("circle", {
            cx: getX(index),
            cy: getY(point.value),
            r: 5,
            fill: "var(--accent)",
            tabindex: 0,
            role: "button",
            class: "chart-point"
        });

        const description =
            `${point.time?.slice(0, 5) || "—"} · ` +
            `${Math.round(point.value)}${metrics[metric].suffix}`;

        circle.setAttribute("aria-label", description);

        const title = svgElement("title");
        title.textContent = description;
        circle.appendChild(title);

        function showValue() {
            readout.textContent = description;
        }

        circle.addEventListener("mouseenter", showValue);
        circle.addEventListener("focus", showValue);
        circle.addEventListener("click", showValue);

        circle.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                showValue();
            }
        });

        svg.appendChild(circle);

        if (index % 4 === 0 || index === points.length - 1) {
            const label = svgElement("text", {
                x: getX(index),
                y: height - 15,
                fill: "currentColor",
                "font-size": 12,
                "text-anchor": "middle"
            });

            label.textContent = point.time?.slice(0, 5) || "—";

            svg.appendChild(label);
        }
    });

    container.append(svg, readout);
}
