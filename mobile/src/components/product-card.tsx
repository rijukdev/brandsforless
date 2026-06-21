import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { Spacing } from '@/constants/theme';
import { formatPrice } from '@/lib/format';
import type { Product } from '@/types';

export function ProductCard({ product }: { product: Product }) {
  const displayPrice = product.discountPrice ?? product.price;
  const hasDiscount = product.discountPrice != null && product.discountPrice < product.price;
  const brandName = typeof product.brand === 'object' ? product.brand?.name : product.brand;

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={() => router.push(`/product/${product._id}`)}>
      <ThemedView type="backgroundElement" style={styles.imageWrapper}>
        {product.images[0] ? (
          <Image source={{ uri: product.images[0] }} style={styles.image} contentFit="cover" />
        ) : (
          <View style={styles.imagePlaceholder}>
            <ThemedText type="small" themeColor="textSecondary">
              No image
            </ThemedText>
          </View>
        )}
      </ThemedView>
      {brandName && (
        <ThemedText type="smallBold" numberOfLines={1}>
          {brandName}
        </ThemedText>
      )}
      <ThemedText type="small" numberOfLines={1} themeColor="textSecondary">
        {product.name}
      </ThemedText>
      <View style={styles.priceRow}>
        <ThemedText type="smallBold">{formatPrice(displayPrice)}</ThemedText>
        {hasDiscount && (
          <ThemedText type="small" themeColor="textSecondary" style={styles.strike}>
            {formatPrice(product.price)}
          </ThemedText>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    gap: Spacing.half,
  },
  pressed: {
    opacity: 0.7,
  },
  imageWrapper: {
    aspectRatio: 1,
    borderRadius: Spacing.two,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  strike: {
    textDecorationLine: 'line-through',
  },
});
