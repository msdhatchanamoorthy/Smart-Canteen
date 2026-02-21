const express = require('express');
const router = express.Router();

// Example menu routes
router.get('/', (req, res) => {
    res.json({ message: 'Get menu items' });
});

module.exports = router;
