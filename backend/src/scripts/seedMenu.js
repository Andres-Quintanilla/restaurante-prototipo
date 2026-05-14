const crypto = require('crypto');
const { sequelize, Table, MenuItem } = require('../models');

const menu = [
  {
    name: 'Empanadas de queso andino',
    description: 'Tres empanadas horneadas con queso, llajua suave y salsa de hierbas.',
    category: 'Entradas',
    price: 24,
    imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Tequeños crocantes',
    description: 'Tequeños rellenos de queso con salsa de maracuyá picante.',
    category: 'Entradas',
    price: 28,
    imageUrl: 'https://images.unsplash.com/photo-1625938144755-652e08e359b7?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Tabla mini piqueo',
    description: 'Papas rústicas, chorizo, pollo crispy, queso y dos salsas de la casa.',
    category: 'Entradas',
    price: 49,
    imageUrl: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Burger Altiplano',
    description: 'Carne smash, queso cheddar, cebolla caramelizada, tocino y salsa especial.',
    category: 'Platos fuertes',
    price: 58,
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Pollo grillado al limón',
    description: 'Pechuga grillada con papas doradas, ensalada fresca y salsa de limón.',
    category: 'Platos fuertes',
    price: 62,
    imageUrl: 'https://images.unsplash.com/photo-1598515214146-dab39da1243d?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Lomo salteado urbano',
    description: 'Tiras de lomo, cebolla, tomate, papas fritas y arroz blanco.',
    category: 'Platos fuertes',
    price: 72,
    imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Pasta huancaína con pollo',
    description: 'Fettuccine en salsa huancaína cremosa con pollo grillado.',
    category: 'Platos fuertes',
    price: 64,
    imageUrl: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Bowl vegetariano quinoa',
    description: 'Quinoa, palta, garbanzos, verduras asadas y aderezo cítrico.',
    category: 'Platos fuertes',
    price: 54,
    imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Pizza personal cuatro quesos',
    description: 'Masa artesanal, mozzarella, parmesano, queso azul y gouda.',
    category: 'Platos fuertes',
    price: 55,
    imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Papas bravas de la casa',
    description: 'Papas crocantes con salsa brava, alioli y cebollín.',
    category: 'Acompañamientos',
    price: 25,
    imageUrl: 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Ensalada fresca',
    description: 'Lechuga, tomate cherry, pepino, zanahoria y vinagreta.',
    category: 'Acompañamientos',
    price: 22,
    imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Arroz cremoso con queso',
    description: 'Arroz estilo risotto con queso criollo y toque de perejil.',
    category: 'Acompañamientos',
    price: 23,
    imageUrl: 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Limonada frozen',
    description: 'Limonada granizada con hierbabuena.',
    category: 'Bebidas',
    price: 18,
    imageUrl: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Mocochinchi frío',
    description: 'Bebida tradicional de durazno deshidratado con canela.',
    category: 'Bebidas',
    price: 16,
    imageUrl: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Café americano',
    description: 'Café filtrado de tueste medio.',
    category: 'Bebidas',
    price: 14,
    imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Cheesecake de frutos rojos',
    description: 'Cheesecake cremoso con salsa de frutos rojos.',
    category: 'Postres',
    price: 32,
    imageUrl: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Brownie tibio',
    description: 'Brownie de chocolate con helado de vainilla.',
    category: 'Postres',
    price: 30,
    imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Flan casero',
    description: 'Flan tradicional con caramelo y crema.',
    category: 'Postres',
    price: 24,
    imageUrl: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&q=80'
  }
];

async function seed() {
  await sequelize.sync({ force: true });

  const tables = Array.from({ length: 12 }, (_, index) => ({
    number: index + 1,
    name: `Mesa ${index + 1}`,
    qrToken: crypto.randomUUID(),
    status: 'AVAILABLE'
  }));

  await Table.bulkCreate(tables);
  await MenuItem.bulkCreate(menu);

  console.log('Seed OK: mesas y menú creados.');
  await sequelize.close();
}

seed().catch(async error => {
  console.error(error);
  await sequelize.close();
  process.exit(1);
});
