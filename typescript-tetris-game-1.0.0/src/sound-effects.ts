export type SoundEffect = 'move' | 'rotate' | 'lock' | 'clear';

type SoundNote = {
  frequency: number;
  duration: number;
  delay: number;
  waveform: OscillatorType;
};

const SOUND_PROFILES: Record<SoundEffect, SoundNote[]> = {
  move: [{ frequency: 260, duration: 0.045, delay: 0, waveform: 'sine' }],
  rotate: [{ frequency: 440, duration: 0.08, delay: 0, waveform: 'triangle' }],
  lock: [{ frequency: 130, duration: 0.09, delay: 0, waveform: 'square' }],
  clear: [
    { frequency: 520, duration: 0.14, delay: 0, waveform: 'triangle' },
    { frequency: 780, duration: 0.14, delay: 0.08, waveform: 'triangle' },
  ],
};

export function getSoundProfile(effect: SoundEffect): readonly SoundNote[] {
  return SOUND_PROFILES[effect];
}
