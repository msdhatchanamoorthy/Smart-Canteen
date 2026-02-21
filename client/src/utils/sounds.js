// Micro sound effects using Web Audio API (no external files needed)
const AudioContext = window.AudioContext || window.webkitAudioContext;

const playTone = (frequency, duration, type = 'sine', volume = 0.1) => {
    try {
        const ctx = new AudioContext();
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
        gainNode.gain.setValueAtTime(volume, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + duration);
    } catch (e) {
        // Audio not supported, silently fail
    }
};

export const sounds = {
    addToCart: () => {
        playTone(440, 0.1, 'sine', 0.08);
        setTimeout(() => playTone(660, 0.1, 'sine', 0.06), 80);
    },

    orderSuccess: () => {
        [523, 659, 784, 1047].forEach((freq, i) => {
            setTimeout(() => playTone(freq, 0.15, 'sine', 0.1), i * 100);
        });
    },

    paymentSuccess: () => {
        [784, 988, 1175].forEach((freq, i) => {
            setTimeout(() => playTone(freq, 0.2, 'triangle', 0.08), i * 120);
        });
    },

    notification: () => {
        playTone(880, 0.05, 'sine', 0.05);
        setTimeout(() => playTone(880, 0.1, 'sine', 0.05), 120);
    },

    error: () => {
        playTone(150, 0.3, 'sawtooth', 0.05);
    },
};
