import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Image, TouchableOpacity, Animated,
  Dimensions, StatusBar
} from 'react-native';
import { Colors } from '../constants/colors';
import { usePlayerStore } from '../store/playerStore';
import { Ionicons } from '@expo/vector-icons';
import { formatTime } from '../utils/format';

const { width } = Dimensions.get('window');
const ARTWORK_SIZE = width * 0.7;

const playModeIcons = {
  sequential: 'shuffle-outline' as const,
  repeat: 'repeat-outline' as const,
  shuffle: 'shuffle-outline' as const,
};

export function PlayerScreen({ navigation }: any) {
  const {
    currentSong, isPlaying, progress, duration, lyrics, currentLyricIndex,
    playMode, togglePlay, togglePlayMode, next, prev
  } = usePlayerStore();

  const rotateAnim = useRef(new Animated.Value(0)).current;
  const [showLyrics, setShowLyrics] = useState(false);

  useEffect(() => {
    if (isPlaying) {
      const anim = Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 20000,
          useNativeDriver: true,
        }),
        { iterations: -1 }
      );
      anim.start();
      return () => anim.stop();
    } else {
      rotateAnim.stopAnimation();
    }
  }, [isPlaying]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  if (!currentSong) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-down" size={28} color={Colors.white} />
        </TouchableOpacity>
        <View style={styles.emptyContainer}>
          <Ionicons name="musical-notes" size={80} color={Colors.playerSecondaryText} />
          <Text style={styles.emptyText}>未在播放</Text>
        </View>
      </View>
    );
  }

  const artists = currentSong.ar?.map((a) => a.name).join(' / ') || '';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Ionicons name="chevron-down" size={28} color={Colors.white} />
      </TouchableOpacity>

      <View style={styles.header}>
        <Text style={styles.headerTitle}>{currentSong.name}</Text>
        <Text style={styles.headerArtist}>{artists}</Text>
      </View>

      <TouchableOpacity
        style={styles.artworkContainer}
        onPress={() => setShowLyrics(!showLyrics)}
        activeOpacity={0.9}
      >
        {!showLyrics ? (
          <Animated.View style={[styles.artworkWrapper, { transform: [{ rotate: spin }] }]}>
            <Image source={{ uri: currentSong.al?.picUrl }} style={styles.artwork} />
            <View style={styles.artworkInner} />
          </Animated.View>
        ) : (
          <View style={styles.lyricsContainer}>
            {lyrics.length > 0 ? (
              <View>
                {lyrics.slice(Math.max(0, currentLyricIndex - 2), currentLyricIndex + 4).map((line, i) => {
                  const isCurrent = i === Math.min(2, currentLyricIndex);
                  return (
                    <Text
                      key={i}
                      style={[styles.lyricLine, isCurrent && styles.currentLyricLine]}
                    >
                      {line.text}
                    </Text>
                  );
                })}
              </View>
            ) : (
              <Text style={styles.noLyrics}>暂无歌词</Text>
            )}
          </View>
        )}
      </TouchableOpacity>

      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${(progress / Math.max(duration, 1)) * 100}%` }]} />
        </View>
        <View style={styles.timeRow}>
          <Text style={styles.timeText}>{formatTime(progress)}</Text>
          <Text style={styles.timeText}>{formatTime(duration)}</Text>
        </View>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity onPress={togglePlayMode}>
          <Ionicons name={playModeIcons[playMode]} size={24} color={Colors.playerSecondaryText} />
        </TouchableOpacity>
        <TouchableOpacity onPress={prev}>
          <Ionicons name="play-skip-back" size={32} color={Colors.playerText} />
        </TouchableOpacity>
        <TouchableOpacity onPress={togglePlay} style={styles.mainPlayButton}>
          <Ionicons
            name={isPlaying ? 'pause' : 'play'}
            size={36}
            color={Colors.playerText}
            style={{ marginLeft: isPlaying ? 0 : 3 }}
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={next}>
          <Ionicons name="play-skip-forward" size={32} color={Colors.playerText} />
        </TouchableOpacity>
        <TouchableOpacity>
          <Ionicons name="heart-outline" size={24} color={Colors.playerSecondaryText} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: Colors.playerBackground,
  },
  backButton: {
    position: 'absolute', top: 56, left: 16, zIndex: 10, padding: 4,
  },
  header: {
    alignItems: 'center', marginTop: 60, paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 18, fontWeight: '600', color: Colors.playerText,
  },
  headerArtist: {
    fontSize: 14, color: Colors.playerSecondaryText, marginTop: 4,
  },
  artworkContainer: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
  },
  artworkWrapper: {
    width: ARTWORK_SIZE, height: ARTWORK_SIZE, borderRadius: ARTWORK_SIZE / 2,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.1)',
  },
  artwork: {
    width: ARTWORK_SIZE, height: ARTWORK_SIZE, borderRadius: ARTWORK_SIZE / 2,
  },
  artworkInner: {
    position: 'absolute',
    width: 16, height: 16, borderRadius: 8,
    backgroundColor: Colors.playerBackground,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  lyricsContainer: {
    paddingHorizontal: 30, alignItems: 'center',
  },
  lyricLine: {
    fontSize: 16, color: Colors.playerSecondaryText,
    textAlign: 'center', marginVertical: 6, lineHeight: 24,
  },
  currentLyricLine: {
    fontSize: 18, fontWeight: '600', color: Colors.playerText,
  },
  noLyrics: {
    fontSize: 16, color: Colors.playerSecondaryText,
  },
  progressContainer: {
    paddingHorizontal: 30, marginBottom: 20,
  },
  progressBar: {
    height: 3, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 2,
  },
  progressFill: {
    height: 3, backgroundColor: Colors.white, borderRadius: 2,
  },
  timeRow: {
    flexDirection: 'row', justifyContent: 'space-between', marginTop: 6,
  },
  timeText: {
    fontSize: 12, color: Colors.playerSecondaryText,
  },
  controls: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around',
    paddingHorizontal: 20, paddingBottom: 40,
  },
  mainPlayButton: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
  emptyContainer: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
  },
  emptyText: {
    fontSize: 18, color: Colors.playerSecondaryText, marginTop: 16,
  },
});
