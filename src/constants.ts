import { Emirate, Category } from './types';

export const EMIRATES: Emirate[] = [
  'Dubai',
  'Abu Dhabi',
  'Sharjah',
  'Ajman',
  'Ras Al Khaimah',
  'Fujairah',
  'Umm Al Quwain'
];

export const CATEGORIES: Category[] = [
  'Motors',
  'Property',
  'Jobs',
  'Electronics',
  'Home & Garden',
  'Classifieds',
  'Community'
];

export const CATEGORY_ICONS: Record<Category, string> = {
  'Motors': 'Car',
  'Property': 'Home',
  'Jobs': 'Briefcase',
  'Electronics': 'Smartphone',
  'Home & Garden': 'Lamp',
  'Classifieds': 'Tag',
  'Community': 'Users'
};
