import { create } from 'zustand';
import type { Song, LyricLine } from '../types';
import { API } from '../services/api';

interface PlayerState {
  currentSong: Song | null;
  queue: Song[];
  queueIndex: number;
  isPlaying: boolean;
  progress: number;
  duration: number;
  lyrics: LyricLine[];
  currentLyricIndex: number;
  playMode: 'sequential' | 'repeat' | 'shuffle';

  setQueue: (songs: Song[], index?: number) => void;
  play: (song: Song) => void;
  playFromQueue: (index: number) => void;
  togglePlay: () => void;
  setPlaying: (playing: boolean) => void;
  next: () => void;
  prev: () => void;
  setProgress: (progress: number) => void;
  setDuration: (duration: number) => void;
  setLyrics: (lyrics: LyricLine[]) => void;
  fetchLyrics: (id: number) => Promise<void>;
  updateLyricIndex: (time: number) => void;
  togglePlayMode: () => void;
  addToQueue: (song: Song) => void;
  removeFromQueue: (index: number) => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentSong: null,
  queue: [],
  queueIndex: -1,
  isPlaying: false,
  progress: 0,
  duration: 0,
  lyrics: [],
  currentLyricIndex: -1,
  playMode: 'sequential',

  setQueue: (songs, index = 0) => {
    set({ queue: songs, queueIndex: index, currentSong: songs[index] || null });
  },

  play: (song) => {
    const { queue } = get();
    const existingIndex = queue.findIndex((s) => s.id === song.id);
    if (existingIndex >= 0) {
      set({ queueIndex: existingIndex, currentSong: song, isPlaying: true, progress: 0 });
    } else {
      set((state) => ({
        queue: [...state.queue, song],
        queueIndex: state.queue.length,
        currentSong: song,
        isPlaying: true,
        progress: 0,
      }));
    }
    get().fetchLyrics(song.id);
  },

  playFromQueue: (index) => {
    const { queue } = get();
    if (queue[index]) {
      set({ queueIndex: index, currentSong: queue[index], isPlaying: true, progress: 0 });
      get().fetchLyrics(queue[index].id);
    }
  },

  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
  setPlaying: (playing) => set({ isPlaying: playing }),

  next: () => {
    const { queue, queueIndex, playMode } = get();
    if (queue.length === 0) return;
    let nextIndex: number;
    if (playMode === 'shuffle') {
      nextIndex = Math.floor(Math.random() * queue.length);
    } else if (playMode === 'repeat') {
      nextIndex = queueIndex;
    } else {
      nextIndex = queueIndex + 1;
      if (nextIndex >= queue.length) nextIndex = 0;
    }
    const nextSong = queue[nextIndex];
    set({ queueIndex: nextIndex, currentSong: nextSong, isPlaying: true, progress: 0 });
    if (nextSong) get().fetchLyrics(nextSong.id);
  },

  prev: () => {
    const { queue, queueIndex } = get();
    if (queue.length === 0) return;
    let prevIndex = queueIndex - 1;
    if (prevIndex < 0) prevIndex = queue.length - 1;
    const prevSong = queue[prevIndex];
    set({ queueIndex: prevIndex, currentSong: prevSong, isPlaying: true, progress: 0 });
    if (prevSong) get().fetchLyrics(prevSong.id);
  },

  setProgress: (progress) => set({ progress }),
  setDuration: (duration) => set({ duration }),

  setLyrics: (lyrics) => set({ lyrics, currentLyricIndex: -1 }),

  fetchLyrics: async (id) => {
    try {
      const lyrics = await API.getLyric(id);
      set({ lyrics, currentLyricIndex: -1 });
    } catch {
      set({ lyrics: [], currentLyricIndex: -1 });
    }
  },

  updateLyricIndex: (time) => {
    const { lyrics } = get();
    let index = -1;
    for (let i = lyrics.length - 1; i >= 0; i--) {
      if (time >= lyrics[i].time) {
        index = i;
        break;
      }
    }
    const current = get().currentLyricIndex;
    if (index !== current) {
      set({ currentLyricIndex: index });
    }
  },

  togglePlayMode: () => {
    const { playMode } = get();
    const modes: PlayerState['playMode'][] = ['sequential', 'repeat', 'shuffle'];
    const current = modes.indexOf(playMode);
    set({ playMode: modes[(current + 1) % modes.length] });
  },

  addToQueue: (song) => {
    set((state) => ({ queue: [...state.queue, song] }));
  },

  removeFromQueue: (index) => {
    const { queue, queueIndex } = get();
    const newQueue = queue.filter((_, i) => i !== index);
    let newIndex = queueIndex;
    if (index < queueIndex) newIndex--;
    if (index === queueIndex) {
      newIndex = Math.min(newIndex, newQueue.length - 1);
    }
    set({ queue: newQueue, queueIndex: newIndex, currentSong: newQueue[newIndex] || null });
  },
}));
