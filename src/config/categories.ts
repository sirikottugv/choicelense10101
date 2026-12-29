export interface CategoryItem {
  id: string;
  label: string;
  query: string;
  description: string;
  iconName:
    | 'smartphone'
    | 'laptop'
    | 'headphones'
    | 'watch'
    | 'cpu'
    | 'home'
    | 'shirt'
    | 'package';
}

export const PRODUCT_CATEGORIES: CategoryItem[] = [
  {
    id: 'smartphones',
    label: 'Smartphones',
    query: '5G smartphone 256GB',
    description: 'Compare exact storage, RAM, camera & chipset variants',
    iconName: 'smartphone',
  },
  {
    id: 'laptops',
    label: 'Laptops',
    query: 'laptop 16GB RAM 512GB SSD',
    description: 'Ultrabooks, creator machines & gaming systems',
    iconName: 'laptop',
  },
  {
    id: 'headphones',
    label: 'Headphones',
    query: 'wireless noise cancelling headphones',
    description: 'Over-ear ANC, studio monitors & true wireless earbuds',
    iconName: 'headphones',
  },
  {
    id: 'smartwatches',
    label: 'Smartwatches',
    query: 'smartwatch GPS AMOLED',
    description: 'Fitness trackers, Wear OS & watchOS editions',
    iconName: 'watch',
  },
  {
    id: 'electronics',
    label: 'Electronics',
    query: '4K monitor USB-C',
    description: 'Displays, tablets, cameras & desk hardware',
    iconName: 'cpu',
  },
  {
    id: 'home-appliances',
    label: 'Home Appliances',
    query: 'robot vacuum purifier',
    description: 'Air purifiers, vacuums, espresso & smart home gear',
    iconName: 'home',
  },
  {
    id: 'fashion',
    label: 'Fashion',
    query: 'running shoes breathable',
    description: 'Footwear, outerwear & everyday wardrobe staples',
    iconName: 'shirt',
  },
  {
    id: 'other',
    label: 'Other Products',
    query: 'ergonomic office chair',
    description: 'Furniture, luggage, stationery & consumer essentials',
    iconName: 'package',
  },
];

// Neutral example queries (no fabricated live popularity counts)
export const SUGGESTED_SEARCHES = [
  'Samsung Galaxy S25 Ultra 256GB',
  'MacBook Air M3 16GB',
  'Sony WH-1000XM5',
  'iPhone 16 Pro 256GB',
  'Dell XPS 13',
  'Apple Watch Series 10',
];
