export type ProductCategory = 'Hambúrgueres' | 'Fahitas' | 'Magoga' | 'Batata Mexicana' | 'Combos';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  ingredients: string[];
  price: number | null;
  image: string | null;
  photoPosition?: 'left' | 'center' | 'right' | 'single' | 'combo';
  featured?: boolean;
}

export const products: Product[] = [
  {
    id: 'big-flavour',
    name: 'Big Flavour',
    category: 'Hambúrgueres',
    ingredients: [
      '180g de carne bovina',
      'Queijo cheddar',
      'Cenoura',
      'Tomate',
      'Bacon',
      'Cebola caramelizada',
      'Ovo',
      'Molho especial da casa',
    ],
    price: 5600,
    image: '/tela_3.jpg',
    photoPosition: 'left',
    featured: true,
  },
  {
    id: 'smash-flavour',
    name: 'Smash Flavour',
    category: 'Hambúrgueres',
    ingredients: [
      '100g de carne bovina',
      'Bacon',
      'Cebola caramelizada',
      'Batata palha',
      'Molho especial da casa',
    ],
    price: 3000,
    image: '/tela_3.jpg',
    photoPosition: 'center',
    featured: true,
  },
  {
    id: 'fahita-carne-moida',
    name: 'Fahita Bisa',
    category: 'Fahitas',
    ingredients: [
      'Carne moída',
      'Cebola picada',
      'Salsa',
      'Temperos especiais',
    ],
    price: 4400,
    image: '/tela_3.jpg',
    photoPosition: 'right',
    featured: true,
  },
  {
    id: 'magoga',
    name: 'Magoga',
    category: 'Magoga',
    ingredients: ['Frango', 'Repolho', 'Ovo'],
    price: 2500,
    image: '/magoga.jpg',
    photoPosition: 'single',
  },
  {
    id: 'batata-mexicana',
    name: 'Batata Mexicana',
    category: 'Batata Mexicana',
    ingredients: ['Chouriço caseiro', 'Molhos especiais', 'Batata'],
    price: 1750,
    image: '/batata_mexicana.jpg',
    photoPosition: 'single',
  },
  {
    id: 'menu-individual',
    name: 'Menu Individual',
    category: 'Combos',
    ingredients: ['1 Smash Flavour', '1 Coca-Cola'],
    price: 3500,
    image: '/menu_individual.png',
    photoPosition: 'combo',
  },
  {
    id: 'combo-menu-duo',
    name: 'Combo Menu Duo',
    category: 'Combos',
    ingredients: ['2 Smash Flavour', '1 Batata Mexicana', '2 bebidas'],
    price: 8000,
    image: '/combo_menu_duo.png',
    photoPosition: 'combo',
  },
  {
    id: 'combo-menu-grupo',
    name: 'Combo Menu Grupo',
    category: 'Combos',
    ingredients: ['4 Big Flavour', '2 Smash Flavour', '2 Fahitas', '2 Batatas Mexicanas', '2 bebidas'],
    price: 38000,
    image: '/combo_menu_grupo.png',
    photoPosition: 'combo',
  },
  {
    id: 'combo-box-incha',
    name: 'Combo Box Incha',
    category: 'Combos',
    ingredients: ['2 Big Flavour', '1 Smash Flavour', '2 Fahitas', '1 Batata Mexicana', '1 bebida'],
    price: 27000,
    image: '/combo_box_incha_(1).png',
    photoPosition: 'combo',
  },
];

export const whatsappNumber = '244943952195';
export const whatsappDisplayNumber = '+244 943 952 195';
