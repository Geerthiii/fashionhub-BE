require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { connectDB } = require('./config/db');
const User = require('./models/User');
const Product = require('./models/Product');
const Category = require('./models/Category');

const SEED_PRODUCTS = [
  {
    sku: 'FH-KNC-001',
    name: 'Royal Heritage Kanchipuram Silk Saree',
    price: 8499,
    mrp: 10999,
    discountLabel: '23% OFF',
    badge: 'FEATURED',
    badgeColor: '#670A1F',
    badgeTextColor: '#FFFFFF',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=950&q=86',
    gallery: [
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=950&q=86',
      'https://images.unsplash.com/photo-1583391733981-8498408a9d66?auto=format&fit=crop&w=1050&q=86',
      'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1800&q=88',
    ],
    category: 'silk',
    collection: 'Kanchipuram Silk',
    fabric: 'Pure Silk',
    weave: 'Traditional Zari',
    occasion: 'Wedding, Festive',
    texture: 'Rich & Lustrous',
    colorOptions: ['Royal Maroon', 'Antique Gold', 'Rose Pink'],
    care: 'Dry clean only. Store folded in a breathable muslin cloth.',
    description:
      'Signature mulberry silk saree paired with an intricately bordered antique gold zari pallu.',
    stock: 14,
    rating: 4.9,
    reviewCount: 128,
  },
  {
    sku: 'FH-KNC-102',
    name: 'Traditional Kanchi Silk Saree',
    price: 8499,
    mrp: 11499,
    discountLabel: '26% OFF',
    badge: 'NEW ARRIVAL',
    badgeColor: '#A81B2C',
    badgeTextColor: '#FFFFFF',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=950&q=86',
    category: 'silk',
    collection: 'Kanchipuram Silk',
    fabric: 'Pure Kanchipuram Silk',
    weave: 'Temple Border Zari',
    occasion: 'Wedding, Festive',
    texture: 'Rich & Structured',
    colorOptions: ['Crimson Maroon', 'Antique Gold', 'Deep Plum'],
    care: 'Dry clean only.',
    description: 'Classic temple-border Kanchipuram weave with heirloom motifs.',
    stock: 18,
    rating: 4.8,
    reviewCount: 94,
  },
  {
    sku: 'FH-BNR-204',
    name: 'Elegant Banarasi Saree',
    price: 15999,
    mrp: 18999,
    discountLabel: '16% OFF',
    badge: 'BESTSELLER',
    badgeColor: '#D9A11A',
    badgeTextColor: '#2B1B04',
    image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=950&q=86',
    category: 'designer',
    collection: 'Banarasi Silk',
    fabric: 'Banarasi Katan Silk',
    weave: 'Handwoven Brocade',
    occasion: 'Reception, Festive',
    texture: 'Smooth & Regal',
    colorOptions: ['Mustard Gold', 'Champagne', 'Bronze'],
    care: 'Professional dry clean recommended.',
    description: 'Luminous golden Banarasi katan silk featuring floral jaal brocade.',
    stock: 9,
    rating: 4.9,
    reviewCount: 142,
  },
  {
    sku: 'FH-BRD-301',
    name: 'Premium Wedding Collection',
    price: 12999,
    mrp: 16999,
    discountLabel: '24% OFF',
    badge: 'EXCLUSIVE',
    badgeColor: '#670A1F',
    badgeTextColor: '#FFFFFF',
    image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1800&q=88',
    category: 'wedding',
    collection: 'Bridal Sarees',
    fabric: 'Bridal Silk Blend',
    weave: 'Royal Zari Pallu',
    occasion: 'Bridal, Muhurtham',
    texture: 'Plush & Luminous',
    colorOptions: ['Bridal Crimson', 'Rose Gold', 'Wine Maroon'],
    care: 'Dry clean only.',
    description: 'Statement bridal saree adorned with a grand zari pallu.',
    stock: 6,
    rating: 5.0,
    reviewCount: 78,
  },
  {
    sku: 'FH-MYS-405',
    name: 'Classic Mysore Silk Saree',
    price: 5499,
    mrp: 6999,
    discountLabel: '21% OFF',
    badge: 'SALE',
    badgeColor: '#C92C33',
    badgeTextColor: '#FFFFFF',
    image: 'https://images.unsplash.com/photo-1605763240000-7e93b172d754?auto=format&fit=crop&w=950&q=86',
    category: 'cotton',
    collection: 'Mysore Silk',
    fabric: 'Soft Silk Cotton',
    weave: 'Minimal Gold Border',
    occasion: 'Day Wear, Festive',
    texture: 'Featherlight & Soft',
    colorOptions: ['Emerald Green', 'Peacock Teal', 'Ivory'],
    care: 'Gentle dry clean or soft cold hand wash.',
    description: 'Breathable silk-cotton drape with delicate gold kasavu border.',
    stock: 22,
    rating: 4.7,
    reviewCount: 63,
  },
];

async function seed() {
  await connectDB();

  const categoryCount = await Category.countDocuments();
  if (categoryCount === 0) {
    await Category.insertMany([
      { name: 'All', image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=500&q=80', price: 2499 },
      { name: 'Silk Sarees', image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=500&q=80', price: 5499 },
      { name: 'Cotton Sarees', image: 'https://images.unsplash.com/photo-1605763240000-7e93b172d754?auto=format&fit=crop&w=500&q=80', price: 4999 },
      { name: 'Designer', image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=500&q=80', price: 15999 },
      { name: 'Wedding', image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=500&q=80', price: 12999 },
      { name: 'Collections', image: 'https://images.unsplash.com/photo-1583391733981-8498408a9d66?auto=format&fit=crop&w=500&q=80', price: 7999 },
    ]);
    console.log('✓ Seeded 6 categories');
  }

  // Seed admin user
  const adminEmail = 'admin@fashionhub.com';
  const adminExists = await User.findOne({ email: adminEmail });
  if (!adminExists) {
    await User.create({
      name: 'FashionHub Admin',
      email: adminEmail,
      phone: '+91 98765 43210',
      passwordHash: await bcrypt.hash('admin123', 10),
      role: 'admin',
      addresses: [
        {
          label: 'Flagship Studio',
          fullName: 'FashionHub Admin',
          phone: '+91 98765 43210',
          street: '42 Silk Heritage Road, T. Nagar',
          city: 'Chennai',
          state: 'Tamil Nadu',
          pincode: '600017',
        },
      ],
    });
    console.log('✓ Created admin@fashionhub.com / admin123');
  }

  // Seed demo customer
  const customerEmail = 'priya@fashionhub.com';
  const custExists = await User.findOne({ email: customerEmail });
  if (!custExists) {
    await User.create({
      name: 'Priya Krishnan',
      email: customerEmail,
      phone: '+91 98401 22334',
      passwordHash: await bcrypt.hash('priya123', 10),
      role: 'customer',
      addresses: [
        {
          label: 'Home',
          fullName: 'Priya Krishnan',
          phone: '+91 98401 22334',
          street: '18 Lotus Avenue, RS Puram',
          city: 'Coimbatore',
          state: 'Tamil Nadu',
          pincode: '641002',
        },
      ],
    });
    console.log('✓ Created priya@fashionhub.com / priya123');
  }

  // Upsert products
  for (const item of SEED_PRODUCTS) {
    await Product.findOneAndUpdate({ sku: item.sku }, item, { upsert: true, new: true });
  }
  console.log(`✓ Seeded ${SEED_PRODUCTS.length} products`);

  await mongoose.disconnect();
  console.log('✓ Seed complete');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
