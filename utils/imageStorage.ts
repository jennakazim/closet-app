// utils/imageStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';


const STORAGE_KEY = 'clothing_image_uris';

// Save image to file system & return new URI
import { nanoid } from 'nanoid/non-secure';

export async function saveImageAsync(uri: string): Promise<string> {
  try {
    if (uri.startsWith(FileSystem.documentDirectory || '')) {
      return uri;
    }

    const fileName = `${nanoid()}.jpg`;
    const destPath = FileSystem.documentDirectory + fileName;

    await FileSystem.copyAsync({
      from: uri,
      to: destPath,
    });

    return destPath;
  } catch (error) {
    console.error('❌ Error saving image:', error);
    throw error;
  }
}

// Save image URI to AsyncStorage list
export async function storeImageUri(uri: string) {
  try {
    const storedUris = await getStoredImageUris();
    storedUris.push(uri);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(storedUris));
  } catch (error) {
    console.error('❌ Error storing image URI:', error);
  }
}

// Get all stored URIs
export async function getStoredImageUris(): Promise<string[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('❌ Error fetching image URIs:', error);
    return [];
  }
}

// Remove image from storage & file system
export async function deleteImage(uri: string) {
  try {
    await FileSystem.deleteAsync(uri, { idempotent: true });
    const uris = await getStoredImageUris();
    const filtered = uris.filter((item) => item !== uri);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('❌ Error deleting image:', error);
  }
}

