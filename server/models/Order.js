const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    orderItems: [
        {
            name: { type: String, required: true },
            qty: { type: Number, required: true },
            image: { type: String, required: false },
            price: { type: Number, required: true },
            product: {
                type: mongoose.Schema.Types.ObjectId,
                required: true,
                ref: 'Menu',
            },
        },
    ],
    paymentMethod: {
        type: String,
        required: true,
        default: 'COD',
    },
    paymentResult: {
        razorpay_order_id: { type: String },
        razorpay_payment_id: { type: String },
        razorpay_signature: { type: String },
    },
    totalPrice: {
        type: Number,
        required: true,
        default: 0.0,
    },
    isPaid: {
        type: Boolean,
        required: true,
        default: false,
    },
    paidAt: {
        type: Date,
    },
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Preparing', 'Ready', 'Completed', 'Cancelled', 'Rejected'],
        default: 'Pending',
    },
    isDelivered: {
        type: Boolean,
        required: true,
        default: false,
    },
    deliveredAt: {
        type: Date,
    },
    tokenNumber: {
        type: String,
        unique: true,
    },
    pointsRedeemed: {
        type: Number,
        default: 0,
    },
    // ── Split Payment Support ──────────────────────────────────────────────
    isSplit: {
        type: Boolean,
        default: false,
    },
    splitCode: {
        type: String,
        unique: true,
        sparse: true,
    },
    splits: [
        {
            user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            userName: String,
            amount: Number,
            isPaid: { type: Boolean, default: false },
            paidAt: Date,
            paymentId: String,
        }
    ],
}, {
    timestamps: true,
});

orderSchema.pre('save', async function (next) {
    if (!this.tokenNumber) {
        const today = new Date();
        const dateStr = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        this.tokenNumber = `TKN-${dateStr}-${randomNum}`;
    }

    if (this.isSplit && !this.splitCode) {
        this.splitCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    }

    next();
});

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
