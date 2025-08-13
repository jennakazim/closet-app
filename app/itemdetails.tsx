// app/itemdetails/[id].tsx
import * as ImagePicker from 'expo-image-picker';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

import { ClothingItem } from '../types/ClothingItem';
import { categories, colorOptions, occasionOptions, seasonOptions } from '../types/LabelOptions';
import { deleteClothingItem, getClothingItems, updateClothingItem } from '../utils/closetStorage';
import { saveImageAsync } from '../utils/imageStorage';

export default function ItemDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  const [category, setCategory] = useState('');
  const [color, setColor] = useState('');
  const [season, setSeason] = useState('');
  const [material, setMaterial] = useState('');
  const [brand, setBrand] = useState('');
  const [occasion, setOccasion] = useState('');
  const [tags, setTags] = useState('');

  // Load existing item
  useEffect(() => {
    const loadItem = async () => {
      const allItems = await getClothingItems();
      const found = allItems.find(i => i.id === id);
      if (found) {
        setImageUri(found.image);
        setLabel(found.label || '');
        setCategory(found.category || '');
        setColor(found.color || '');
        setSeason(found.season || '');
        setMaterial(found.material || '');
        setBrand(found.brand || '');
        setOccasion(found.occasion || '');
        setTags(found.tags?.join(', ') || '');
      }
    };
    loadItem();
  }, [id]);

  // Pick new image
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  // Save updates
  const handleSave = async () => {
    if (!imageUri) {
      alert('Please select an image.');
      return;
    }
    if (!category) {
      alert('Please select a category.');
      return;
    }

    const savedUri = imageUri.startsWith('file:') ? await saveImageAsync(imageUri) : imageUri;

    const updatedItem: ClothingItem = {
      id: id!,
      label,
      image: savedUri,
      category,
      color: color || undefined,
      season: season || undefined,
      material: material || undefined,
      brand: brand || undefined,
      occasion: occasion || undefined,
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
    };

    await updateClothingItem(updatedItem);
    router.back();
  };

  // Delete item
  const handleDelete = async () => {
    Alert.alert('Delete Item', 'Are you sure you want to delete this item?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteClothingItem(id!);
          router.back();
        },
      },
    ]);
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Item Details',
          headerBackTitle: 'Back',
          animation: 'slide_from_right',
        }}
      />

      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity onPress={pickImage} style={styles.imagePicker}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.image} />
          ) : (
            <Text style={styles.imagePlaceholder}>Tap to pick an image</Text>
          )}
        </TouchableOpacity>

        <TextInput style={styles.input} placeholder="Title" value={label} onChangeText={setLabel} />

        {/* Category */}
        <Text style={styles.sectionLabel}>Category</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollRow}>
          {categories.map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.optionButton, category === c && styles.optionButtonSelected]}
              onPress={() => setCategory(c)}
            >
              <Text style={[styles.optionText, category === c && styles.optionTextSelected]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Color */}
        <Text style={styles.sectionLabel}>Color</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollRow}>
          {colorOptions.map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.optionButton, color === c && styles.optionButtonSelected]}
              onPress={() => setColor(c)}
            >
              <Text style={[styles.optionText, color === c && styles.optionTextSelected]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Season */}
        <Text style={styles.sectionLabel}>Season</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollRow}>
          {seasonOptions.map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.optionButton, season === c && styles.optionButtonSelected]}
              onPress={() => setSeason(c)}
            >
              <Text style={[styles.optionText, season === c && styles.optionTextSelected]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Occasion */}
        <Text style={styles.sectionLabel}>Occasion</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollRow}>
          {occasionOptions.map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.optionButton, occasion === c && styles.optionButtonSelected]}
              onPress={() => setOccasion(c)}
            >
              <Text style={[styles.optionText, occasion === c && styles.optionTextSelected]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <TextInput style={styles.input} placeholder="Material" value={material} onChangeText={setMaterial} />
        <TextInput style={styles.input} placeholder="Brand" value={brand} onChangeText={setBrand} />
        <TextInput style={styles.input} placeholder="Tags (comma separated)" value={tags} onChangeText={setTags} />

        <Button title="Save Changes" onPress={handleSave} />
        <View style={{ marginVertical: 10 }} />
        <Button title="Delete Item" onPress={handleDelete} color="red" />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: 'center',
  },
  imagePicker: {
    width: 250,
    height: 250,
    backgroundColor: '#eee',
    borderRadius: 10,
    marginBottom: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholder: {
    color: '#888',
  },
  image: {
    width: 250,
    height: 250,
    borderRadius: 10,
    margin: 8,
    resizeMode: 'contain'
  },
  input: {
    width: '100%',
    borderBottomWidth: 1,
    borderColor: '#ccc',
    marginBottom: 15,
    padding: 8,
  },
  sectionLabel: {
    alignSelf: 'flex-start',
    fontWeight: '600',
    marginBottom: 5,
    marginTop: 15,
  },
  scrollRow: {
    flexDirection: 'row',
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  optionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ccc',
    marginRight: 10,
    backgroundColor: '#f0f0f0',
  },
  optionButtonSelected: {
    backgroundColor: '#222',
    borderColor: '#222',
  },
  optionText: {
    color: '#555',
  },
  optionTextSelected: {
    color: '#fff',
  },
});
