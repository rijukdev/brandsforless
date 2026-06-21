import { router } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput } from 'react-native';

import { fetchCart } from '@/api/cart';
import { createOrder } from '@/api/orders';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getErrorMessage } from '@/lib/errors';
import { formatPrice } from '@/lib/format';
import type { Address } from '@/types';

const emptyAddress: Address = {
  fullName: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: '',
  phone: '',
};

export default function CheckoutScreen() {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const [address, setAddress] = useState<Address>(emptyAddress);
  const [error, setError] = useState('');

  const { data: cart } = useQuery({ queryKey: ['cart'], queryFn: fetchCart });

  const placeOrder = useMutation({
    mutationFn: () => createOrder(address),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      router.replace(`/orders/${order._id}`);
    },
    onError: (err) => setError(getErrorMessage(err)),
  });

  function update(field: keyof Address) {
    return (value: string) => setAddress((prev) => ({ ...prev, [field]: value }));
  }

  const subtotal = cart?.items.reduce((sum, item) => sum + item.price * item.quantity, 0) ?? 0;

  function field(label: string, fieldKey: keyof Address) {
    return (
      <>
        <ThemedText type="small" themeColor="textSecondary">
          {label}
        </ThemedText>
        <ThemedView type="backgroundElement" style={styles.inputWrapper}>
          <TextInput
            value={address[fieldKey] ?? ''}
            onChangeText={update(fieldKey)}
            style={[styles.input, { color: theme.text }]}
          />
        </ThemedView>
      </>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <ThemedText type="subtitle" style={styles.title}>
        Shipping address
      </ThemedText>

      {field('Full name', 'fullName')}
      {field('Address line 1', 'line1')}
      {field('Address line 2 (optional)', 'line2')}
      {field('City', 'city')}
      {field('State', 'state')}
      {field('Postal code', 'postalCode')}
      {field('Country', 'country')}
      {field('Phone', 'phone')}

      <ThemedView type="backgroundElement" style={styles.summary}>
        <ThemedText type="smallBold">Order summary</ThemedText>
        {cart?.items.map((item) => (
          <ThemedView key={item.product._id} style={styles.summaryRow}>
            <ThemedText type="small">
              {item.product.name} &times; {item.quantity}
            </ThemedText>
            <ThemedText type="small">{formatPrice(item.price * item.quantity)}</ThemedText>
          </ThemedView>
        ))}
        <ThemedView style={styles.summaryRow}>
          <ThemedText type="smallBold">Total</ThemedText>
          <ThemedText type="smallBold">{formatPrice(subtotal)}</ThemedText>
        </ThemedView>
      </ThemedView>

      {!!error && <ThemedText themeColor="textSecondary">{error}</ThemedText>}

      <Pressable
        disabled={!cart?.items.length || placeOrder.isPending}
        onPress={() => {
          setError('');
          placeOrder.mutate();
        }}>
        <ThemedView type="background" style={styles.button}>
          <ThemedText type="smallBold">
            {placeOrder.isPending ? 'Placing order...' : 'Place order (Cash on delivery)'}
          </ThemedText>
        </ThemedView>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: Spacing.three,
    gap: Spacing.one,
  },
  title: {
    fontSize: 20,
    marginBottom: Spacing.two,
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
  summary: {
    borderRadius: Spacing.two,
    padding: Spacing.three,
    gap: Spacing.one,
    marginTop: Spacing.three,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
    alignItems: 'center',
    marginTop: Spacing.three,
    marginBottom: Spacing.five,
  },
});
