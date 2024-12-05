const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const cookieParser = require('cookie-parser');
const http = require('http');
const { Server } = require("socket.io");
const axios = require('axios')
const createTables = require('./Models/createTables.js');

const app = express();
const server = http.createServer(app); // Create HTTP server
const io = new Server(server, { cors: { origin: 'http://localhost:5173', credentials: true } }); // Attach Socket.IO

app.use(express.json({ limit: '10mb' }));
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));
app.use(cookieParser());

const useRoutes = require('./Routes/routes.js');
app.use("/", useRoutes);

const onlineUsers = new Map()

io.on("connection", (socket) => {
  console.log("New client connected");

  // Track online users
  socket.on('userConnected', ({ userId, receiverId }) => {
    onlineUsers.set(userId, socket.id);
    console.log(`User connected: ${userId}, Socket ID: ${socket.id}`);

    // Check if the receiver is online and notify the sender
    const receiverSocketId = onlineUsers.get(receiverId);
    if (receiverSocketId) {
      io.to(socket.id).emit("receiverStatus", { receiverId, status: "online" });
    }
  });

  // Handle messages
  socket.on("sendMessage", async (data) => {
    const { senderId, receiverId, message } = data;

    try {
      // Save the message to the database
      await axios.post(`http://localhost:5000/sendMsg/${senderId}/${receiverId}`, { message });
      const type = 'chat'
      const msg = `Message from ${senderId}`
      const link = `/${receiverId}/chats`
      const receiver = receiverId
      io.to(receiverId).emit("notify", {
        userId: senderId,
        data: { msg, type, link, receiver },
      });

      const receiverSocketId = onlineUsers.get(receiverId);
      if (receiverSocketId) {
        // Mark the message as seen if the receiver is online
        await axios.put(`http://localhost:5000/${receiverId}/${senderId}/seen`);
        console.log("Message seen");

        // Emit the message to the receiver with seen status
        io.to(receiverSocketId).emit("newMessage", { senderId, receiverId, message, seen: 1 });

        // Notify the sender that their message was seen
        io.to(socket.id).emit("messageSeen", { receiverId, seen: 1 });
      } else {
        // Notify the sender that the message was sent but unseen
        io.to(socket.id).emit("newMessage", { senderId, receiverId, message, seen: 0 });
      }
    } catch (error) {
      console.error("Error in sendMessage:", error.message);
    }
  });

  socket.on('join', ( userId ) => {
    try {
      const roomName = `user-${userId}`; // Create a room for the user
      socket.join(roomName); // Join the user to their room
      console.log(`User with ID ${userId} joined room: ${roomName}`);
    } catch (error) {
      console.error("Error in join event:", error.message);
    }
  });
  
  // Handle notifications
  socket.on('notify', async ({ userId, data }) => {
    try {
      const { msg, type, link, receiver } = data; // Extract message and type
      const roomName = `user-${receiver}`; 
      // Save the notification to the database
      await axios.post(`http://localhost:5000/${userId}/notifications`, { msg, receiver, type, link });

      // Emit the notification to the user's room
      io.to(roomName).emit('new-notification', { userId, receiver, msg, type, link });
      console.log(`Notification sent to room: ${roomName}`);
    } catch (error) {
      console.error("Error in notify event:", error.message);
    }
  });

  // Handle user disconnection
  socket.on("disconnect", () => {
    const userId = [...onlineUsers.entries()].find(([_, id]) => id === socket.id)?.[0];
    if (userId) {
      onlineUsers.delete(userId);
      console.log(`User disconnected: ${userId}`);
    }
  });
});

const port = process.env.PORT || 5000;
server.listen(port, () => {
  console.log(`Server running on port: ${port}`);
});


// (async () => {
//   await createTables();
//  /*  process.exit(); */ // Exit after tables are created
// })();

module.exports = io; // You can remove this if it causes issues with your setup.
