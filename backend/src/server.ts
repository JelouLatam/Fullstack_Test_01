import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { AppDataSource } from './config/database';
import authRoutes from './routes/auth.routes';
import projectRoutes from './routes/project.routes'; 
import taskRoutes from './routes/task.routes'; 
import dashboardRoutes from './routes/dashboard.routes'; 

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api', taskRoutes);
app.use('/api', dashboardRoutes);

// Función para conectar a BD con retries
const connectDatabase = async (retries = 5, interval = 5000): Promise<void> => {
  // NO conectar a BD en entorno de test
  if (process.env.NODE_ENV === 'test') {
    console.log('🧪 Test environment - Skipping database connection');
    return;
  }

  for (let i = 0; i < retries; i++) {
    try {
      console.log(`🔄 Attempting to connect to database... (Attempt ${i + 1}/${retries})`);
      await AppDataSource.initialize();
      console.log('📦 Database connected successfully');
      return;
    } catch (error: any) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error(`❌ Database connection failed (Attempt ${i + 1}/${retries}):`, errorMessage);
      
      if (i < retries - 1) {
        console.log(`⏳ Retrying in ${interval / 1000} seconds...`);
        await new Promise(resolve => setTimeout(resolve, interval));
      } else {
        throw error;
      }
    }
  }
};

// Inicializar servidor
let server: any;

const startServer = async (): Promise<void> => {
  try {
    // Conectar a BD solo si no estamos en test
    if (process.env.NODE_ENV !== 'test') {
      await connectDatabase();
    }
    
    server = app.listen(PORT, () => {
      if (process.env.NODE_ENV !== 'test') {
        console.log(`🚀 Server running on port ${PORT}`);
        console.log(`📊 Environment: ${process.env.NODE_ENV}`);
        console.log(`🔗 Health check: http://localhost:${PORT}/health`);
        console.log(`🗄️ Database: ${process.env.DB_HOST}:${process.env.DB_PORT}`);
      }
    });

  } catch (error: any) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('💥 Failed to start server:', errorMessage);
    process.exit(1);
  }
};

// Solo iniciar el servidor si no estamos en modo test
if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export { app, server };
