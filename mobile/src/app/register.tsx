import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';
import { getErrorMessage } from '@/lib/errors';

export default function RegisterScreen() {
  const { register } = useAuth();
  const theme = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    setError('');
    setIsSubmitting(true);
    try {
      await register(name, email, password);
      router.canGoBack() ? router.back() : router.replace('/');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="small" themeColor="textSecondary">
          Name
        </ThemedText>
        <ThemedView type="backgroundElement" style={styles.inputWrapper}>
          <TextInput
            value={name}
            onChangeText={setName}
            style={[styles.input, { color: theme.text }]}
          />
        </ThemedView>

        <ThemedText type="small" themeColor="textSecondary">
          Email
        </ThemedText>
        <ThemedView type="backgroundElement" style={styles.inputWrapper}>
          <TextInput
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            style={[styles.input, { color: theme.text }]}
          />
        </ThemedView>

        <ThemedText type="small" themeColor="textSecondary">
          Password
        </ThemedText>
        <ThemedView type="backgroundElement" style={styles.inputWrapper}>
          <TextInput
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            style={[styles.input, { color: theme.text }]}
          />
        </ThemedView>

        {!!error && <ThemedText themeColor="textSecondary">{error}</ThemedText>}

        <Pressable onPress={handleSubmit} disabled={isSubmitting}>
          <ThemedView type="background" style={styles.button}>
            <ThemedText type="smallBold">
              {isSubmitting ? 'Creating account...' : 'Create account'}
            </ThemedText>
          </ThemedView>
        </Pressable>

        <Pressable onPress={() => router.replace('/login')}>
          <ThemedText type="link" style={styles.link}>
            Already have an account? Sign in
          </ThemedText>
        </Pressable>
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
    padding: Spacing.three,
    gap: Spacing.one,
  },
  title: {
    fontSize: 24,
    marginBottom: Spacing.three,
  },
  inputWrapper: {
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    marginBottom: Spacing.two,
  },
  input: {
    height: 44,
    fontSize: 16,
  },
  button: {
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
    alignItems: 'center',
    marginTop: Spacing.two,
  },
  link: {
    textAlign: 'center',
    marginTop: Spacing.three,
  },
});
