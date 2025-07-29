import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { ClothingItem } from '../../types/ClothingItem';


const dummyCloset: ClothingItem[] = [
  {
    id: '1',
    label: 'Snoopy Shirt',
    image: require('../../assets/clothing/tops/tshirt.jpg'),
    category: 'Tops',
    color: 'White',
    season: 'Summer',
    brand: 'Uniqlo',
    tags: ['Vintage', 'Snoopy'],
  },
    {
    id: '3',
    label: 'Trench Coat',
    image: require('../../assets/clothing/outerwear/trench.jpeg'),
    category: 'Outerwear',
    season: 'Fall',
    color: 'Tan',
    brand: 'Ralph Lauren',
    material: 'Wool',
  },
  {
    id: '2',
    label: 'Blue Jeans',
    image: require('../../assets/clothing/bottoms/jeans.jpg'),
    category: 'Bottoms',
    tags: ['Favorites'],
  },

];

// const categories = ['All', 'Tops', 'Bottoms', 'Outerwear', 'Dresses', 'Shoes', 'Accessories'];
// const colorOptions = ['White', 'Black', 'Grey', 'Brown', 'Tan', 'Navy', 'Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple', 'Pink'];
// const seasonOptions = ['Spring', 'Summer', 'Fall', 'Winter'];
// const occasionOptions = ['Casual', 'Dressy Casual', 'Formal', 'Professional', 'Party'];
import { categories, colorOptions, occasionOptions, seasonOptions } from '../../types/LabelOptions';

export default function HomeScreen() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [filters, setFilters] = useState<{
    color?: string;
    season?: string;
    material?: string;
    brand?: string;
    occasion?: string;
    tags?: string;
  }>({});

  const [searchTerm, setSearchTerm] = useState('');
  const [searchVisible, setSearchVisible] = useState(false);

  const [filterModalVisible, setFilterModalVisible] = useState(false);

  type FilterKey = 'color' | 'season' | 'material' | 'brand' | 'occasion' | 'tags';

  const uniqueFromCloset = (key: FilterKey): string[] => {
    const values = dummyCloset
      .map((item) => item[key])
      .flat()
      .filter((val): val is string => typeof val === 'string');

    return Array.from(new Set(values)).slice(0, 5);
  };

  // labels that are searchable
  const brandOptions = uniqueFromCloset('brand');
  const materialOptions = uniqueFromCloset('material');
  const tagOptions = uniqueFromCloset('tags');

  // HANDLE FILTERING
  const filteredCloset = dummyCloset.filter((item) => {
    const categoryMatch =
      selectedCategory === 'All' || item.category === selectedCategory;

    const matchesFields = Object.entries(filters).every(([key, value]) => {
      if (!value || value.trim() === '') return true;
      if (key === 'tags') return true;
      const itemValue = item[key as keyof ClothingItem];
      return typeof itemValue === 'string' && itemValue.toLowerCase().includes(value.toLowerCase());
    });

    const matchesTags =
      !filters.tags ||
      (item.tags &&
        item.tags.some((tag) =>
          tag.toLowerCase().includes(filters.tags!.toLowerCase())
        ));

    const matchesSearch =
      !searchTerm ||
      item.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.brand && item.brand.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.tags && item.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase())));

    return categoryMatch && matchesFields && matchesTags && matchesSearch;
  });

  // EACH CLOTHING ITEM IS TOUCHABLE
  const renderItem = ({ item }: { item: ClothingItem }) => (
    <TouchableOpacity style={styles.itemBox}>
      <Image source={item.image} style={styles.image} />
      <Text style={styles.label}>{item.label}</Text>
    </TouchableOpacity>
  );

  // SELECTABLE HORIZONTAL FILTERS
  const renderHorizontalFilter = (label: string, options: string[], key: keyof typeof filters) => (
    <View style={{ marginBottom: 12 }}>
      <Text style={{ fontWeight: 'bold' }}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <TouchableOpacity
          onPress={() => setFilters((prev) => ({ ...prev, [key]: '' }))}
          style={styles.optionChip}
        >
          <Text style={styles.optionText}>(Any)</Text>
        </TouchableOpacity>

        {options.map((option) => {
          const isSelected = filters[key] === option;
          return (
            <TouchableOpacity
              key={option}
              onPress={() => setFilters((prev) => ({ ...prev, [key]: option }))}
              style={[
                styles.optionChip,
                isSelected && styles.activeOptionChip,
              ]}
            >
              <Text style={[
                styles.optionText,
                isSelected && styles.activeOptionText,
              ]}>
                {option}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Closet</Text>
        <View style={styles.headerButtons}>

          {/* CLEAR BUTTON */}
          <TouchableOpacity onPress={() => {
            setFilters({});
            setSearchTerm('');
          }} style={{ marginRight: 10 }}>
            <Ionicons name="close-circle" size={24} color="black" />
          </TouchableOpacity>

          {/* SEARCH BUTTON */}
          <TouchableOpacity onPress={() => setSearchVisible(true)}>
            <Ionicons name="search" size={24} color="black" />
          </TouchableOpacity>

          {/* FILTER BUTTON */}
          <TouchableOpacity onPress={() => setFilterModalVisible(true)} style={{ marginLeft: 10 }}>
            <Ionicons name="filter" size={24} color="black" />
          </TouchableOpacity>
        </View>
      </View>

      {/* CATEGORY BUTTONS (e.g. Tops, Bottoms, Etc.) */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryBar}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat}
            onPress={() => setSelectedCategory(cat)}
            style={[styles.categoryButton, selectedCategory === cat && styles.activeCategoryButton]}
          >
            <Text style={[styles.categoryText, selectedCategory === cat && styles.activeCategoryText]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* STORE ALL IMAGES */}

      <FlatList
        data={filteredCloset}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        numColumns={2}
        contentContainerStyle={styles.list}
      />

      {/* SEARCH MODAL */}
      {searchVisible && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Search Closet</Text>
            <TextInput
              placeholder="Search by label, brand, or tag"
              value={searchTerm}
              onChangeText={setSearchTerm}
              style={styles.input}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
              <TouchableOpacity onPress={() => setSearchVisible(false)}>
                <Text style={{ color: 'blue' }}>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setSearchTerm('')}>
                <Text style={{ color: 'red' }}>Clear</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* FILTER MODAL */}
      {filterModalVisible && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Filter Closet</Text>

            {renderHorizontalFilter('COLOR', colorOptions, 'color')}
            {renderHorizontalFilter('SEASON', seasonOptions, 'season')}
            {renderHorizontalFilter('OCCASION', occasionOptions, 'occasion')}

            {[
              { label: 'BRAND', key: 'brand', options: brandOptions },
              { label: 'MATERIAL', key: 'material', options: materialOptions },
              { label: 'TAGS', key: 'tags', options: tagOptions },
            ].map(({ label, key, options }) => (
              <View key={label} style={{ marginBottom: 12 }}>
                <Text style={{ fontWeight: 'bold' }}>{label}</Text>
                <TextInput
                  placeholder={`Filter by ${label.toLowerCase()}`}
                  value={filters[key as FilterKey] ?? ''}
                  onChangeText={(text) =>
                    setFilters((prev) => ({ ...prev, [key as FilterKey]: text }))
                  }
                  style={styles.input}
                />
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {options.map((option) => {
                    const isSelected = filters[key as FilterKey] === option;
                    return (
                      <TouchableOpacity
                        key={option}
                        onPress={() =>
                          setFilters((prev) => ({ ...prev, [key]: option }))
                        }
                        style={[
                          styles.optionChip,
                          isSelected && styles.activeOptionChip,
                        ]}
                      >
                        <Text
                          style={[
                            styles.optionText,
                            isSelected && styles.activeOptionText,
                          ]}
                        >
                          {option}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            ))}

            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <TouchableOpacity onPress={() => setFilterModalVisible(false)}>
                <Text style={{ color: 'blue' }}>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setFilters({})}>
                <Text style={{ color: 'red' }}>Clear Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}






// ***** STYLE STUFF *****

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 40,
  },
  title: { fontSize: 28, fontWeight: 'bold' },
  headerButtons: { flexDirection: 'row', alignItems: 'center' },
  categoryBar: { flexGrow: 0, marginBottom: 16 },
  categoryButton: {
    backgroundColor: '#eee',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    marginRight: 8,
  },
  activeCategoryButton: { backgroundColor: '#222' },
  categoryText: { fontSize: 14, fontWeight: '500' },
  activeCategoryText: { color: 'white' },
  list: { gap: 16 },
  itemBox: {
    width: '47%',
    margin: 8,
    marginBottom: 0,
    marginTop: 0,
    alignItems: 'center',
    backgroundColor: '#f2f2f2',
    padding: 10,
    borderRadius: 10,
  },
  image: { width: 100, height: 120, resizeMode: 'contain' },
  label: { marginTop: 8, fontSize: 14 },
  modalOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    width: '90%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 8,
    marginTop: 4,
  },
  optionChip: {
    backgroundColor: '#eee',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginTop: 6,
  },
  optionText: {
    fontSize: 13,
  },
  activeOptionChip: {
    backgroundColor: '#222',
  },

  activeOptionText: {
    color: 'white',
  }
});
