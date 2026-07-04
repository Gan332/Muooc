import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator
} from 'react-native';
import { Colors } from '../constants/colors';
import { Layout } from '../constants/layout';
import { API } from '../services/api';
import { usePlayerStore } from '../store/playerStore';
import { SongCard } from '../components/SongCard';
import { Ionicons } from '@expo/vector-icons';
import type { Song } from '../types';

export function SearchScreen({ navigation }: any) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Song[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const { play } = usePlayerStore();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSearch = async (text: string) => {
    setQuery(text);
    if (timerRef.current) clearTimeout(timerRef.current);

    if (text.trim().length === 0) {
      setSuggestions([]);
      setResults([]);
      setSearched(false);
      return;
    }

    if (text.trim().length < 2) return;

    timerRef.current = setTimeout(async () => {
      try {
        const suggests = await API.searchSuggest(text);
        setSuggestions(suggests);
      } catch {}
    }, 300);
  };

  const doSearch = async (keyword?: string) => {
    const q = keyword || query;
    if (!q.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const songs = await API.search(q);
      setResults(songs);
      setSuggestions([]);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <View style={styles.searchField}>
          <Ionicons name="search" size={18} color={Colors.textSecondary} />
          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder="搜索歌曲、歌手、歌单"
            placeholderTextColor={Colors.textTertiary}
            value={query}
            onChangeText={handleSearch}
            onSubmitEditing={() => doSearch()}
            autoFocus
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => { setQuery(''); setResults([]); setSearched(false); }}>
              <Ionicons name="close-circle" size={18} color={Colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancelText}>取消</Text>
        </TouchableOpacity>
      </View>

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      )}

      {!searched && suggestions.length > 0 && (
        <FlatList
          data={suggestions}
          keyExtractor={(item, index) => `${item}-${index}`}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.suggestionItem} onPress={() => doSearch(item)}>
              <Ionicons name="search" size={16} color={Colors.textSecondary} />
              <Text style={styles.suggestionText}>{item}</Text>
            </TouchableOpacity>
          )}
        />
      )}

      {searched && !loading && (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <SongCard
              song={item}
              onPress={() => play(item)}
              showIndex={false}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="musical-notes" size={48} color={Colors.textTertiary} />
              <Text style={styles.emptyText}>未找到相关结果</Text>
            </View>
          }
        />
      )}

      {!searched && query.trim().length === 0 && (
        <View style={styles.hintContainer}>
          <Ionicons name="search" size={48} color={Colors.textTertiary} />
          <Text style={styles.hintText}>搜索你喜欢的音乐</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Layout.horizontalPadding,
    paddingTop: Layout.statusBarHeight + 8, paddingBottom: 8,
    backgroundColor: Colors.navigationBarBackground,
  },
  searchField: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.searchBackground,
    borderRadius: 10, paddingHorizontal: 10, height: 36,
    marginRight: 8,
  },
  input: { flex: 1, fontSize: 17, color: Colors.text, marginLeft: 6, paddingVertical: 0 },
  cancelText: { fontSize: 17, color: Colors.primary },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  suggestionItem: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 10,
    paddingHorizontal: Layout.horizontalPadding,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.separator,
  },
  suggestionText: { fontSize: 16, color: Colors.text, marginLeft: 10 },
  emptyContainer: { alignItems: 'center', marginTop: 100 },
  emptyText: { marginTop: 12, fontSize: 16, color: Colors.textSecondary },
  hintContainer: { alignItems: 'center', marginTop: 120 },
  hintText: { marginTop: 12, fontSize: 16, color: Colors.textTertiary },
});
