export interface Product {
  id: string;
  slug?: string;
  name: string;
  price: number;
  category: 'shirts' | 'sweatshirts' | 'jeans' | 'sweatpants';
  images: string[];
  description: string;
  sizeStocks: { size: string; stock: number }[];
  sizes: string[];
  isNew: boolean;
  isTrending: boolean;
  collection?: string;
}
