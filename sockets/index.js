const { Server } = require('socket.io');
let io = null;

function initSocket(server) {

    // khởi tạo server socker
    io = new Server(server, { cors: { origin: "*" } });

    // lắng nghe sự kiện kết nối (lắng nghe các kết nối từ client, tức người nào đang truy cập trang web)
    io.on('connection', (socket) => {
        console.log("Client connected:", socket.id);

        socket.on("clientCheckConnect", () => {
            socket.emit("serverResponseConnect", { time: new Date().toISOString() });
        });

    });

    console.log("Socket.io initialized successfully!");
}

function getIO() {
    if (!io) throw new Error('Socket.io not initialized!');
    return io;
}

module.exports = { initSocket, getIO };