import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchCart, removeCartItem, updateCartItem } from '@/api/cart';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing, WebTopTabInset } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { formatPrice } from '@/lib/format';
import type { CartItem } from '@/types';

export default function CartScreen() {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const queryClient = useQueryClient();

  const { data: cart, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: fetchCart,
    enabled: isAuthenticated,
  });

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: ['cart'] });
  }

  const updateQuantity = useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      updateCartItem(productId, quantity),
    onSuccess: invalidate,
  });

  const removeItem = useMutation({
    mutationFn: (productId: string) => removeCartItem(productId),
    onSuccess: invalidate,
  });

  if (isAuthLoading) {
    return <ThemedView style={styles.container} />;
  }

  if (!isAuthenticated) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.centered}>
          <ThemedText themeColor="textSecondary">Sign in to view your cart.</ThemedText>
          <Pressable onPress={() => router.push('/login')}>
            <ThemedView type="backgroundElement" style={styles.button}>
              <ThemedText type="smallBold">Sign in</ThemedText>
            </ThemedView>
          </Pressable>
        </SafeAreaView>
      </ThemedView>
    );
  }

  const subtotal =
    cart?.items.reduce((sum, item) => sum + item.price * item.quantity, 0) ?? 0;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ThemedText type="subtitle" style={styles.title}>
          Your cart
        </ThemedText>

        {isLoading && <ThemedText themeColor="textSecondary">Loading...</ThemedText>}

        {!isLoading && (!cart || cart.items.length === 0) && (
          <ThemedText themeColor="textSecondary">Your cart is empty.</ThemedText>
        )}

        <FlatList
          data={cart?.items ?? []}
          keyExtractor={(item: CartItem) => item.product._id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <ThemedView type="backgroundElement" style={styles.itemRow}>
              {item.product.images[0] && (
                <Image source={{ uri: item.product.images[0] }} style={styles.itemImage} />
              )}
              <View style={styles.itemDetails}>
                <ThemedText type="smallBold" numberOfLines={1}>
                  {item.product.name}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {formatPrice(item.price)} &times; {item.quantity}
                </ThemedText>
                <View style={styles.itemActions}>
                  <Pressable
                    onPress={() =>
                      updateQuantity.mutate({
                        productId: item.product._id,
                        quantity: item.quantity + 1,
                      })
                    }>
                    <ThemedText type="link">+</ThemedText>
                  </Pressable>
                  <Pressable
                    disabled={item.quantity <= 1}
                    onPress={() =>
                      updateQuantity.mutate({
                        productId: item.product._id,
                        quantity: item.quantity - 1,
                      })
                    }>
                    <ThemedText type="link">-</ThemedText>
                  </Pressable>
                  <Pressable onPress={() => removeItem.mutate(item.product._id)}>
                    <ThemedText type="link" themeColor="textSecondary">
                      Remove
                    </ThemedText>
                  </Pressable>
                </View>
              </View>
              <ThemedText type="smallBold">{formatPrice(item.price * item.quantity)}</ThemedText>
            </ThemedView>
          )}
        />

        {cart && cart.items.length > 0 && (
          <View style={styles.footer}>
            <View style={styles.subtotalRow}>
              <ThemedText type="smallBold">Subtotal</ThemedText>
              <ThemedText type="smallBold">{formatPrice(subtotal)}</ThemedText>
            </View>
            <Pressable onPress={() => router.push('/checkout')}>
              <ThemedView type="background" style={styles.checkoutButton}>
                <ThemedText type="smallBold">Proceed to checkout</ThemedText>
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
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
  },
  title: {
    fontSize: 24,
    marginTop: Spacing.three,
    marginBottom: Spacing.three,
  },
  listContent: {
    gap: Spacing.two,
    paddingBottom: BottomTabInset + Spacing.four,
  },
  itemRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    padding: Spacing.two,
    borderRadius: Spacing.two,
    alignItems: 'center',
  },
  itemImage: {
    width: 56,
    height: 56,
    borderRadius: Spacing.one,
  },
  itemDetails: {
    flex: 1,
    gap: Spacing.half,
  },
  itemActions: {
    flexDirection: 'row',
    gap: Spacing.three,
    marginTop: Spacing.half,
  },
  footer: {
    paddingVertical: Spacing.three,
    gap: Spacing.two,
  },
  subtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.five,
  },
  checkoutButton: {
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
    alignItems: 'center',
  },
});
