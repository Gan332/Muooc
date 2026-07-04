import React from 'react';
import { View, Text, Image, StyleSheet, TouchableHighlight } from 'react-native';
import { Colors } from '../constants/colors';
import { formatDuration } from '../utils/format';
import { Ionicons } from '@expo/vector-icons';
import type { Song } from '../types';

interface SongCardProps {
  song: Song;
  index?: number;
  showIndex?: boolean;
  onPress: () => void;
  onMorePress?: () => void;
}

export function SongCard({ song, index, showIndex, onPress, onMorePress }: SongCardProps) {
  const artists = song.ar?.map((a) => a.name).join(' / ') || '未知歌手';

  return (
    <TouchableHighlight underlayColor={Colors.cellHighlight} onPress={onPress}>
      <View style={styles.container}>
        {showIndex && index !== undefined && (
          <Text style={styles.index}>{index + 1}</Text>
        )}
        {song.al?.picUrl && !showIndex && (
          <Image source={{ uri: song.al.picUrl }} style={styles.thumbnail} />
        )}
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{song.name}</Text>
          <Text style={styles.artist} numberOfLines={1}>{artists}</Text>
        </View>
        {onMorePress && (
          <TouchableHighlight underlayColor="transparent" onPress={onMorePress} style={styles.moreButton}>
            <Ionicons name="ellipsis-horizontal" size={20} color={Colors.textSecondary} />
          </TouchableHighlight>
        )}
        {!onMorePress && song.dt && (
          <Text style={styles.duration}>{formatDuration(song.dt)}</Text>
        )}
      </View>
    </TouchableHighlight>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: Colors.cellBackground,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.separator,
  },
  thumbnail: {
    width: 40,
    height: 40,
    borderRadius: 4,
    marginRight: 12,
    backgroundColor: Colors.separator,
  },
  index: {
    width: 30,
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginRight: 8,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    color: Colors.text,
  },
  artist: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  duration: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: 8,
  },
  moreButton: {
    padding: 8,
  },
});
