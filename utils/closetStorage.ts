import AsyncStorage from '@react-native-async-storage/async-storage';
import { ClothingItem } from '../types/ClothingItem';

const CLOSET_KEY = 'closet_items';



export const saveClothingItem = async (item: ClothingItem) => {
  try {
    const storedData = await AsyncStorage.getItem(CLOSET_KEY);
    const items: ClothingItem[] = storedData ? JSON.parse(storedData) : [];

    items.push(item); // add new
    await AsyncStorage.setItem(CLOSET_KEY, JSON.stringify(items));

    console.log('✅ Clothing item saved:', item);
  } catch (error) {
    console.error('❌ Error saving clothing item', error);
  }
};

export const getClothingItems = async (): Promise<ClothingItem[]> => {
  try {
    const storedData = await AsyncStorage.getItem(CLOSET_KEY);
    return storedData ? JSON.parse(storedData) : [];
  } catch (error) {
    console.error('❌ Error loading clothing items', error);
    return [];
  }
};

export const updateClothingItem = async (updatedItem: ClothingItem) => {
  const items = await getClothingItems();
  const newItems = items.map(i => i.id === updatedItem.id ? updatedItem : i);
  await AsyncStorage.setItem(CLOSET_KEY, JSON.stringify(newItems));
};


export const deleteClothingItem = async (id: string) => {
  const items = await getClothingItems();
  const newItems = items.filter(i => i.id !== id);
  await AsyncStorage.setItem(CLOSET_KEY, JSON.stringify(newItems));
};

export const clearCloset = async () => {
  try {
    await AsyncStorage.removeItem(CLOSET_KEY);
    console.log('🧹 Closet cleared');
  } catch (error) {
    console.error('❌ Error clearing closet', error);
  }
};