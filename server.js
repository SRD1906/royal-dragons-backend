const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB Connected'))
.catch(err => console.error('❌ MongoDB Connection Error:', err));

// Room Schema
const roomSchema = new mongoose.Schema({
  roomCode: { type: String, required: true, unique: true },
  entryFee: { type: Number, required: true },
  prizePool: { type: Number, required: true },
  players: [{
    name: String,
    joinedAt: { type: Date, default: Date.now }
  }],
  status: { type: String, default: 'waiting' },
  createdAt: { type: Date, default: Date.now }
});

const Room = mongoose.model('Room', roomSchema);

// API Routes
app.get('/', (req, res) => {
  res.json({ message: '🚀 Royal Dragons Backend API Running!' });
});

app.get('/api/rooms', async (req, res) => {
  try {
    const rooms = await Room.find({ status: 'waiting' });
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/rooms', async (req, res) => {
  try {
    const { entryFee, prizePool } = req.body;
    const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const room = new Room({ roomCode, entryFee, prizePool, players: [] });
    await room.save();
    res.status(201).json(room);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Socket.io Connection
io.on('connection', (socket) => {
  console.log('👤 User connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('👤 User disconnected:', socket.id);
  });
});

// Start Server
server.listen(PORT, () => {
  console.log(`🚀 Royal Dragons Server running on port ${PORT}`);
});
