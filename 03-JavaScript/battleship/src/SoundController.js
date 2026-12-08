export class SoundController {
    constructor() {
        this.context = null;
        this.enabled = true;
        this.volume = 0.25;
    }

    async initialize() {
        try {
            if (!this.context) {
                const AudioContext =
                    window.AudioContext ||
                    window.webkitAudioContext;

                if (!AudioContext) {
                    return false;
                }

                this.context = new AudioContext();
            }

            if (this.context.state === "suspended") {
                await this.context.resume();
            }

            return this.context.state === "running";

        } catch {
            return false;
        }
    }

    toggle() {
        this.enabled = !this.enabled;

        return this.enabled;
    }

    setVolume(value) {
        if (!Number.isFinite(value)) {
            return;
        }

        this.volume = Math.max(
            0,
            Math.min(1, value)
        );
    }

    tone(
        frequency,
        duration = 0.15,
        type = "sine",
        delay = 0,
        intensity = 1
    ) {
        if (!this.enabled || !this.context) {
            return;
        }

        const oscillator =
            this.context.createOscillator();

        const gain =
            this.context.createGain();

        const start =
            this.context.currentTime + delay;

        oscillator.type = type;

        oscillator.frequency.setValueAtTime(
            frequency,
            start
        );

        gain.gain.setValueAtTime(0, start);

        gain.gain.linearRampToValueAtTime(
            this.volume * intensity,
            start + 0.01
        );

        gain.gain.linearRampToValueAtTime(
            0,
            start + duration
        );

        oscillator.connect(gain);

        gain.connect(this.context.destination);

        oscillator.start(start);

        oscillator.stop(start + duration);
    }

    noise(duration = 0.25, intensity = 0.5) {
        if (!this.enabled || !this.context) {
            return;
        }

        const sampleRate = this.context.sampleRate;

        const length = Math.floor(
            sampleRate * duration
        );

        const buffer = this.context.createBuffer(
            1,
            length,
            sampleRate
        );

        const data = buffer.getChannelData(0);

        for (let i = 0; i < length; i++) {
            data[i] =
                (Math.random() * 2 - 1) *
                (1 - i / length);
        }

        const source =
            this.context.createBufferSource();

        const filter =
            this.context.createBiquadFilter();

        const gain =
            this.context.createGain();

        source.buffer = buffer;

        filter.type = "lowpass";
        filter.frequency.value = 700;

        gain.gain.value =
            this.volume * intensity;

        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.context.destination);

        source.start();
    }

    async play(sound) {
        if (!this.enabled) {
            return;
        }

        const ready = await this.initialize();

        if (!ready || !this.enabled) {
            return;
        }

        switch (sound) {
            case "click":
                this.tone(650, 0.06, "sine");
                break;

            case "placement":
                this.tone(440, 0.1, "triangle");
                this.tone(660, 0.15, "triangle", 0.08);
                break;

            case "rotate":
                this.tone(520, 0.08, "triangle");
                this.tone(390, 0.08, "triangle", 0.07);
                break;

            case "miss":
                this.noise(0.3, 0.6);
                this.tone(180, 0.2, "sine");
                break;

            case "hit":
                this.noise(0.3, 0.9);
                this.tone(110, 0.2, "sawtooth", 0, 0.5);
                break;

            case "sunk":
                this.noise(0.7, 1);
                this.tone(120, 0.3, "triangle");
                this.tone(80, 0.5, "triangle", 0.2);
                this.tone(50, 0.6, "sine", 0.4);
                break;

            case "start":
                this.tone(330, 0.2, "triangle");
                this.tone(440, 0.2, "triangle", 0.2);
                this.tone(660, 0.4, "triangle", 0.4);
                break;

            case "victory":
                [523, 659, 784, 1047].forEach(
                    (frequency, index) => {
                        this.tone(
                            frequency,
                            0.35,
                            "triangle",
                            index * 0.18
                        );
                    }
                );
                break;

            case "defeat":
                [440, 349, 294, 220].forEach(
                    (frequency, index) => {
                        this.tone(
                            frequency,
                            0.4,
                            "triangle",
                            index * 0.25
                        );
                    }
                );
                break;

            case "error":
                this.tone(150, 0.15, "square", 0, 0.3);
                break;
        }
    }
}