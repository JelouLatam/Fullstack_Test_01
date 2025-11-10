// backend/__tests__/setup/globalSetup.js
const { AppDataSource } = require('../../src/config/database');

module.exports = async () => {
  console.log('🚀 Starting global test setup...');
  
  try {
    console.log('📦 Connecting to database via AppDataSource...');
    
    // Acceder a las opciones de forma segura
    const options = AppDataSource.options;
    console.log('   Config:', {
      host: options.host,
      port: options.port,
      database: options.database
    });
    
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
      console.log('✅ Database connected successfully');
    }
    
    await AppDataSource.synchronize(true);
    console.log('✅ Database synchronized');
    
  } catch (error) {
    console.error('❌ Failed to setup database:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('💡 Make sure test-db container is running: docker-compose up test-db -d');
    }
    
    throw error;
  }
};
