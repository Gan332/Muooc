import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, Dimensions, TouchableOpacity,
  RefreshControl, ActivityIndicator
} from 'react-native';
import { Colors } from '../constants/colors';
import { Layout } from '../constants/layout';
import { API } from '../services/api';
import { usePlayerStore } from '../store/playerStore';
import { PlaylistCard } from '../components/PlaylistCard';
import { SongCard } from '../components/SongCard';
import { MiniPlayer } from '../components/MiniPlayer';
import { Ionicons } from '@expo/vector-icons';
import type { Banner, Playlist, Song } from '../types';

const { width } = Dimensions.get('window');
const BANNER_HEIGHT = width * 0.4;

export function HomeScreen({ navigation }: any) {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [newSongs, setNewSongs] = useState<Song[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [bannerIndex, setBannerIndex] = useState(0);
  const { play } = usePlayerStore();

  const fetchData = useCallback(async () => {
    try {
      const data = await API.getHomepage();
      setBanners(data.banners);
      setPlaylists(data.playlists);
      setNewSongs(data.songs);
    } catch (e) {
      console.error('Failed to load homepage', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>网易云音乐</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Search')}>
            <Ionicons name="search" size={22} color={Colors.text} />
          </TouchableOpacity>
        </View>

        {banners.length > 0 && (
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            style={styles.bannerContainer}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / width);
              setBannerIndex(idx);
            }}
          >
            {banners.map((banner, index) => (
              <Image
                key={index}
                source={{ uri: banner.pic }}
                style={styles.bannerImage}
              />
            ))}
          </ScrollView>
        )}

        {banners.length > 1 && (
          <View style={styles.dotContainer}>
            {banners.map((_, index) => (
              <View key={index} style={[styles.dot, index === bannerIndex && styles.activeDot]} />
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>推荐歌单</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {playlists.map((list) => (
              <PlaylistCard
                key={list.id}
                playlist={list}
                onPress={() => navigation.navigate('PlaylistDetail', { id: list.id, name: list.name })}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>最新音乐</Text>
          </View>
          {newSongs.slice(0, 10).map((song, index) => (
            <SongCard
              key={`${song.id}-${index}`}
              song={song}
              index={index}
              showIndex
              onPress={() => play(song)}
            />
          ))}
        </View>
      </ScrollView>
      <MiniPlayer onPress={() => navigation.navigate('Player')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Layout.horizontalPadding,
    paddingTop: Layout.statusBarHeight + 12,
    paddingBottom: 8,
    backgroundColor: Colors.navigationBarBackground,
  },
  headerTitle: { fontSize: 28, fontWeight: '700', color: Colors.text },
  bannerContainer: { height: BANNER_HEIGHT },
  bannerImage: { width, height: BANNER_HEIGHT },
  dotContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: 8, marginBottom: 4 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.textTertiary, marginHorizontal: 3 },
  activeDot: { backgroundColor: Colors.primary, width: 16 },
  section: { marginTop: 20, marginBottom: 8 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 20, fontWeight: '600', color: Colors.text, marginBottom: 12, paddingHorizontal: Layout.horizontalPadding },
});
