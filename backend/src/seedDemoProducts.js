const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load env
dotenv.config({ path: path.join(__dirname, '../.env') });

const Product = require('./models/catalog/Product');
const Category = require('./models/catalog/Category');
const User = require('./models/auth/User');

const demoImages = [
  "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80",
  "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&q=80",
  "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&q=80",
  "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=800&q=80",
  "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80"
];

const seedProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('📦 Connected to MongoDB');

    // Find any active category
    let category = await Category.findOne({ isActive: true });
    if (!category) {
      console.log('Creating dummy category...');
      category = await Category.create({ name: 'Premium Collection', description: 'Exclusive items', isActive: true });
    }

    // Find admin user
    const admin = await User.findOne({ role: 'owner' });

    console.log('🧹 Clearing old demo products...');
    await Product.deleteMany({ name: { $regex: /^Demo Premium/ } });

    console.log('✨ Creating 5 professional demo products...');
    const products = [];

    for (let i = 1; i <= 5; i++) {
      const basePrice = Math.floor(Math.random() * 1000) + 1500; // 1500 to 2500
      const purchaseCost = Math.floor(basePrice * 0.6); // 40% margin

      products.push({
        name: `Demo Premium T-Shirt Collection ${i}`,
        description: `This is an ultra-premium t-shirt designed for maximum comfort and style. Made from 100% organic cotton, it offers breathability and a perfect fit for any occasion.`,
        shortDescription: `Ultra-premium comfort t-shirt ${i}`,
        category: category._id,
        brand: 'Smart Brand',
        tags: ['premium', 'tshirt', 'cotton', 'summer'],
        basePrice,
        discountedPrice: basePrice - 200,
        purchaseCost,
        weight: 0.3,
        isActive: true,
        isFeatured: i <= 2,
        isNewArrival: i === 1,
        createdBy: admin ? admin._id : null,
        images: [
          { url: demoImages[i - 1], isPrimary: true },
          { url: demoImages[(i % 5)], isPrimary: false }
        ],
        variants: [
          { size: 'M', color: 'Black', stock: Math.floor(Math.random() * 50) + 10 },
          { size: 'L', color: 'Black', stock: Math.floor(Math.random() * 50) + 10 },
          { size: 'M', color: 'White', stock: Math.floor(Math.random() * 50) + 10 },
          { size: 'XL', color: 'Navy', stock: 5 }
        ]
      });
    }

    await Product.insertMany(products);
    console.log('✅ Successfully added 5 professional products!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding products:', error);
    process.exit(1);
  }
};

seedProducts();
