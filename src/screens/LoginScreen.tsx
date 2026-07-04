import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity, Alert,
  ActivityIndicator, KeyboardAvoidingView, Platform
} from 'react-native';
import { Colors } from '../constants/colors';
import { Layout } from '../constants/layout';
import { useUserStore } from '../store/userStore';
import { Ionicons } from '@expo/vector-icons';

export function LoginScreen({ navigation }: any) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useUserStore();

  const handleLogin = async () => {
    if (!phone.trim() || !password.trim()) {
      Alert.alert('提示', '请输入手机号和密码');
      return;
    }
    setLoading(true);
    try {
      await login(phone.trim(), password);
      Alert.alert('登录成功', '', [
        { text: '确定', onPress: () => navigation.goBack() },
      ]);
    } catch (e: any) {
      const msg = e?.response?.data?.message || '登录失败，请检查账号密码';
      Alert.alert('登录失败', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={28} color={Colors.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>手机号登录</Text>
        <Text style={styles.subtitle}>登录后享受更多功能</Text>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="手机号"
            placeholderTextColor={Colors.textTertiary}
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
            maxLength={11}
          />
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="密码"
            placeholderTextColor={Colors.textTertiary}
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color={Colors.textSecondary}
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.loginButton, (!phone || !password) && styles.loginButtonDisabled]}
          onPress={handleLogin}
          disabled={loading || !phone || !password}
        >
          {loading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <Text style={styles.loginButtonText}>登录</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingHorizontal: Layout.horizontalPadding,
    paddingTop: Layout.statusBarHeight + 12, paddingBottom: 8,
  },
  content: { paddingHorizontal: Layout.horizontalPadding, marginTop: 40 },
  title: { fontSize: 28, fontWeight: '700', color: Colors.text },
  subtitle: { fontSize: 15, color: Colors.textSecondary, marginTop: 8, marginBottom: 32 },
  inputContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.white, borderRadius: 12,
    paddingHorizontal: 16, height: 48, marginBottom: 14,
    borderWidth: StyleSheet.hairlineWidth, borderColor: Colors.separator,
  },
  input: { fontSize: 17, color: Colors.text, paddingVertical: 0 },
  loginButton: {
    backgroundColor: Colors.red, borderRadius: 12, height: 48,
    justifyContent: 'center', alignItems: 'center', marginTop: 20,
  },
  loginButtonDisabled: { opacity: 0.5 },
  loginButtonText: { color: Colors.white, fontSize: 17, fontWeight: '600' },
});
