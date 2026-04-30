require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const compression = require('compression');
const morgan = require('morgan');
const Message = require('./models/Message');
const aiService = require('./services/aiService');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Middleware
app.use(compression());
app.use(morgan('dev'));
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Database Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error('MongoDB Connection Error:', err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/chat', require('./routes/chat'));

// Fallback routing for UI
app.get('/chat', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'chat.html'));
});
app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Socket.io Setup
const onlineUsers = new Map(); // socket.id -> { name, room }

io.on('connection', (socket) => {
    console.log('New user connected:', socket.id);

    socket.on('join-room', ({ room, userName }) => {
        socket.join(room);
        onlineUsers.set(socket.id, { name: userName, room });
        
        // Notify others in the room
        socket.to(room).emit('message', {
            senderName: 'System',
            text: `${userName} has joined the ${room} room.`,
            timestamp: new Date()
        });

        // Send updated user list for this room
        updateOnlineUsers(room);
    });

    socket.on('send-message', async (data) => {
        const { room, text, senderName, senderEmail } = data;
        
        try {
            const message = new Message({ senderName, senderEmail, text, room });
            await message.save();

            io.to(room).emit('receive-message', {
                senderName,
                text,
                timestamp: message.timestamp
            });

            // NexusBot AI Response logic
            setTimeout(async () => {
                const botResponse = await aiService.generateNexusResponse(text, senderName);
                
                // Save bot message to DB
                const botMsg = new Message({
                    senderName: 'NexusBot',
                    senderEmail: 'bot@nexus.ai',
                    text: botResponse,
                    room: room
                });
                await botMsg.save();

                io.to(room).emit('receive-message', {
                    senderName: 'NexusBot',
                    text: botResponse,
                    timestamp: botMsg.timestamp,
                    isBot: true
                });
            }, 1000);

        } catch (error) {
            console.error('Error saving message:', error);
        }
    });

    socket.on('typing', ({ room, userName }) => {
        socket.to(room).emit('user-typing', userName);
    });

    socket.on('stop-typing', ({ room }) => {
        socket.to(room).emit('user-stop-typing');
    });

    socket.on('disconnect', () => {
        const user = onlineUsers.get(socket.id);
        if (user) {
            socket.to(user.room).emit('message', {
                senderName: 'System',
                text: `${user.name} has left the room.`,
                timestamp: new Date()
            });
            onlineUsers.delete(socket.id);
            updateOnlineUsers(user.room);
        }
        console.log('User disconnected:', socket.id);
    });

    function updateOnlineUsers(room) {
        const usersInRoom = Array.from(onlineUsers.values())
            .filter(u => u.room === room)
            .map(u => u.name);
        // unique users + NexusBot
        const uniqueUsers = [...new Set(usersInRoom), '🤖 NexusBot'];
        io.to(room).emit('online-users', uniqueUsers);
    }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
