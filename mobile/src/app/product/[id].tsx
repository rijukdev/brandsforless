import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { addCartItem } from '@/api/cart';
import { fetchProduct } from '@/api/products';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { getErrorMessage } from '@/lib/errors';
import { formatPrice } from '@/lib/format';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState('');

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => fetchProduct(id),
    enabled: !!id,
  });

  const addToCart = useMutation({
    mutationFn: () => addCartItem(id, 1),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      setMessage('Added to cart');
    },
    onError: (err) => setMessage(getErrorMessage(err)),
  });

  function handleAddToCart() {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    setMessage('');
    addToCart.mutate();
  }

  if (isLoading || !product) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText themeColor="textSecondary" style={styles.padded}>
          {isLoading ? 'Loading...' : 'Product not found.'}
        </ThemedText>
      </ThemedView>
    );
  }

  const displayPrice = product.discountPrice ?? product.price;
  const subClassName =
    product.subClass && typeof product.subClass === 'object' ? product.subClass.name : null;
  const brandName = typeof product.brand === 'object' ? product.brand?.name : product.brand;

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedView type="backgroundElement" style={styles.imageWrapper}>
          {product.images[0] && (
            <Image source={{ uri: product.images[0] }} style={styles.image} contentFit="cover" />
          )}
        </ThemedView>

        {brandName && <ThemedText type="smallBold">{brandName}</ThemedText>}
        <ThemedText type="subtitle" style={styles.name}>
          {product.name}
        </ThemedText>
        {subClassName && (
          <ThemedText themeColor="textSecondary" type="small">
            {subClassName}
          </ThemedText>
        )}

        <ThemedText type="title" style={styles.price}>
          {formatPrice(displayPrice)}
        </ThemedText>

        {product.description && <ThemedText>{product.description}</ThemedText>}

        <ThemedText themeColor="textSecondary" type="small">
          {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
        </ThemedText>

        <Pressable onPress={handleAddToCart} disabled={product.stock === 0 || addToCart.isPending}>
          <ThemedView type="background" style={styles.addButton}>
            <ThemedText type="smallBold">
              {addToCart.isPending ? 'Adding...' : 'Add to cart'}
            </ThemedText>
          </ThemedView>
        </Pressable>
        {!!message && <ThemedText themeColor="textSecondary">{message}</ThemedText>}

        {product.specifications.length > 0 && (
          <View style={styles.specsSection}>
            <ThemedText type="smallBold" style={styles.specsTitle}>
              Product Details
            </ThemedText>
            {product.styleCode && (
              <ThemedText type="small" themeColor="textSecondary">
                Style Code: {product.styleCode}
              </ThemedText>
            )}
            {product.specifications.map((spec, i) => (
              <ThemedView
                key={spec.label}
                type={i % 2 === 0 ? 'backgroundElement' : 'background'}
                style={styles.specRow}>
                <ThemedText type="small" themeColor="textSecondary" style={styles.specLabel}>
                  {spec.label}
                </ThemedText>
                <ThemedText type="small" style={styles.specValue}>
                  {spec.value}
                </ThemedText>
              </ThemedView>
            ))}
          </View>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  padded: {
    padding: Spacing.four,
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.two,
  },
  imageWrapper: {
    aspectRatio: 1,
    borderRadius: Spacing.three,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  name: {
    fontSize: 20,
    lineHeight: 26,
  },
  price: {
    fontSize: 24,
    lineHeight: 30,
    marginTop: Spacing.two,
  },
  addButton: {
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
    alignItems: 'center',
    marginTop: Spacing.two,
  },
  specsSection: {
    marginTop: Spacing.four,
    gap: Spacing.one,
  },
  specsTitle: {
    fontSize: 16,
    marginBottom: Spacing.one,
  },
  specRow: {
    flexDirection: 'row',
    padding: Spacing.two,
    borderRadius: Spacing.one,
  },
  specLabel: {
    flex: 1,
  },
  specValue: {
    flex: 1,
  },
});
