import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ScrollView, StyleSheet, View } from 'react-native';

import { fetchOrder } from '@/api/orders';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { formatPrice } from '@/lib/format';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => fetchOrder(id),
    enabled: !!id,
  });

  if (isLoading || !order) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText themeColor="textSecondary" style={styles.padded}>
          {isLoading ? 'Loading...' : 'Order not found.'}
        </ThemedText>
      </ThemedView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <ThemedText type="subtitle" style={styles.title}>
        Order #{order._id.slice(-8)}
      </ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.status}>
        Status: {order.status}
      </ThemedText>

      <ThemedText type="smallBold" style={styles.sectionTitle}>
        Items
      </ThemedText>
      {order.items.map((item) => (
        <View key={item.product} style={styles.row}>
          <ThemedText type="small">
            {item.name} &times; {item.quantity}
          </ThemedText>
          <ThemedText type="small">{formatPrice(item.price * item.quantity)}</ThemedText>
        </View>
      ))}

      <View style={styles.divider} />
      <View style={styles.row}>
        <ThemedText type="small" themeColor="textSecondary">
          Items
        </ThemedText>
        <ThemedText type="small">{formatPrice(order.itemsPrice)}</ThemedText>
      </View>
      <View style={styles.row}>
        <ThemedText type="small" themeColor="textSecondary">
          Shipping
        </ThemedText>
        <ThemedText type="small">{formatPrice(order.shippingPrice)}</ThemedText>
      </View>
      <View style={styles.row}>
        <ThemedText type="small" themeColor="textSecondary">
          Tax
        </ThemedText>
        <ThemedText type="small">{formatPrice(order.taxPrice)}</ThemedText>
      </View>
      <View style={styles.row}>
        <ThemedText type="smallBold">Total</ThemedText>
        <ThemedText type="smallBold">{formatPrice(order.totalPrice)}</ThemedText>
      </View>

      <ThemedText type="smallBold" style={styles.sectionTitle}>
        Shipping address
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {order.shippingAddress.fullName}
        {'\n'}
        {order.shippingAddress.line1}
        {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
        {'\n'}
        {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
        {order.shippingAddress.postalCode}
        {'\n'}
        {order.shippingAddress.country}
        {'\n'}
        {order.shippingAddress.phone}
      </ThemedText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  padded: {
    padding: Spacing.three,
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.one,
  },
  title: {
    fontSize: 20,
  },
  status: {
    marginBottom: Spacing.three,
    textTransform: 'capitalize',
  },
  sectionTitle: {
    marginTop: Spacing.three,
    marginBottom: Spacing.one,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.half,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.two,
  },
});
