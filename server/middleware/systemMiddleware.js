const checkSystemStatus = (req, res, next) => {
    // Add system status check logic here if needed
    next();
};

module.exports = { checkSystemStatus };
