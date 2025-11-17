import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import http from 'http';
import { Server } from 'socket.io';
import rateLimit from 'express-rate-limit';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import convoRoutes from './routes/conversations.js';
import msgRoutes from './routes/messages.js';
import { initSocket } from './socket/index.js';

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
app.set('io', io);

initSocket(io);

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.use(rateLimit({ windowMs: 60_000, max: 120 }));

app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/conversations', convoRoutes);
app.use('/messages', msgRoutes);

app.get('/health', (req, res) => res.json({ ok: true }));

(async () => {
  await connectDB();
  const basePort = parseInt(process.env.PORT, 10) || 4000;
  const maxAttempts = 10;
  let attempt = 0;
  function tryListen(port){
    const srv = server.listen(port, () => console.log('API listening on ' + port));
    srv.on('error', err => {
      if (err.code === 'EADDRINUSE') {
        attempt++;
        if (attempt >= maxAttempts) {
          console.error('Port in use. Exhausted attempts. Aborting.');
          process.exit(1);
        } else {
          const nextPort = port + 1;
          console.warn(`Port ${port} in use, trying ${nextPort}`);
          tryListen(nextPort);
        }
      } else {
        console.error('Server error:', err);
        process.exit(1);
      }
    });
  }
  tryListen(basePort);
})();