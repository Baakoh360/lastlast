import { View, Text, StyleSheet } from 'react-native';
import { Link, Stack } from 'expo-router';
import { useTheme } from '@/store/theme-store';

export default function NotFoundScreen() {
  const { colors } = useTheme();

  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.text.primary }]}>Screen not found</Text>
        <Text style={[styles.sub, { color: colors.text.secondary }]}>
          This page doesn&apos;t exist in the app yet.
        </Text>
        <Link href="/(tabs)" style={[styles.link, { color: colors.primary }]}>
          Go to Home
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  sub: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 24,
  },
  link: {
    fontSize: 16,
    fontWeight: '600',
  },
});
