import React from 'react';
import { View, Text, StyleSheet, Platform, StatusBar } from 'react-native';
import { Colors } from '../constants/colors';
import { Layout } from '../constants/layout';

interface IOSHeaderProps {
  title: string;
  rightText?: string;
  onRightPress?: () => void;
  largeTitle?: boolean;
}

export function IOSHeader({ title, rightText, onRightPress, largeTitle }: IOSHeaderProps) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.navBar}>
        <View style={styles.leftPlaceholder} />
        <Text style={styles.title}>{title}</Text>
        {rightText ? (
          <Text style={styles.rightButton} onPress={onRightPress}>
            {rightText}
          </Text>
        ) : (
          <View style={styles.rightPlaceholder} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.navigationBarBackground,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.navigationBarBorder,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: Layout.navigationBarHeight,
    paddingTop: Layout.statusBarHeight,
    paddingHorizontal: Layout.horizontalPadding,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: Colors.text,
  },
  leftPlaceholder: {
    width: 60,
  },
  rightButton: {
    fontSize: 17,
    color: Colors.primary,
    minWidth: 60,
    textAlign: 'right',
  },
  rightPlaceholder: {
    width: 60,
  },
});
