const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');

// Load env vars
dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log('MongoDB Connection Error:', err));

// Sample product data
const products = [
  {
    title: 'AeroFlex Blazer',
    category: 'outerwear',
    price: 149,
    rating: 4.8,
    stock: 'in',
    description: 'Lightweight blazer with stretch fabric for maximum comfort and mobility.',
    images: ['https://images.unsplash.com/photo-1516826957135-d4d6c2e0f21d?auto=format&fit=crop&w=800&q=80'],
    features: ['Stretch fabric', 'Breathable lining', 'Two-button closure'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Navy', 'Black', 'Grey']
  },
  {
    title: 'SilkSoft Crew',
    category: 'tops',
    price: 59,
    rating: 4.6,
    stock: 'low',
    description: 'Ultra-soft crew neck t-shirt made with premium cotton blend.',
    images: ['https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?auto=format&fit=crop&w=800&q=80'],
    features: ['Premium cotton blend', 'Tagless comfort', 'Reinforced stitching'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['White', 'Black', 'Grey', 'Navy']
  },
  {
    title: 'CloudForm Chinos',
    category: 'pants',
    price: 89,
    rating: 4.7,
    stock: 'in',
    description: 'Lightweight, flexible chinos with moisture-wicking technology.',
    images: ['https://images.unsplash.com/photo-1596755094514-f87e8bc6b95c?auto=format&fit=crop&w=800&q=80'],
    features: ['Moisture-wicking', 'Stretch waistband', 'Hidden phone pocket'],
    sizes: ['28', '30', '32', '34', '36', '38'],
    colors: ['Khaki', 'Navy', 'Olive', 'Grey']
  },
  {
    title: 'ThermaShield Jacket',
    category: 'outerwear',
    price: 199,
    rating: 4.9,
    stock: 'in',
    description: 'Weather-resistant jacket with thermal insulation for maximum warmth.',
    images: ['https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80'],
    features: ['Thermal insulation', 'Water-resistant', 'Adjustable hood', 'Multiple pockets'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Black', 'Navy', 'Green']
  },
  {
    title: 'Stride Knit Sneakers',
    category: 'shoes',
    price: 129,
    rating: 4.5,
    stock: 'in',
    description: 'Lightweight knit sneakers with responsive cushioning for all-day comfort.',
    images: ['https://images.unsplash.com/photo-1519744792095-2f2205e87b6f?auto=format&fit=crop&w=800&q=80'],
    features: ['Knit upper', 'Responsive cushioning', 'Rubber outsole'],
    sizes: ['7', '8', '9', '10', '11', '12'],
    colors: ['Black', 'Grey', 'Blue', 'Red']
  },
  {
    title: 'Cashmere Blend Tee',
    category: 'tops',
    price: 79,
    rating: 4.4,
    stock: 'out',
    description: 'Luxurious t-shirt with cashmere blend for exceptional softness.',
    images: ['https://images.unsplash.com/photo-1520975599570-8df2f42f1d79?auto=format&fit=crop&w=800&q=80'],
    features: ['Cashmere blend', 'Relaxed fit', 'Reinforced seams'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Cream', 'Light Grey', 'Black']
  },
  // Add the new products
  {
    title: 'Premium Henley',
    category: 'tops',
    price: 65,
    rating: 4.7,
    stock: 'in',
    description: 'Classic henley shirt with premium cotton construction and three-button placket.',
    images: ['https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80'],
    features: ['Premium cotton', 'Three-button placket', 'Ribbed cuffs'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Navy', 'Burgundy', 'Olive', 'Charcoal']
  },
  {
    title: 'Organic Cotton Polo',
    category: 'tops',
    price: 69,
    rating: 4.5,
    stock: 'in',
    description: 'Eco-friendly polo shirt made from 100% organic cotton with a modern fit.',
    images: ['https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=800&q=80'],
    features: ['100% organic cotton', 'Two-button placket', 'Ribbed collar'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['White', 'Black', 'Navy', 'Green']
  },
  {
    title: 'Alpine Parka',
    category: 'outerwear',
    price: 249,
    rating: 4.9,
    stock: 'in',
    description: 'Premium winter parka with down insulation and weather-resistant exterior.',
    images: ['https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=800&q=80'],
    features: ['Down insulation', 'Weather-resistant', 'Fur-lined hood', 'Multiple pockets'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Black', 'Olive', 'Navy']
  },
  {
    title: 'Lightweight Windbreaker',
    category: 'outerwear',
    price: 119,
    rating: 4.6,
    stock: 'low',
    description: 'Ultralight packable windbreaker with water-resistant finish.',
    images: ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80'],
    features: ['Ultralight', 'Packable', 'Water-resistant', 'Adjustable hood'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Blue', 'Black', 'Red', 'Yellow']
  },
  {
    title: 'Performance Joggers',
    category: 'pants',
    price: 79,
    rating: 4.8,
    stock: 'in',
    description: 'Athletic joggers with four-way stretch and moisture-wicking technology.',
    images: ['https://images.unsplash.com/photo-1552902865-b72c031ac5ea?auto=format&fit=crop&w=800&q=80'],
    features: ['Four-way stretch', 'Moisture-wicking', 'Zippered pockets', 'Tapered leg'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Black', 'Grey', 'Navy']
  },
  {
    title: 'Stretch Denim Jeans',
    category: 'pants',
    price: 95,
    rating: 4.7,
    stock: 'in',
    description: 'Premium denim jeans with added stretch for comfort and mobility.',
    images: ['https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80'],
    features: ['Premium denim', 'Added stretch', 'Five-pocket design', 'Reinforced stitching'],
    sizes: ['28', '30', '32', '34', '36', '38'],
    colors: ['Dark Blue', 'Light Blue', 'Black']
  },
  {
    title: 'Urban Leather Boots',
    category: 'shoes',
    price: 159,
    rating: 4.8,
    stock: 'in',
    description: 'Classic leather boots with modern comfort technology and durable construction.',
    images: ['https://images.unsplash.com/photo-1605812860427-4024433a70fd?auto=format&fit=crop&w=800&q=80'],
    features: ['Full-grain leather', 'Cushioned insole', 'Durable outsole', 'Reinforced stitching'],
    sizes: ['7', '8', '9', '10', '11', '12'],
    colors: ['Brown', 'Black', 'Tan']
  },
  {
    title: 'Comfort Loafers',
    category: 'shoes',
    price: 109,
    rating: 4.6,
    stock: 'in',
    description: 'Slip-on loafers with memory foam insoles for all-day comfort.',
    images: ['https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=800&q=80'],
    features: ['Memory foam insole', 'Flexible outsole', 'Breathable lining', 'Slip-resistant'],
    sizes: ['7', '8', '9', '10', '11', '12'],
    colors: ['Brown', 'Black', 'Navy']
  }
];

// Import data function
async function importData() {
  try {
    // Clear existing data
    await Product.deleteMany();
    
    // Insert new data
    await Product.insertMany(products);
    
    console.log('Data imported successfully');
    process.exit();
  } catch (error) {
    console.error('Error importing data:', error);
    process.exit(1);
  }
}

// Delete data function
async function deleteData() {
  try {
    await Product.deleteMany();
    
    console.log('Data deleted successfully');
    process.exit();
  } catch (error) {
    console.error('Error deleting data:', error);
    process.exit(1);
  }
}

// Command line argument to import or delete
if (process.argv[2] === '-i') {
  importData();
} else if (process.argv[2] === '-d') {
  deleteData();
} else {
  console.log('Please use -i to import or -d to delete data');
  process.exit();
}