const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const rooms = new Map();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-room', (roomId) => {
    socket.join(roomId);
    
    if (!rooms.has(roomId)) {
      rooms.set(roomId, {
        state: {
          canvas: { objects: [] },
          participants: {},
          memeMetadata: { title: '', tags: [], creator: '' }
        },
        users: new Set()
      });
    }

    const room = rooms.get(roomId);
    room.users.add(socket.id);
    
    // Send current state to new user
    socket.emit('state-update', room.state);
    
    // Notify others of new user
    socket.to(roomId).emit('user-joined', {
      id: socket.id,
      name: `User ${Math.random().toString(36).substr(2, 5)}`,
      cursor: { x: 0, y: 0 },
      color: `#${Math.floor(Math.random()*16777215).toString(16)}`
    });
  });

  socket.on('state-change', (newState) => {
    const roomId = [...socket.rooms][1]; // Get room ID
    if (roomId && rooms.has(roomId)) {
      rooms.get(roomId).state = newState;
      socket.to(roomId).emit('state-update', newState);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    // Clean up user from all rooms
    for (const [roomId, room] of rooms.entries()) {
      if (room.users.has(socket.id)) {
        room.users.delete(socket.id);
        io.to(roomId).emit('user-left', socket.id);
      }
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Socket.IO server running on port ${PORT}`);
});