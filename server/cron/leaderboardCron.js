const cron = require('node-cron');

const startLeaderboardCron = () => {
    // Schedule leaderboard updates or other cron jobs here if needed
    // Example: Run daily at midnight
    cron.schedule('0 0 * * *', () => {
        console.log('Running leaderboard update...');
        // Add your cron job logic here
    });
    
    console.log('Leaderboard cron job started');
};

module.exports = startLeaderboardCron;
