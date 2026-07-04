import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../constants/colors';
import { usePlayerStore } from '../store/playerStore';
import { Ionicons } from '@expo/vector-icons';

interface MiniPlayerProps {
  onPress: () => void;
}

export function MiniPlayer({ onPress }: MiniPlayerProps) {
  const { currentSong, isPlaying, togglePlay } = usePlayerStore();

  if (!currentSong) return null;

  const artists = currentSong.ar?.map((a) => a.name).join(' / ') || '';

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={1}>
      <View style={styles.container}>
        <Image source={{ uri: currentSong.al?.picUrl }} style={styles.thumbnail} />
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{currentSong.name}</Text>
          <Text style={styles.artist} numberOfLines={1}>{artists}</Text>
        </View>
        <TouchableOpacity onPress={togglePlay} style={styles.playButton}>
          <Ionicons
            name={isPlaying ? 'pause' : 'play'}
            size={24}
            color={Colors.text}
          />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cellBackground,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.separator,
  },
  thumbnail: {
    width: 40,
    height: 40,
    borderRadius: 4,
    marginRight: 12,
    backgroundColor: Colors.separator,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text,
  },
  artist: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  playButton: {
    padding: 8,
  },
});
