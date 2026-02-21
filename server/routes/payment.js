const express = require('express');
const router = express.Router();

// Example payment routes
router.post('/create', (req, res) => {
    res.json({ message: 'Create payment' });
});

module.exports = router;
