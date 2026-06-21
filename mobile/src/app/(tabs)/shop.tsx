import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FlatList, StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchProducts } from '@/api/products';
import { ProductCard } from '@/components/product-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing, WebTopTabInset } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Product } from '@/types';

export default function ShopScreen() {
  const [search, setSearch] = useState('');
  const theme = useTheme();

  const { data, isLoading } = useQuery({
    queryKey: ['products', { search }],
    queryFn: () => fetchProducts({ search: search || undefined, limit: 20 }),
  });

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ThemedText type="subtitle" style={styles.title}>
          Shop
        </ThemedText>

        <ThemedView type="backgroundElement" style={styles.searchWrapper}>
          <TextInput
            placeholder="Search products..."
            placeholderTextColor={theme.textSecondary}
            value={search}
            onChangeText={setSearch}
            style={[styles.searchInput, { color: theme.text }]}
          />
        </ThemedView>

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
              <ThemedText themeColor="textSecondary">No products found.</ThemedText>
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
  title: {
    fontSize: 24,
    marginTop: Spacing.three,
    marginBottom: Spacing.three,
  },
  searchWrapper: {
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    marginBottom: Spacing.three,
  },
  searchInput: {
    height: 44,
    fontSize: 16,
  },
  row: {
    gap: Spacing.three,
  },
  listContent: {
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.four,
  },
});
