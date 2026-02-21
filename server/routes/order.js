const express = require('express');
const router = express.Router();

// Example order routes
router.get('/', (req, res) => {
    res.json({ message: 'Get orders' });
});

router.post('/', (req, res) => {
    res.json({ message: 'Create order' });
});

module.exports = router;
