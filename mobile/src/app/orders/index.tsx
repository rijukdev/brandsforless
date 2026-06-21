import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { FlatList, Pressable, StyleSheet } from 'react-native';

import { fetchMyOrders } from '@/api/orders';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { formatPrice } from '@/lib/format';
import type { Order } from '@/types';

export default function OrdersScreen() {
  const { data: orders, isLoading } = useQuery({
    queryKey: ['orders', 'me'],
    queryFn: fetchMyOrders,
  });

  return (
    <ThemedView style={styles.container}>
      {isLoading && <ThemedText themeColor="textSecondary" style={styles.padded}>Loading...</ThemedText>}

      {!isLoading && (!orders || orders.length === 0) && (
        <ThemedText themeColor="textSecondary" style={styles.padded}>
          You haven&apos;t placed any orders yet.
        </ThemedText>
      )}

      <FlatList
        data={orders ?? []}
        keyExtractor={(item: Order) => item._id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable onPress={() => router.push(`/orders/${item._id}`)}>
            <ThemedView type="backgroundElement" style={styles.row}>
              <ThemedView style={styles.rowText}>
                <ThemedText type="smallBold">Order #{item._id.slice(-8)}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {new Date(item.createdAt).toLocaleDateString()} &middot; {item.status}
                </ThemedText>
              </ThemedView>
              <ThemedText type="smallBold">{formatPrice(item.totalPrice)}</ThemedText>
            </ThemedView>
          </Pressable>
        )}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  padded: {
    padding: Spacing.three,
  },
  list: {
    padding: Spacing.three,
    gap: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.three,
    borderRadius: Spacing.two,
  },
  rowText: {
    gap: Spacing.half,
  },
});
