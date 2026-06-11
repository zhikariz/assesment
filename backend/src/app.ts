import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import taskRoutes from './modules/tasks/task.routes';

dotenv.config();

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/v1/tasks', taskRoutes);

app.get('/health', (_, res) => res.json({ status: 'ok' }));

export default app;
