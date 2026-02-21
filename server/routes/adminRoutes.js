const express = require('express');
const router = express.Router();

// Example admin routes
router.get('/dashboard', (req, res) => {
    res.json({ message: 'Admin dashboard' });
});

module.exports = router;
