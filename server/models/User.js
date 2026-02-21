const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    isAdmin: {
        type: Boolean,
        required: true,
        default: false,
    },
    loyaltyPoints: {
        type: Number,
        required: true,
        default: 0,
    },
    fcmToken: {
        type: String,
    },
    // Security
    twoFactorSecret: {
        type: String,
    },
    isTwoFactorEnabled: {
        type: Boolean,
        default: false,
    },
    isVerified: {
        type: Boolean,
        default: false,
    },
    otp: {
        type: String, // Temporary OTP store
    },
    otpExpires: {
        type: Date,
    },
    // Leaderboard
    monthlyOrders: {
        type: Number,
        default: 0,
    },
    badges: [{
        type: String, // e.g., 'Top Foodie', 'Early Bird'
    }],
}, {
    timestamps: true,
});

userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        next();
    }

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.model('User', userSchema);

module.exports = User;
