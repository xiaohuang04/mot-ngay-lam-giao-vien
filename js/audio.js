// js/audio.js - Bộ tổng hợp âm thanh Web Audio API (không cần file audio ngoài)
window.GameAudio = (function () {
  let ctx = null;
  let muted = false;

  try {
    muted = localStorage.getItem('pt24_muted') === '1';
  } catch (e) {
    muted = false;
  }

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'sine', volume = 0.12, delay = 0, slideTo = null) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoise(duration, volume = 0.05, delay = 0, filterFreq = 1800) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const bufferSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.4));
    }
    const noise = c.createBufferSource();
    noise.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    const gain = c.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    noise.start(now);
  }

  return {
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      try {
        localStorage.setItem('pt24_muted', muted ? '1' : '0');
      } catch (e) {}
      if (!muted) this.tap();
      return muted;
    },
    // Nhấn nút nhẹ nhàng
    tap() {
      playTone(520, 0.07, 'sine', 0.08, 0, 640);
    },
    // Tiếng trống trường (Tùng... tùng... tùng) + chuông vào lớp
    schoolBell() {
      playTone(130, 0.24, 'triangle', 0.2, 0, 72);
      playTone(130, 0.24, 'triangle', 0.18, 0.22, 72);
      playTone(130, 0.30, 'triangle', 0.22, 0.44, 68);
      playTone(659.25, 0.35, 'sine', 0.08, 0.65);
      playTone(880, 0.45, 'sine', 0.07, 0.78);
    },
    // Tiếng bút đỏ chấm bài
    penTick(good = true) {
      playNoise(0.07, 0.07, 0, 2600);
      if (good) {
        playTone(660, 0.09, 'sine', 0.09, 0.02, 880);
      } else {
        playTone(300, 0.14, 'triangle', 0.1, 0.02, 220);
      }
    },
    // Đánh dấu lưu ý đặc biệt
    flagBonus() {
      playTone(587.33, 0.1, 'sine', 0.11, 0);
      playTone(880, 0.14, 'sine', 0.11, 0.08);
      playTone(1174.66, 0.2, 'sine', 0.09, 0.16);
    },
    // Bắt bong bóng học sinh
    bubbleHit(pitchIndex = 0) {
      const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
      const f = scale[pitchIndex % scale.length];
      playTone(f, 0.12, 'sine', 0.11, 0, f * 1.15);
    },
    // Trượt / cảnh báo nhẹ
    miss() {
      playTone(230, 0.14, 'triangle', 0.09, 0, 165);
    },
    // Chuông thông báo / tiền về
    coin() {
      playTone(784, 0.1, 'sine', 0.1, 0);
      playTone(1046.5, 0.22, 'sine', 0.12, 0.09);
    },
    // Thông báo cảnh báo hạn chót / ốm
    alert() {
      playTone(440, 0.14, 'sawtooth', 0.05, 0);
      playTone(349.23, 0.24, 'sawtooth', 0.05, 0.16);
    },
    // Hợp âm Lo-fi cuối tuần chill
    chill() {
      const notes = [261.63, 329.63, 392.0, 493.88, 587.33];
      notes.forEach((n, idx) => {
        playTone(n, 0.75, 'sine', 0.06, idx * 0.11);
      });
    },
    // Chiến thắng / Tổng kết
    fanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        playTone(n, 0.28, 'triangle', 0.1, idx * 0.1);
      });
    }
  };
})();
