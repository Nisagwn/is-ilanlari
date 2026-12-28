import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CityFilter } from '@/components/CityFilter';
import { JobList } from '@/components/JobList';
import { LoadingState } from '@/components/LoadingState';
import { SearchInput } from '@/components/SearchInput';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { spacing } from '@/theme';

const SEARCH_DELAY_MS = 400;

export default function JobsScreen() {
  const [searchText, setSearchText] = useState('');
  const [city, setCity] = useState<string | null>(null);

  const typedSearch = searchText.trim();
  const search = useDebouncedValue(typedSearch, SEARCH_DELAY_MS);
  // Yazma sürerken eski aramanın sonuçları yeni aramanınmış gibi görünmesin.
  const isTyping = typedSearch !== search;

  return (
    <View style={styles.container}>
      <SearchInput value={searchText} onChange={setSearchText} />
      <CityFilter value={city} onChange={setCity} />
      <View style={styles.list}>
        {isTyping ? (
          <LoadingState label="Aranıyor…" />
        ) : (
          // key: filtre değişince liste baştan başlasın, eski kaydırma konumu kalmasın.
          <JobList key={`${search}|${city}`} filters={{ search, city }} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: spacing.md, paddingTop: spacing.sm },
  list: { flex: 1 },
});
