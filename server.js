const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

// Настройка CORS для работы с Telegram
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

app.get('/', (req, res) => {
    res.send('Server is running');
});

const rooms = {};

io.on('connection', (socket) => {
    socket.on('join-room', (roomId) => {
        socket.join(roomId);
        if (!rooms[roomId]) rooms[roomId] = [];
        rooms[roomId].push(socket.id);

        if (rooms[roomId].length === 2) {
            io.to(roomId).emit('user-connected');
        }
    });

    socket.on('signal', ({ roomId, signal }) => {
        socket.to(roomId).emit('signal', signal);
    });

    socket.on('disconnect', () => {
        // Очистка при выходе
        for (const roomId in rooms) {
            rooms[roomId] = rooms[roomId].filter(id => id !== socket.id);
        }
    });
});

// ПОРТ ВАЖЕН: Render сам подставит нужный порт через переменную окружения
const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});
