import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../constants/colors';
import { formatCount } from '../utils/format';
import { Ionicons } from '@expo/vector-icons';
import type { Playlist } from '../types';

interface PlaylistCardProps {
  playlist: Playlist;
  onPress: () => void;
}

export function PlaylistCard({ playlist, onPress }: PlaylistCardProps) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.container}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: playlist.coverImgUrl }} style={styles.image} />
        <View style={styles.playCount}>
          <Ionicons name="play" size={10} color={Colors.white} />
          <Text style={styles.countText}>{formatCount(playlist.playCount)}</Text>
        </View>
      </View>
      <Text style={styles.name} numberOfLines={2}>{playlist.name}</Text>
    </TouchableOpacity>
  );
}

const CARD_WIDTH = 150;

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    marginRight: 12,
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: 150,
    height: 150,
    borderRadius: 8,
    backgroundColor: Colors.separator,
  },
  playCount: {
    position: 'absolute',
    top: 6,
    right: 6,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  countText: {
    color: Colors.white,
    fontSize: 11,
    marginLeft: 3,
  },
  name: {
    fontSize: 13,
    color: Colors.text,
    marginTop: 6,
    lineHeight: 18,
  },
});
