import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Song, Playlist, User, Comment, Banner, LyricLine } from '../types';

const BASE_URL = 'https://neteasecloudmusicapi.vercel.app';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  withCredentials: true,
});

api.interceptors.request.use(async (config) => {
  const cookie = await AsyncStorage.getItem('music_cookie');
  if (cookie) {
    config.headers.Cookie = cookie;
  }
  return config;
});

api.interceptors.response.use((response) => {
  const setCookie = response.headers['set-cookie'];
  if (setCookie) {
    AsyncStorage.setItem('music_cookie', setCookie.join('; '));
  }
  return response;
});

function parseLyrics(lrc: string): LyricLine[] {
  const lines = lrc.split('\n');
  const result: LyricLine[] = [];
  const regex = /\[(\d{2}):(\d{2})\.(\d{2,3})\](.*)/;
  for (const line of lines) {
    const match = line.match(regex);
    if (match) {
      const minutes = parseInt(match[1]);
      const seconds = parseInt(match[2]);
      const millis = parseInt(match[3].padEnd(3, '0'));
      const time = minutes * 60 * 1000 + seconds * 1000 + millis;
      const text = match[4].trim();
      if (text) {
        result.push({ time, text });
      }
    }
  }
  return result;
}

export const API = {
  getHomepage: async (): Promise<{ banners: Banner[]; playlists: Playlist[]; songs: Song[] }> => {
    const [bannerRes, personalizedRes, newSongsRes] = await Promise.all([
      api.get('/banner?type=2'),
      api.get('/personalized?limit=10'),
      api.get('/personalized/newsong?limit=10'),
    ]);
    return {
      banners: bannerRes.data.banners?.map((b: any) => ({
        pic: b.pic,
        targetId: b.targetId,
        targetType: b.targetType,
        titleColor: b.titleColor,
        typeTitle: b.typeTitle,
        url: b.url,
      })) || [],
      playlists: personalizedRes.data.result || [],
      songs: newSongsRes.data.result?.map((s: any) => s.song || s) || [],
    };
  },

  getPlaylistDetail: async (id: number): Promise<{ playlist: Playlist; songs: Song[] }> => {
    const res = await api.get(`/playlist/detail?id=${id}`);
    return {
      playlist: res.data.playlist,
      songs: res.data.playlist.tracks || [],
    };
  },

  getSongUrl: async (id: number): Promise<string> => {
    const res = await api.get(`/song/url/v1?id=${id}&level=standard`);
    const data = res.data.data?.[0];
    return data?.url || '';
  },

  getSongDetail: async (ids: number[]): Promise<Song[]> => {
    const res = await api.get(`/song/detail?ids=${ids.join(',')}`);
    return res.data.songs || [];
  },

  getLyric: async (id: number): Promise<LyricLine[]> => {
    const res = await api.get(`/lyric?id=${id}`);
    const lrc = res.data.lrc?.lyric || '';
    return parseLyrics(lrc);
  },

  search: async (keywords: string, offset = 0): Promise<Song[]> => {
    const res = await api.get(`/search?keywords=${encodeURIComponent(keywords)}&offset=${offset}&limit=30`);
    return res.data.result?.songs || [];
  },

  searchSuggest: async (keywords: string): Promise<string[]> => {
    const res = await api.get(`/search/suggest?keywords=${encodeURIComponent(keywords)}`);
    return res.data.result?.songs?.map((s: any) => s.name) || [];
  },

  login: async (phone: string, password: string): Promise<User> => {
    const res = await api.get(`/login/cellphone?phone=${phone}&password=${encodeURIComponent(password)}`);
    const user = res.data;
    if (user.profile) {
      await AsyncStorage.setItem('music_user', JSON.stringify(user));
    }
    return user;
  },

  getLoginStatus: async (): Promise<User | null> => {
    try {
      const stored = await AsyncStorage.getItem('music_user');
      if (stored) return JSON.parse(stored);
      const res = await api.get('/login/status');
      return res.data.data?.profile ? res.data.data : null;
    } catch {
      return null;
    }
  },

  logout: async (): Promise<void> => {
    await AsyncStorage.multiRemove(['music_user', 'music_cookie']);
    await api.get('/logout');
  },

  getUserPlaylists: async (uid: number): Promise<Playlist[]> => {
    const res = await api.get(`/user/playlist?uid=${uid}`);
    return res.data.playlist || [];
  },

  getPlaylistComments: async (id: number, offset = 0): Promise<Comment[]> => {
    const res = await api.get(`/comment/playlist?id=${id}&offset=${offset}`);
    return res.data.comments || [];
  },

  likeSong: async (id: number, like = true): Promise<void> => {
    await api.get(`/like?id=${id}&like=${like}`);
  },

  getLikedSongs: async (uid: number): Promise<Song[]> => {
    const res = await api.get(`/likelist?uid=${uid}`);
    const ids = (res.data.ids || []).slice(0, 50);
    if (ids.length === 0) return [];
    const detail = await api.get(`/song/detail?ids=${ids.join(',')}`);
    return detail.data.songs || [];
  },
};
