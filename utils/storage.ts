// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { ClothingItem } from '../types/ClothingItem';

// const CLOSET_KEY = 'closet';

// export const saveCloset = async (closet: ClothingItem[]) => {
//   await AsyncStorage.setItem(CLOSET_KEY, JSON.stringify(closet));
// };

// export const loadCloset = async (): Promise<ClothingItem[]> => {
//   const data = await AsyncStorage.getItem(CLOSET_KEY);
//   return data ? JSON.parse(data) : [];
// };