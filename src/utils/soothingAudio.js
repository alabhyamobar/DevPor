const SONG_SRC = encodeURI("/audio/Snowman - Sia.mp3");
const SOOTHING_VOLUME = 0.12; // Soft, non-intrusive background level (~-18.4 dB for mastered pop tracks)

let audioEl = null;
let fadeRafId = null;

// Fallback WebAudio synth (used only if /audio/snowman.mp3 is not present yet)
let audioCtx = null;
let masterGain = null;
let usingFallbackSynth = false;

let isAudioMuted = false;
let isStarted = false;
const listeners = new Set();

const notifyListeners = () => {
  listeners.forEach((fn) => fn(isAudioMuted));
};

export const subscribeAudioState = (listener) => {
  listeners.add(listener);
  listener(isAudioMuted);
  return () => listeners.delete(listener);
};

const fadeElementVolume = (el, targetVolume, durationMs = 450, onDone) => {
  if (!el) return;
  if (fadeRafId !== null) {
    cancelAnimationFrame(fadeRafId);
    fadeRafId = null;
  }

  const startVol = el.volume;
  const startTime = performance.now();

  const step = (now) => {
    const t = Math.min(1, (now - startTime) / Math.max(1, durationMs));
    const eased = t * (2 - t); // ease-out quad
    el.volume = Math.max(0, Math.min(1, startVol + (targetVolume - startVol) * eased));
    if (t < 1) {
      fadeRafId = requestAnimationFrame(step);
    } else {
      fadeRafId = null;
      onDone?.();
    }
  };

  fadeRafId = requestAnimationFrame(step);
};

const startFallbackSynth = () => {
  if (usingFallbackSynth) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    audioCtx = new AudioContextClass();
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(isAudioMuted ? 0 : 0.1, audioCtx.currentTime);

    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(420, audioCtx.currentTime);

    masterGain.connect(filter);
    filter.connect(audioCtx.destination);

    const freqs = [138.59, 207.65, 277.18, 329.63, 415.3, 554.37];
    freqs.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const oscGain = audioCtx.createGain();
      osc.type = idx % 2 === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

      const lfo = audioCtx.createOscillator();
      const lfoGain = audioCtx.createGain();
      lfo.frequency.setValueAtTime(0.1 + idx * 0.03, audioCtx.currentTime);
      lfoGain.gain.setValueAtTime(0.03, audioCtx.currentTime);

      lfo.connect(oscGain.gain);
      lfo.start();

      oscGain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      osc.connect(oscGain);
      oscGain.connect(masterGain);
      osc.start();
    });

    usingFallbackSynth = true;
  } catch (err) {
    console.warn("AudioContext fallback warning:", err);
  }
};

export const initSoothingAudio = () => {
  if (isStarted) {
    if (audioEl && !isAudioMuted && audioEl.paused && !usingFallbackSynth) {
      audioEl
        .play()
        .then(() => fadeElementVolume(audioEl, SOOTHING_VOLUME, 800))
        .catch(() => {});
    }
    return;
  }

  try {
    const el = new Audio(SONG_SRC);
    el.loop = true;
    el.preload = "auto";
    el.volume = 0;

    el.addEventListener(
      "error",
      () => {
        if (!usingFallbackSynth) {
          audioEl = null;
          startFallbackSynth();
        }
      },
      { once: true },
    );

    audioEl = el;
    isStarted = true;

    if (!isAudioMuted) {
      const playPromise = el.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            if (!isAudioMuted && audioEl === el) {
              fadeElementVolume(el, SOOTHING_VOLUME, 1400);
            }
          })
          .catch(() => {
            // Browser blocked autoplay before user gesture; will start cleanly on next click
            isStarted = false;
          });
      }
    }
  } catch {
    isStarted = true;
    startFallbackSynth();
  }
};

export const toggleGlobalMute = () => {
  if (!isStarted) {
    initSoothingAudio();
  }
  isAudioMuted = !isAudioMuted;

  if (audioEl && !usingFallbackSynth) {
    if (isAudioMuted) {
      fadeElementVolume(audioEl, 0, 350, () => {
        if (isAudioMuted && audioEl) audioEl.pause();
      });
    } else {
      const playPromise = audioEl.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => fadeElementVolume(audioEl, SOOTHING_VOLUME, 500))
          .catch(() => {});
      } else {
        fadeElementVolume(audioEl, SOOTHING_VOLUME, 500);
      }
    }
  } else if (audioCtx && masterGain) {
    if (audioCtx.state === "suspended" && !isAudioMuted) {
      audioCtx.resume();
    }
    masterGain.gain.linearRampToValueAtTime(
      isAudioMuted ? 0 : 0.1,
      audioCtx.currentTime + 0.3,
    );
  }

  notifyListeners();
  return isAudioMuted;
};

export const isGlobalMuted = () => isAudioMuted;
