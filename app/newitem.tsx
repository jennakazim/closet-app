// AddItemScreen.tsx
import * as ImagePicker from 'expo-image-picker';
import { Stack, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Button,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity
} from 'react-native';
// import label options
import { categories, colorOptions, occasionOptions, seasonOptions } from '../types/LabelOptions';
// import imageStorage functions 
import { saveImageAsync, storeImageUri } from '../utils/imageStorage';

const AddItemScreen = () => {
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


  // HANDLE IMAGE PICKING
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      // !!!!!! @JENNA TODO: UPDATE LATER - MEDIA TYPE OPTIONS DEPRACATED!!!!!!
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);

    }
  };


  return (
    <>
      <Stack.Screen
        options={{
          title: 'Add Clothing Item',
          headerBackTitle: 'Back',
          animation: 'slide_from_left', // This will make the screen slide in from the left
        }}
      />


      <ScrollView contentContainerStyle={styles.container}>
        {/* <Text style={styles.header}>Add Clothing Item</Text> */}

        <TouchableOpacity onPress={pickImage} style={styles.imagePicker}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.image} />
          ) : (
            <Text style={styles.imagePlaceholder}>Tap to pick an image</Text>
          )}
        </TouchableOpacity>

        <TextInput style={styles.input} placeholder="Title" value={label} onChangeText={setLabel} />

        {/* CHANGE CATEGORY */}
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

        {/* CHANGE COLOR */}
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

        {/* CHANGE SEASON */}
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

        {/* CHANGE OCCASION */}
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


        {/* SAVE BUTTON */}
        {/* NEW CHANGE: SAVE IMAGE TO FILE SYSTEM AND URI TO ASYNC STORAGE */}
        <Button
          title="Save Item"
          onPress={async () => {
            try {
              if (!imageUri) {
                alert('Please select an image.');
                return;
              }

              // Save image file to persistent storage
              const savedUri = await saveImageAsync(imageUri);

              // Store permanent URI in AsyncStorage (for now just URI, later with metadata)
              await storeImageUri(savedUri);

              // You can also store metadata here:
              // await storeItem({ uri: savedUri, label, category, color, season, material, brand, occasion, tags });

              // Navigate back to closet
              router.replace('/');
            } catch (error) {
              console.error('Error saving item:', error);
              alert('Failed to save item.');
            }
          }}
        />
      </ScrollView>
    </>
  );
};

export default AddItemScreen;

// STYLING

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: 'center',
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  imagePicker: {
    width: 200,
    height: 240,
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
    width: 200,
    height: 240,
    borderRadius: 10,
    margin: 8,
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


