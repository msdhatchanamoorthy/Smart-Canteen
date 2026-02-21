const mongoose = require('mongoose');
const Order = require('./server/models/Order');
const dotenv = require('dotenv');
dotenv.config({ path: './server/.env' });

const validate = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to DB');
        const orders = await Order.find({});
        console.log(`Found ${orders.length} orders`);
        for (const o of orders) {
            if (!o.user) console.log(`Order ${o._id} has NO USER`);
            if (!o.tokenNumber) console.log(`Order ${o._id} has NO TOKEN`);
        }
        console.log('Validation complete');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

validate();
