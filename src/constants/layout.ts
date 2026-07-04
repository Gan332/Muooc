import { Dimensions, Platform } from 'react-native';

const { width, height } = Dimensions.get('window');

export const Layout = {
  window: { width, height },
  isSmallDevice: width < 375,
  statusBarHeight: Platform.OS === 'ios' ? 44 : 24,
  navigationBarHeight: Platform.OS === 'ios' ? 44 : 56,
  tabBarHeight: Platform.OS === 'ios' ? 83 : 65,
  horizontalPadding: 16,
  standardMargin: 16,
};
