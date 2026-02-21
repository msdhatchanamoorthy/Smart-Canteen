const express = require('express');
const router = express.Router();

// Example upload routes
router.post('/', (req, res) => {
    res.json({ message: 'Upload file' });
});

module.exports = router;
