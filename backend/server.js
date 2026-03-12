require('dotenv').config();
const express    = require('express');
const http       = require('http');
const { Server } = require('socket.io');
const cors       = require('cors');
const helmet     = require('helmet');
const morgan     = require('morgan');
const rateLimit  = require('express-rate-limit');
const connectDB  = require('./config/db');
const errorHandler = require('./middleware/error');
const routes     = require('./routes/index');

connectDB();

const app    = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || 'http://localhost:3000', methods: ['GET','POST'] }
});

const connectedUsers = {};
io.on('connection', socket => {
  socket.on('join', userId => { connectedUsers[userId] = socket.id; socket.join(userId); });
  socket.on('disconnect', () => {
    const uid = Object.keys(connectedUsers).find(k => connectedUsers[k] === socket.id);
    if (uid) delete connectedUsers[uid];
  });
});
app.set('io', io);

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200, message: { success: false, message: 'Too many requests.' } }));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ success: true, message: '✅ TrustWork API running!' }));
app.use('/api', routes);
app.use((req, res) => res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found.` }));
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`\n🚀 TrustWork Backend running → http://localhost:${PORT}/api`);
  console.log(`📡 Mode: ${process.env.NODE_ENV}\n`);
});
