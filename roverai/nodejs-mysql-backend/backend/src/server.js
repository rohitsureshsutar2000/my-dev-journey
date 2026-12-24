import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import sequelize from './config/database.js';
import './models/index.js';

const PORT = Number(process.env.PORT || 5000);

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('MySQL connection established successfully.');

    // Creates missing tables and updates columns to match models.
    // For production, use Sequelize migrations instead of alter: true.
    await sequelize.sync({ alter: true });
    console.log('Sequelize models synchronized.');

    app.listen(PORT, () => {
      console.log(`Backend running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start server:', error.message);
    process.exit(1);
  }
}

startServer();
