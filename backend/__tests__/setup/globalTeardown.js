// backend/__tests__/setup/globalTeardown.js
const { AppDataSource } = require('../../src/config/database');

module.exports = async () => {
  console.log('🧹 Cleaning up test environment...');
  
  if (AppDataSource.isInitialized) {
    await AppDataSource.destroy();
    console.log('✅ Database connection closed');
  }
};
