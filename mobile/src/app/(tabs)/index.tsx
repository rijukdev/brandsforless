import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { FlatList, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchProducts } from '@/api/products';
import { ProductCard } from '@/components/product-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing, WebTopTabInset } from '@/constants/theme';
import type { Product } from '@/types';

export default function HomeScreen() {
  const { data, isLoading } = useQuery({
    queryKey: ['products', { page: 1, limit: 8 }],
    queryFn: () => fetchProducts({ page: 1, limit: 8 }),
  });

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ThemedView type="backgroundElement" style={styles.hero}>
          <ThemedText type="title" style={styles.heroTitle}>
            brandsforless
          </ThemedText>
          <ThemedText themeColor="textSecondary">Top brands at unbeatable prices.</ThemedText>
          <Pressable onPress={() => router.push('/shop')}>
            <ThemedView type="background" style={styles.cta}>
              <ThemedText type="smallBold">Shop now</ThemedText>
            </ThemedView>
          </Pressable>
        </ThemedView>

        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Featured products
        </ThemedText>

        {isLoading && <ThemedText themeColor="textSecondary">Loading...</ThemedText>}

        <FlatList
          data={data?.items ?? []}
          keyExtractor={(item: Product) => item._id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => <ProductCard product={item} />}
          ListEmptyComponent={
            !isLoading ? (
              <ThemedText themeColor="textSecondary">No products yet.</ThemedText>
            ) : null
          }
        />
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
  hero: {
    borderRadius: Spacing.three,
    padding: Spacing.four,
    gap: Spacing.two,
    marginTop: Spacing.three,
  },
  heroTitle: {
    fontSize: 32,
    lineHeight: 36,
  },
  cta: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.five,
    marginTop: Spacing.two,
  },
  sectionTitle: {
    fontSize: 18,
    marginTop: Spacing.four,
    marginBottom: Spacing.two,
  },
  row: {
    gap: Spacing.three,
  },
  listContent: {
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.four,
  },
});
