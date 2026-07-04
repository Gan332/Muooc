import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Colors } from '../constants/colors';
import { Layout } from '../constants/layout';
import { API } from '../services/api';
import { usePlayerStore } from '../store/playerStore';
import { SongCard } from '../components/SongCard';
import { Ionicons } from '@expo/vector-icons';
import { formatCount } from '../utils/format';
import type { Playlist, Song, Comment } from '../types';

export function PlaylistDetailScreen({ route, navigation }: any) {
  const { id } = route.params;
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const { play, setQueue } = usePlayerStore();

  useEffect(() => {
    (async () => {
      try {
        const [detail, cmts] = await Promise.all([
          API.getPlaylistDetail(id),
          API.getPlaylistComments(id),
        ]);
        setPlaylist(detail.playlist);
        setSongs(detail.songs);
        setComments(cmts);
      } catch (e) {
        console.error('Failed to load playlist', e);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading || !playlist) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{playlist.name}</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Image source={{ uri: playlist.coverImgUrl }} style={styles.cover} />
          <View style={styles.heroInfo}>
            <Text style={styles.heroTitle}>{playlist.name}</Text>
            {playlist.creator && (
              <Text style={styles.creator}>{playlist.creator.nickname}</Text>
            )}
            <Text style={styles.meta}>
              {songs.length} 首 · {formatCount(playlist.playCount)} 次播放
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.playAllButton}
          onPress={() => {
            setQueue(songs, 0);
            play(songs[0]);
          }}
        >
          <Ionicons name="play" size={18} color={Colors.white} />
          <Text style={styles.playAllText}>播放全部</Text>
        </TouchableOpacity>

        {playlist.description && (
          <View style={styles.descSection}>
            <Text style={styles.descLabel}>简介</Text>
            <Text style={styles.descText} numberOfLines={3}>{playlist.description}</Text>
          </View>
        )}

        <Text style={styles.songListTitle}>歌曲列表</Text>
        {songs.map((song, index) => (
          <SongCard
            key={song.id}
            song={song}
            index={index}
            showIndex
            onPress={() => {
              setQueue(songs, index);
              play(song);
            }}
          />
        ))}

        {comments.length > 0 && (
          <View style={styles.commentsSection}>
            <Text style={styles.commentsTitle}>精彩评论</Text>
            {comments.slice(0, 5).map((cmt) => (
              <View key={cmt.commentId} style={styles.comment}>
                <Image source={{ uri: cmt.user.avatarUrl }} style={styles.avatar} />
                <View style={styles.commentContent}>
                  <Text style={styles.commentName}>{cmt.user.nickname}</Text>
                  <Text style={styles.commentText}>{cmt.content}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Layout.horizontalPadding,
    paddingTop: Layout.statusBarHeight + 8, paddingBottom: 8,
    backgroundColor: Colors.navigationBarBackground,
  },
  headerTitle: { fontSize: 17, fontWeight: '600', color: Colors.text, flex: 1, textAlign: 'center' },
  hero: {
    flexDirection: 'row', padding: Layout.horizontalPadding,
    backgroundColor: Colors.white, marginBottom: 8,
  },
  cover: { width: 120, height: 120, borderRadius: 8, backgroundColor: Colors.separator },
  heroInfo: { flex: 1, marginLeft: 12, justifyContent: 'center' },
  heroTitle: { fontSize: 18, fontWeight: '600', color: Colors.text },
  creator: { fontSize: 14, color: Colors.textSecondary, marginTop: 4 },
  meta: { fontSize: 13, color: Colors.textTertiary, marginTop: 4 },
  playAllButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.red, marginHorizontal: Layout.horizontalPadding,
    paddingVertical: 10, borderRadius: 22, marginBottom: 12,
  },
  playAllText: { color: Colors.white, fontSize: 16, fontWeight: '600', marginLeft: 6 },
  descSection: { paddingHorizontal: Layout.horizontalPadding, marginBottom: 12 },
  descLabel: { fontSize: 14, fontWeight: '600', color: Colors.text, marginBottom: 4 },
  descText: { fontSize: 14, color: Colors.textSecondary, lineHeight: 20 },
  songListTitle: { fontSize: 18, fontWeight: '600', paddingHorizontal: Layout.horizontalPadding, marginBottom: 4, marginTop: 8 },
  commentsSection: { paddingHorizontal: Layout.horizontalPadding, marginTop: 16, marginBottom: 24 },
  commentsTitle: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
  comment: { flexDirection: 'row', marginBottom: 14 },
  avatar: { width: 36, height: 36, borderRadius: 18, marginRight: 10, backgroundColor: Colors.separator },
  commentContent: { flex: 1 },
  commentName: { fontSize: 13, fontWeight: '600', color: Colors.primary, marginBottom: 2 },
  commentText: { fontSize: 14, color: Colors.text, lineHeight: 19 },
});
