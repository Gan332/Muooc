import React from 'react';
import { View, Text, StyleSheet, TouchableHighlight, Image, Switch } from 'react-native';
import { Colors } from '../constants/colors';
import { Ionicons } from '@expo/vector-icons';

interface IOSListItemProps {
  title: string;
  subtitle?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  leftImage?: string;
  rightText?: string;
  showArrow?: boolean;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
  onPress?: () => void;
}

export function IOSListItem({
  title,
  subtitle,
  leftIcon,
  leftImage,
  rightText,
  showArrow = true,
  switchValue,
  onSwitchChange,
  onPress,
}: IOSListItemProps) {
  const content = (
    <View style={styles.content}>
      {leftImage && (
        <Image source={{ uri: leftImage }} style={styles.leftImage} />
      )}
      {leftIcon && !leftImage && (
        <Ionicons name={leftIcon} size={22} color={Colors.primary} style={styles.leftIcon} />
      )}
      <View style={styles.textContainer}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        {subtitle && <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>}
      </View>
      {rightText && <Text style={styles.rightText}>{rightText}</Text>}
      {switchValue !== undefined && (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{ false: '#E5E5EA', true: '#34C759' }}
          thumbColor="#FFFFFF"
        />
      )}
      {showArrow && switchValue === undefined && (
        <Ionicons name="chevron-forward" size={14} color={Colors.textTertiary} />
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableHighlight underlayColor={Colors.cellHighlight} onPress={onPress}>
        <View style={styles.container}>{content}</View>
      </TouchableHighlight>
    );
  }

  return <View style={styles.container}>{content}</View>;
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.cellBackground,
    paddingHorizontal: 16,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    minHeight: 44,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.separator,
  },
  leftImage: {
    width: 36,
    height: 36,
    borderRadius: 4,
    marginRight: 12,
  },
  leftIcon: {
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    color: Colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  rightText: {
    fontSize: 17,
    color: Colors.textSecondary,
    marginRight: 8,
  },
});
