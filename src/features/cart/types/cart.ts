export interface CartItem {
  id: string | number;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  unit: string;
  image: string;
  quantity: number;
  stock: number;
}
