const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const dotenv = require('dotenv');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const connectDB = require('./config/db');
const startLeaderboardCron = require('./cron/leaderboardCron');
const path = require('path');

dotenv.config();

// Start Cron Jobs
startLeaderboardCron();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
    },
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
const { apiLimiter } = require('./middleware/securityMiddleware');
app.use('/api/', apiLimiter); // Apply rate limiting to all API routes
const { checkSystemStatus } = require('./middleware/systemMiddleware');
app.use(checkSystemStatus); // Check system status for all requests (blocks orders if needed)

// Connect Database
// Connect Database
connectDB();

app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Routes
const authRoutes = require('./routes/auth');
const menuRoutes = require('./routes/menu');
const orderRoutes = require('./routes/order');
const adminRoutes = require('./routes/adminRoutes');
const smartRoutes = require('./routes/smart');
const uploadRoutes = require('./routes/upload');
const paymentRoutes = require('./routes/payment');

app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/smart', smartRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/payment', paymentRoutes);

// Socket.io
io.on('connection', (socket) => {
    console.log('New client connected: ' + socket.id);

    socket.on('disconnect', () => {
        console.log('Client disconnected');
    });

    // Handle order updates
    socket.on('join_order_room', (orderId) => {
        socket.join(orderId);
    });

    // Targeted user room
    socket.on('join_user_room', (userId) => {
        socket.join(userId);
        console.log(`User joined private room: ${userId}`);
    });
});

// Make io accessible in routes
app.set('io', io);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
