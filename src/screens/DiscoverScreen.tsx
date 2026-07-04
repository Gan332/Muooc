import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image,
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
import type { Playlist, Song } from '../types';

const CATEGORIES = [
  '推荐', '歌单', '排行榜', '歌手', '分类', 'MV', '电台', '数字专辑',
];

export function DiscoverScreen({ navigation }: any) {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeCategory, setActiveCategory] = useState(0);
  const { play } = usePlayerStore();

  useEffect(() => {
    (async () => {
      try {
        const res = await API.getHomepage();
        setPlaylists(res.playlists);
      } catch {} finally {
        setLoading(false);
      }
    })();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await API.getHomepage();
      setPlaylists(res.playlists);
    } catch {} finally {
      setRefreshing(false);
    }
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
      <View style={styles.header}>
        <Text style={styles.headerTitle}>发现</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryBar}>
        {CATEGORIES.map((cat, index) => (
          <TouchableOpacity
            key={cat}
            style={[styles.categoryItem, index === activeCategory && styles.activeCategoryItem]}
            onPress={() => setActiveCategory(index)}
          >
            <Text style={[styles.categoryText, index === activeCategory && styles.activeCategoryText]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.gridSection}>
          <View style={styles.gridRow}>
            {[
              { icon: 'calendar-outline', label: '每日推荐', color: '#FF6B6B' },
              { icon: 'play-circle-outline', label: '私人FM', color: '#FFA94D' },
              { icon: 'list-outline', label: '歌单', color: '#69DB7C' },
              { icon: 'bar-chart-outline', label: '排行榜', color: '#4DABF7' },
            ].map((item) => (
              <TouchableOpacity key={item.label} style={styles.gridItem}>
                <View style={[styles.gridIcon, { backgroundColor: item.color + '20' }]}>
                  <Ionicons name={item.icon as any} size={24} color={item.color} />
                </View>
                <Text style={styles.gridLabel}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>热门推荐</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {playlists.slice(0, 8).map((list) => (
              <PlaylistCard
                key={list.id}
                playlist={list}
                onPress={() => navigation.navigate('PlaylistDetail', { id: list.id, name: list.name })}
              />
            ))}
          </ScrollView>
        </View>
      </ScrollView>
      <MiniPlayer onPress={() => navigation.navigate('Player')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    paddingHorizontal: Layout.horizontalPadding,
    paddingTop: Layout.statusBarHeight + 12, paddingBottom: 8,
    backgroundColor: Colors.navigationBarBackground,
  },
  headerTitle: { fontSize: 28, fontWeight: '700', color: Colors.text },
  categoryBar: {
    backgroundColor: Colors.navigationBarBackground,
    paddingBottom: 8, paddingHorizontal: 12,
  },
  categoryItem: {
    paddingHorizontal: 14, paddingVertical: 6, marginHorizontal: 4,
    borderRadius: 16, backgroundColor: Colors.searchBackground,
  },
  activeCategoryItem: {
    backgroundColor: Colors.red,
  },
  categoryText: { fontSize: 14, color: Colors.text },
  activeCategoryText: { color: Colors.white, fontWeight: '500' },
  gridSection: {
    backgroundColor: Colors.white, marginTop: 8, paddingVertical: 16,
  },
  gridRow: {
    flexDirection: 'row', justifyContent: 'space-around',
  },
  gridItem: { alignItems: 'center', width: 80 },
  gridIcon: {
    width: 48, height: 48, borderRadius: 24,
    justifyContent: 'center', alignItems: 'center',
  },
  gridLabel: { fontSize: 12, color: Colors.text, marginTop: 6 },
  section: { marginTop: 20, marginBottom: 8 },
  sectionTitle: {
    fontSize: 20, fontWeight: '600', color: Colors.text,
    marginBottom: 12, paddingHorizontal: Layout.horizontalPadding,
  },
});
