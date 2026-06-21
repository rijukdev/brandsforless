import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing, WebTopTabInset } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';

export default function AccountScreen() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ThemedText type="subtitle" style={styles.title}>
          Account
        </ThemedText>

        {isAuthenticated ? (
          <View style={styles.section}>
            <ThemedText type="smallBold">{user?.name}</ThemedText>
            <ThemedText themeColor="textSecondary">{user?.email}</ThemedText>

            <Pressable onPress={() => router.push('/orders')}>
              <ThemedView type="backgroundElement" style={styles.row}>
                <ThemedText>Your orders</ThemedText>
              </ThemedView>
            </Pressable>

            <Pressable onPress={() => logout()}>
              <ThemedView type="backgroundElement" style={styles.row}>
                <ThemedText themeColor="textSecondary">Logout</ThemedText>
              </ThemedView>
            </Pressable>
          </View>
        ) : (
          <View style={styles.section}>
            <ThemedText themeColor="textSecondary">
              Sign in to view your orders and manage your account.
            </ThemedText>
            <Pressable onPress={() => router.push('/login')}>
              <ThemedView type="background" style={styles.primaryButton}>
                <ThemedText type="smallBold">Sign in</ThemedText>
              </ThemedView>
            </Pressable>
            <Pressable onPress={() => router.push('/register')}>
              <ThemedView type="backgroundElement" style={styles.row}>
                <ThemedText>Create an account</ThemedText>
              </ThemedView>
            </Pressable>
          </View>
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    paddingTop: WebTopTabInset,
  },
  title: {
    fontSize: 24,
    marginTop: Spacing.three,
    marginBottom: Spacing.three,
  },
  section: {
    gap: Spacing.three,
  },
  row: {
    padding: Spacing.three,
    borderRadius: Spacing.two,
  },
  primaryButton: {
    padding: Spacing.three,
    borderRadius: Spacing.two,
    alignItems: 'center',
  },
});
