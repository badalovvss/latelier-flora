export interface SizeOption {
  label: string;      // "Standart", "Premium", "VIP"
  price_add: number;  // 0, 35, 75
  desc: string;       // "15–19 ədəd təzə çiçək"
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
}

export interface Bouquet3DConfig {
  enabled: boolean;
  packaging: 'velvet_box' | 'luxury_wrap' | 'glass_vase' | 'wicker_basket';
  boxColor: string;
  flowerType: 'roses' | 'peonies' | 'tulips' | 'mixed';
  primaryColor: string;
  secondaryColor: string;
  density: 'compact' | 'lush' | 'royal';
  foliage: 'eucalyptus' | 'gypsophila' | 'both' | 'none';
  ribbonColor: string;
}

export interface Product {
  id: string;
  category_id: string | null;
  title: string;
  slug: string;
  description: string | null;
  base_price: number;
  image_url: string;
  model_3d_url?: string | null;
  config_3d?: Bouquet3DConfig | null;
  size_options: SizeOption[];
  in_stock: boolean;
  is_featured: boolean;
  created_at: string;
  categories?: {
    name: string;
    slug: string;
  };
}

export interface OrderItem {
  id?: string;
  order_id?: string;
  product_id: string | null;
  product_title: string;
  selected_size: string;
  quantity: number;
  unit_price: number;
}


export interface Order {
  id: string;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  delivery_date: string;
  delivery_slot: string;
  card_message: string | null;
  is_anonymous: boolean;
  payment_method: 'card_sim' | 'whatsapp';
  payment_status: 'paid' | 'pending';
  order_status: 'preparing' | 'courier' | 'delivered' | 'cancelled';
  total_amount: number;
  created_at: string;
  order_items?: OrderItem[];
}