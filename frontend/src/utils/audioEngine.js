import { birthdayData } from '../data';

class RomanticAudioEngine {
  constructor() {
    this.playlist = birthdayData?.music?.playlist || [];
    this.currentIndex = 0;
    this.volume = 0.6;
    this.audioElement = null;
    this.isPlaying = false;
    this.listeners = new Set();

    if (typeof window !== 'undefined') {
      this.initAudioElement();
    }
  }

  initAudioElement() {
    if (this.audioElement) return;

    this.audioElement = new Audio();
    this.audioElement.preload = 'auto';
    this.audioElement.volume = this.volume;
    this.audioElement.loop = true;

    const initialTrack = this.getCurrentTrack();
    if (initialTrack?.src) {
      this.audioElement.src = initialTrack.src;
    }

    this.audioElement.addEventListener('play', () => {
      this.isPlaying = true;
      this.notify();
    });

    this.audioElement.addEventListener('pause', () => {
      this.isPlaying = false;
      this.notify();
    });

    this.audioElement.addEventListener('ended', () => {
      this.nextTrack();
    });

    this.audioElement.addEventListener('error', () => {
      this.isPlaying = false;
      this.notify();
    });
  }

  getCurrentTrack() {
    return this.playlist[this.currentIndex] || this.playlist[0] || null;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    listener(this.getState());
    return () => this.listeners.delete(listener);
  }

  notify() {
    const state = this.getState();
    this.listeners.forEach((listener) => {
      try {
        listener(state);
      } catch {
        // ignore subscriber errors
      }
    });
  }

  getState() {
    return {
      isPlaying: this.isPlaying,
      currentTrack: this.getCurrentTrack(),
      currentIndex: this.currentIndex,
      volume: this.volume,
    };
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.audioElement) this.audioElement.volume = this.volume;
    this.notify();
  }

  async play() {
    this.initAudioElement();
    if (!this.audioElement || !this.audioElement.src) return false;
    try {
      await this.audioElement.play();
      this.isPlaying = true;
      this.notify();
      return true;
    } catch {
      this.isPlaying = false;
      this.notify();
      return false;
    }
  }

  pause() {
    if (this.audioElement) this.audioElement.pause();
    this.isPlaying = false;
    this.notify();
  }

  toggleMusic() {
    if (this.isPlaying) {
      this.pause();
      return false;
    }
    this.play();
    return true;
  }

  startRomanticBackgroundMusic() {
    return this.play();
  }

  nextTrack() {
    if (!this.playlist.length) return;
    this.currentIndex = (this.currentIndex + 1) % this.playlist.length;
    const track = this.playlist[this.currentIndex];
    this.initAudioElement();
    this.audioElement.src = track.src;
    this.audioElement.load();
    this.play();
  }

  // Peaceful no-op sound hooks so background music stays uninterrupted
  playTap() {}
  playChimeSuccess() {}
  playBalloonPop() {}
  playCandleBlow() {}
}

export const audio = new RomanticAudioEngine();
