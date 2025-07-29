export type ClothingItem = {
  id: string;
  label: string;
  imageURI: string;
  
  category: string;
  color?: string;
  season?: string;
  material?: string;
  brand?: string;
  occasion?: string;
  tags?: string[];
};