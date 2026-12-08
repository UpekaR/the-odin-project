
import { getWeatherEffect } from "./themes.js";

class WeatherEffects {
    constructor() {
        this.canvas = document.getElementById("weather-canvas");
        this.ctx = this.canvas.getContext("2d");

        this.width = 0;
        this.height = 0;

        this.particles = [];
        this.effect = "sun";

        this.wind = 0;
        this.night = false;
        this.frame = 0;
        this.flash = 0;

        this.animationId = null;
        this.lastTime = 0;

        this.enabled = !window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        this.resize();

        window.addEventListener("resize", () => this.resize());

        document.addEventListener("visibilitychange", () => {
            if (document.hidden) {
                this.stop();
            } else if (this.enabled) {
                this.start();
            }
        });
    }

    resize() {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);

        this.width = window.innerWidth;
        this.height = window.innerHeight;

        this.canvas.width = this.width * ratio;
        this.canvas.height = this.height * ratio;

        this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    createParticles(count) {
        this.particles = Array.from({ length: count }, () => ({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            radius: Math.random() * 3 + 0.5,
            speed: Math.random() * 2 + 0.5,
            opacity: Math.random() * 0.6 + 0.2,
            phase: Math.random() * Math.PI * 2
        }));
    }

    setWeather(weather) {
        this.effect = getWeatherEffect(weather);

        const windSpeed = weather.windSpeed || 0;
        const direction = weather.windDirection || 0;

        this.wind = Math.sin(direction * Math.PI / 180)
            * Math.min(windSpeed / 10, 5) * -1;

        this.night = Boolean(
            weather.icon?.includes("night") ||
            document.body.classList.contains("night-mode")
        );

        const precipitation = weather.precipitation || 0;

        const counts = {
            snow:200,
            rain: 260,
            thunder: 220,
            sleet: 130,
            clouds: 9,
            fog: 7,
            wind: 55,
            night: 90,
            sun: 15
        };

        const extra = ["rain", "snow", "sleet", "thunder"]
            .includes(this.effect)
            ? precipitation * 15
            : 0;

        const mobileFactor = this.width < 600 ? 0.6 : 1;

        const count = Math.round(
            Math.min(280, (counts[this.effect] || 50) + extra)
            * mobileFactor
        );

        this.createParticles(count);

        this.flash = 0;

        if (this.enabled) {
            this.start();
        } else {
            this.clear();
        }
    }

    clear() {
        this.ctx.clearRect(0, 0, this.width, this.height);
    }

    wrapParticle(particle) {
        if (particle.y > this.height + 30) {
            particle.y = -30;
            particle.x = Math.random() * this.width;
        }

        if (particle.x > this.width + 100) {
            particle.x = -100;
        }

        if (particle.x < -100) {
            particle.x = this.width + 100;
        }
    }

    
drawSnow(delta, particles = this.particles) {
    const ctx = this.ctx;

    particles.forEach(particle => {
        particle.y += particle.speed * 0.8 * delta;

        particle.x += (
            this.wind * 0.4 +
            Math.sin(this.frame * 0.015 + particle.phase)
        ) * delta;

        ctx.beginPath();

        ctx.fillStyle =
            `rgba(255, 255, 255, ${particle.opacity})`;

        ctx.shadowColor = "rgba(255, 255, 255, 0.7)";
        ctx.shadowBlur = 3;

        ctx.arc(
            particle.x,
            particle.y,
            particle.radius * 1.5,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.shadowBlur = 0;

        this.wrapParticle(particle);
    });
}


    
drawRain(delta, particles = this.particles) {
    const ctx = this.ctx;

    particles.forEach(particle => {
        const drift = this.wind + 2;

        particle.y += particle.speed * 9 * delta;
        particle.x += drift * delta;

        ctx.beginPath();

        ctx.strokeStyle =
            `rgba(210, 235, 255, ${Math.max(0.45, particle.opacity)})`;

        ctx.lineWidth = Math.max(1.2, particle.radius * 0.7);
        ctx.lineCap = "round";

        ctx.moveTo(particle.x, particle.y);

        ctx.lineTo(
            particle.x + drift * 3,
            particle.y + 20 + particle.speed * 9
        );

        ctx.stroke();

        this.wrapParticle(particle);
    });
}


    drawClouds(delta, fog = false) {
        const ctx = this.ctx;

        this.particles.forEach(particle => {
            particle.x += (
                0.15 + Math.abs(this.wind) * 0.1
            ) * delta;

            const y = fog
                ? particle.y
                : particle.y * 0.45;

            const radius = this.width * (fog ? 0.4 : 0.25);

            const gradient = ctx.createRadialGradient(
                particle.x, y, 0,
                particle.x, y, radius
            );

            gradient.addColorStop(
                0,
                fog
                    ? "rgba(225, 235, 240, 0.16)"
                    : "rgba(220, 230, 240, 0.12)"
            );

            gradient.addColorStop(1, "rgba(255,255,255,0)");

            ctx.fillStyle = gradient;

            ctx.fillRect(
                particle.x - radius,
                y - radius,
                radius * 2,
                radius * 2
            );

            if (particle.x > this.width + radius) {
                particle.x = -radius;
            }
        });
    }

    drawStars() {
        const ctx = this.ctx;

        this.particles.forEach(particle => {
            const opacity = 0.45 + Math.sin(
                this.frame * 0.025 + particle.phase
            ) * 0.3;

            ctx.beginPath();

            ctx.fillStyle =
                `rgba(240, 245, 255, ${opacity})`;

            ctx.arc(
                particle.x,
                particle.y * 0.7,
                particle.radius * 0.45,
                0,
                Math.PI * 2
            );

            ctx.fill();
        });

        const x = this.width * 0.82;
        const y = this.height * 0.15;

        const glow = ctx.createRadialGradient(
            x, y, 10,
            x, y, 150
        );

        glow.addColorStop(0, "rgba(210,225,255,0.2)");
        glow.addColorStop(1, "rgba(210,225,255,0)");

        ctx.fillStyle = glow;
        ctx.fillRect(x - 150, y - 150, 300, 300);

        ctx.beginPath();
        ctx.fillStyle = "#e3eaff";
        ctx.arc(x, y, 28, 0, Math.PI * 2);
        ctx.fill();
    }

    drawSun() {
        const ctx = this.ctx;

        const x = this.width * 0.83;
        const y = this.height * 0.13;

        const radius = Math.max(this.width, this.height) * 0.6;

        const gradient = ctx.createRadialGradient(
            x, y, 0,
            x, y, radius
        );

        gradient.addColorStop(0, "rgba(255,239,180,0.5)");
        gradient.addColorStop(0.25, "rgba(255,215,120,0.15)");
        gradient.addColorStop(1, "rgba(255,215,120,0)");

        ctx.fillStyle = gradient;

        ctx.fillRect(0, 0, this.width, this.height);

        ctx.beginPath();
        ctx.fillStyle = "rgba(255,244,200,0.85)";
        ctx.arc(x, y, 35, 0, Math.PI * 2);
        ctx.fill();
    }

    drawWind(delta) {
        const ctx = this.ctx;

        this.particles.forEach(particle => {
            particle.x += (
                particle.speed * 3 +
                Math.abs(this.wind)
            ) * delta;

            ctx.beginPath();

            ctx.strokeStyle =
                `rgba(220,240,255,${particle.opacity * 0.3})`;

            ctx.moveTo(particle.x, particle.y);

            ctx.quadraticCurveTo(
                particle.x + 30,
                particle.y - 7,
                particle.x + 65,
                particle.y
            );

            ctx.stroke();

            this.wrapParticle(particle);
        });
    }

    drawLightning(delta) {
        // Occasional, low-intensity lightning glow.

        if (Math.random() < 0.0015 * delta && this.flash <= 0) {
            this.flash = 0.16;
        }

        if (this.flash > 0) {
            this.ctx.fillStyle =
                `rgba(210,220,255,${this.flash})`;

            this.ctx.fillRect(
                0, 0, this.width, this.height
            );

            this.flash = Math.max(
                0,
                this.flash - 0.006 * delta
            );
        }
    }

    animate(time) {
        if (!this.enabled || document.hidden) {
            this.animationId = null;
            return;
        }

        const delta = this.lastTime
            ? Math.min((time - this.lastTime) / 16.67, 2)
            : 1;

        this.lastTime = time;
        this.frame += delta;

        this.clear();

        switch (this.effect) {
            case "snow":
                this.drawSnow(delta);
                break;

            case "rain":
                this.drawRain(delta);
                break;

            case "thunder":
                this.drawRain(delta);
                this.drawLightning(delta);
                break;

            case "sleet":
                this.drawSnow(
                    delta,
                    this.particles.slice(0, 60)
                );

                this.drawRain(
                    delta,
                    this.particles.slice(60)
                );
                break;

            case "clouds":
                this.drawClouds(delta);
                break;

            case "fog":
                this.drawClouds(delta, true);
                break;

            case "wind":
                this.drawWind(delta);
                break;

            case "night":
                this.drawStars();
                break;

            default:
                if (this.night) {
                    this.drawStars();
                } else {
                    this.drawSun();
                }
        }

        this.animationId = requestAnimationFrame(
            nextTime => this.animate(nextTime)
        );
    }

    start() {
        if (
            !this.enabled ||
            this.animationId !== null ||
            document.hidden
        ) {
            return;
        }

        this.lastTime = 0;

        this.animationId = requestAnimationFrame(
            time => this.animate(time)
        );
    }

    stop() {
        if (this.animationId !== null) {
            cancelAnimationFrame(this.animationId);
        }

        this.animationId = null;
    }

    toggle() {
        this.enabled = !this.enabled;

        if (this.enabled) {
            this.start();
        } else {
            this.stop();
            this.clear();
        }

        return this.enabled;
    }
}

export default WeatherEffects;
