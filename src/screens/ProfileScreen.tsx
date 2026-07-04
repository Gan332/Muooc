import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, TouchableOpacity,
  ActivityIndicator, Alert
} from 'react-native';
import { Colors } from '../constants/colors';
import { Layout } from '../constants/layout';
import { useUserStore } from '../store/userStore';
import { usePlayerStore } from '../store/playerStore';
import { API } from '../services/api';
import { IOSListItem } from '../components/IOSListItem';
import { SongCard } from '../components/SongCard';
import { Ionicons } from '@expo/vector-icons';
import type { Playlist, Song } from '../types';

export function ProfileScreen({ navigation }: any) {
  const { user, isLoggedIn, isLoading, logout } = useUserStore();
  const { play } = usePlayerStore();
  const [userPlaylists, setUserPlaylists] = useState<Playlist[]>([]);
  const [likedSongs, setLikedSongs] = useState<Song[]>([]);
  const [showLiked, setShowLiked] = useState(false);

  useEffect(() => {
    if (user?.profile?.userId) {
      API.getUserPlaylists(user.profile.userId).then(setUserPlaylists).catch(() => {});
      API.getLikedSongs(user.profile.userId).then(setLikedSongs).catch(() => {});
    }
  }, [user]);

  const handleLogout = () => {
    Alert.alert('退出登录', '确定要退出登录吗？', [
      { text: '取消', style: 'cancel' },
      { text: '退出', style: 'destructive', onPress: () => logout() },
    ]);
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!isLoggedIn) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>我的</Text>
        </View>
        <View style={styles.loginPrompt}>
          <Ionicons name="person-circle-outline" size={80} color={Colors.textTertiary} />
          <Text style={styles.loginText}>登录以查看个人主页</Text>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.loginButtonText}>登录</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.profileHeader}>
          <Image source={{ uri: user?.profile?.backgroundUrl }} style={styles.backgroundImage} />
          <View style={styles.profileOverlay}>
            <Image source={{ uri: user?.profile?.avatarUrl }} style={styles.avatar} />
            <Text style={styles.nickname}>{user?.profile?.nickname}</Text>
            <Text style={styles.signature}>{user?.profile?.signature || '这个人很懒，什么都没留下'}</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{user?.profile?.follows}</Text>
                <Text style={styles.statLabel}>关注</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{user?.profile?.followeds}</Text>
                <Text style={styles.statLabel}>粉丝</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <IOSListItem
            title="我的音乐"
            leftIcon="musical-notes-outline"
            onPress={() => {}}
          />
          <IOSListItem
            title="最近播放"
            leftIcon="time-outline"
            onPress={() => {}}
          />
          <IOSListItem
            title={showLiked ? '我喜欢的音乐' : `我喜欢的音乐 (${likedSongs.length})`}
            leftIcon="heart-outline"
            onPress={() => setShowLiked(!showLiked)}
          />
          {showLiked && likedSongs.length > 0 && (
            <View style={styles.likedSongsContainer}>
              {likedSongs.map((song) => (
                <SongCard
                  key={song.id}
                  song={song}
                  onPress={() => play(song)}
                />
              ))}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>创建的歌单 ({userPlaylists.length})</Text>
          {userPlaylists.slice(0, 10).map((list) => (
            <IOSListItem
              key={list.id}
              title={list.name}
              subtitle={`${list.trackCount} 首`}
              leftImage={list.coverImgUrl}
              onPress={() => navigation.navigate('PlaylistDetail', { id: list.id, name: list.name })}
            />
          ))}
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>退出登录</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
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
  loginPrompt: {
    flex: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 80,
  },
  loginText: { fontSize: 16, color: Colors.textSecondary, marginTop: 12 },
  loginButton: {
    marginTop: 20, backgroundColor: Colors.red,
    paddingHorizontal: 40, paddingVertical: 12, borderRadius: 24,
  },
  loginButtonText: { color: Colors.white, fontSize: 16, fontWeight: '600' },
  profileHeader: {
    height: 260, position: 'relative',
  },
  backgroundImage: {
    width: '100%', height: 180,
  },
  profileOverlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    alignItems: 'center', paddingBottom: 16,
  },
  avatar: {
    width: 72, height: 72, borderRadius: 36,
    borderWidth: 3, borderColor: Colors.white,
  },
  nickname: {
    fontSize: 20, fontWeight: '600', color: Colors.text, marginTop: 8,
  },
  signature: {
    fontSize: 13, color: Colors.textSecondary, marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row', alignItems: 'center', marginTop: 12,
  },
  statItem: { alignItems: 'center', paddingHorizontal: 20 },
  statValue: { fontSize: 18, fontWeight: '600', color: Colors.text },
  statLabel: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  statDivider: {
    width: 1, height: 24, backgroundColor: Colors.separator,
  },
  section: {
    backgroundColor: Colors.white, marginTop: 8, paddingVertical: 4,
  },
  sectionTitle: {
    fontSize: 18, fontWeight: '600', color: Colors.text,
    paddingHorizontal: Layout.horizontalPadding, paddingVertical: 12,
  },
  likedSongsContainer: {
    marginTop: 4,
  },
  logoutButton: {
    marginHorizontal: Layout.horizontalPadding, marginTop: 24,
    paddingVertical: 14, borderRadius: 12,
    backgroundColor: Colors.white, alignItems: 'center',
  },
  logoutText: {
    fontSize: 17, color: Colors.red,
  },
});
