const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Menu = require('./models/Menu');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const products = [
    // Snacks
    { name: 'Veg Burger', category: 'Snacks', price: 50, stock: 100, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500', description: 'Classic veg burger with fresh lettuce', preparationTime: 10, rating: 4.2 },
    { name: 'Chicken Sandwich', category: 'Snacks', price: 80, stock: 50, image: 'https://images.unsplash.com/photo-1521390188846-e2a3a97453a0?w=500', description: 'Grilled chicken sandwich', preparationTime: 12, rating: 4.5 },
    { name: 'Samosa', category: 'Snacks', price: 15, stock: 200, image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=500', description: 'Crispy spicy samosa', preparationTime: 5, rating: 4.8 },
    { name: 'French Fries', category: 'Snacks', price: 60, stock: 80, image: 'https://images.unsplash.com/photo-1573080496987-8198896d8c8e?w=500', description: 'Crispy salted fries', preparationTime: 8, rating: 4.3 },
    { name: 'Paneer Tikka', category: 'Snacks', price: 120, stock: 40, image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=500', description: 'Spicy cottage cheese cubes', preparationTime: 15, rating: 4.6 },

    // Meals
    { name: 'Veg Thali', category: 'Meals', price: 150, stock: 30, image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500', description: 'Complete meal with dal, rice, roti, sabzi', preparationTime: 20, rating: 4.7 },
    { name: 'Fried Rice', category: 'Meals', price: 90, stock: 50, image: 'https://images.unsplash.com/photo-1603133872878-684f208fb74b?w=500', description: 'Vegetable fried rice', preparationTime: 12, rating: 4.4 },
    { name: 'Hakka Noodles', category: 'Meals', price: 100, stock: 45, image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=500', description: 'Stir fried noodles with veggies', preparationTime: 12, rating: 4.3 },
    { name: 'Chole Bhature', category: 'Meals', price: 110, stock: 40, image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=500', description: 'Spicy chickpeas with fried bread', preparationTime: 18, rating: 4.9 },
    { name: 'Rajma Chawal', category: 'Meals', price: 80, stock: 60, image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500', description: 'Comfort food kidney beans and rice', preparationTime: 10, rating: 4.6 },

    // Drinks
    { name: 'Cold Coffee', category: 'Drinks', price: 60, stock: 100, image: 'https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?w=500', description: 'Chilled creamy coffee', preparationTime: 5, rating: 4.5 },
    { name: 'Masala Chai', category: 'Drinks', price: 20, stock: 150, image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=500', description: 'Indian spiced tea', preparationTime: 3, rating: 4.8 },
    { name: 'Lassi', category: 'Drinks', price: 50, stock: 80, image: 'https://images.unsplash.com/photo-1528659550057-23f03b22cf53?w=500', description: 'Sweet yogurt drink', preparationTime: 5, rating: 4.6 },
    { name: 'Fresh Lime Soda', category: 'Drinks', price: 40, stock: 100, image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500', description: 'Refreshing lemon soda', preparationTime: 4, rating: 4.4 },
    { name: 'Mango Shake', category: 'Drinks', price: 70, stock: 60, image: 'https://images.unsplash.com/photo-1546173159-315724a31696?w=500', description: 'Thick mango milkshake', preparationTime: 7, rating: 4.7 },

    // Healthy
    { name: 'Fruit Salad', category: 'Healthy', price: 100, stock: 40, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500', description: 'Fresh seasonal fruits', preparationTime: 8, rating: 4.5 },
    { name: 'Green Salad', category: 'Healthy', price: 80, stock: 35, image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500', description: 'Fresh vegetable salad', preparationTime: 8, rating: 4.2 },
    { name: 'Oats Idli', category: 'Healthy', price: 60, stock: 40, image: 'https://images.unsplash.com/photo-1589301760014-d929645e3b6c?w=500', description: 'Steamed oats cakes', preparationTime: 12, rating: 4.4 },
    { name: 'Sprouts Chat', category: 'Healthy', price: 50, stock: 50, image: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=500', description: 'Healthy sprouted moong salad', preparationTime: 6, rating: 4.3 },
    { name: 'Grilled Sandwich', category: 'Healthy', price: 70, stock: 45, image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=500', description: 'Vegetable grilled sandwich whole wheat', preparationTime: 10, rating: 4.1 },

    // Combos
    { name: 'Burger Combo', category: 'Combos', price: 99, stock: 50, image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=500', description: 'Veg Burger + Fries + Coke', preparationTime: 15, rating: 4.6 },
    { name: 'Chinese Combo', category: 'Combos', price: 149, stock: 40, image: 'https://images.unsplash.com/photo-1585032226651-759b368d72b7?w=500', description: 'Noodles + Manchurian + Drink', preparationTime: 15, rating: 4.5 },
    { name: 'South Indian Combo', category: 'Combos', price: 120, stock: 40, image: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=500', description: 'Idli + Vada + Sambar', preparationTime: 10, rating: 4.7 },
    { name: 'Sandwich Combo', category: 'Combos', price: 110, stock: 45, image: 'https://images.unsplash.com/photo-1627308595229-7830a5c91f9f?w=500', description: 'Sandwich + Cold Coffee', preparationTime: 12, rating: 4.4 },
    { name: 'Student Budget Meal', category: 'Combos', price: 60, stock: 100, image: 'https://images.unsplash.com/photo-1567332200155-257a070940aa?w=500', description: 'Rice + Dal + Achar', preparationTime: 5, rating: 4.0 },
];

const seedProducts = async () => {
    try {
        await Menu.deleteMany();
        await Menu.insertMany(products);
        console.log('25+ Products Seeded Successfully!');
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedProducts();
