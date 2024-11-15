// const express = require("express");
// const cors = require("cors");
// const bodyParser = require("body-parser");
// const cookieParser = require('cookie-parser');
// const http = require('http');
// const { Server } = require("socket.io");
// const axios = require('axios')



// const app = express();
// const server = http.createServer(app); // Create HTTP server
// const io = new Server(server, { cors: { origin: 'http://localhost:5173', credentials: true } }); // Attach Socket.IO




// app.use(express.json({ limit: '10mb' }));
// app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
// app.use(bodyParser.json());
// app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));
// app.use(cookieParser());

// const useRoutes = require('./Routes/routes.js');
// app.use("/", useRoutes);

// const onlineUsers = new Map()

// io.on("connection", (socket) => {
//   console.log("New client connected");
//   socket.on('userConnected', ({ userId, receiverId }) => {
//     onlineUsers.set(userId, socket.id);
//     console.log(userId, socket.id)
//     // Check if the receiver is online and notify the sender
//     const receiverSocketId = onlineUsers.get(receiverId);
//     if (receiverSocketId) {
//       io.to(socket.id).emit("receiverStatus", { receiverId, status: "online" });
//     }
//   })

//   socket.on("sendMessage", async (data) => {
//     const { senderId, receiverId, message } = data;

//     // Save the message to the database
//     await axios.post(`http://localhost:5000/sendMsg/${senderId}/${receiverId}`, { message });

//     const receiverSocketId = onlineUsers.get(receiverId);
//     if (receiverSocketId) {
//       // Mark the message as seen if the receiver is online
//       await axios.put(`http://localhost:5000/${receiverId}/${senderId}/seen`);
//       console.log('seen')
//       // Emit the message to the receiver with seen status
//       io.to(receiverSocketId).emit("newMessage", { senderId, receiverId, message, seen: 1 });

//       // Notify the sender that their message was seen
//       io.to(socket.id).emit("messageSeen", { receiverId, seen: 1 });
//     } else {
//       // Notify the sender that the message was sent but unseen
//       io.to(socket.id).emit("newMessage", { senderId, receiverId, message, seen: 0 });
//     }
//   });

//   socket.on("disconnect", () => {
//     const userId = [...onlineUsers.entries()].find(([_, id]) => id === socket.id)?.[0];
//         if (userId) {
//           onlineUsers.delete(userId);
//         }
//     console.log("Client disconnected");
//   });
// });

// const port = process.env.PORT || 5000;
// server.listen(port, () => {
//   console.log(`Server running on port: ${port}`);
// });

// module.exports = io; // You can remove this if it causes issues with your setup.


const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const cookieParser = require('cookie-parser');
const http = require('http');
const { Server } = require("socket.io");
const axios = require('axios');
const { startScheduler } = require('./Notification/notificationScheduler'); // Import notification scheduler

const app = express();
const server = http.createServer(app); // Create HTTP server
const io = new Server(server, { cors: { origin: 'http://localhost:5173', credentials: true } }); // Attach Socket.IO

// Start the notification scheduler
startScheduler(io); // Pass 'io' instance to notification scheduler

// Middleware setup
app.use(express.json({ limit: '10mb' }));
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));
app.use(cookieParser());

// Routes
const useRoutes = require('./Routes/routes.js');
app.use("/", useRoutes);

// Track online users
const onlineUsers = new Map();

io.on("connection", (socket) => {
  console.log("New client connected");

  // Track user connections
  socket.on('userConnected', ({ userId, receiverId }) => {
    onlineUsers.set(userId, socket.id);
    console.log(userId, socket.id);
    const receiverSocketId = onlineUsers.get(receiverId);

    if (receiverSocketId) {
      io.to(socket.id).emit("receiverStatus", { receiverId, status: "online" });
    }

    // Emit a test notification to the user after connection
    socket.emit("notification", { message: "Welcome back! Check your tasks.", type: "info" });
  });

  // Handle messages
  socket.on("sendMessage", async (data) => {
    const { senderId, receiverId, message } = data;

    // Save the message to the database
    await axios.post(`http://localhost:5000/sendMsg/${senderId}/${receiverId}`, { message });

    const receiverSocketId = onlineUsers.get(receiverId);
    if (receiverSocketId) {
      // Mark message as seen and notify
      await axios.put(`http://localhost:5000/${receiverId}/${senderId}/seen`);
      console.log('seen');
      io.to(receiverSocketId).emit("newMessage", { senderId, receiverId, message, seen: 1 });
      io.to(socket.id).emit("messageSeen", { receiverId, seen: 1 });
    } else {
      io.to(socket.id).emit("newMessage", { senderId, receiverId, message, seen: 0 });
    }
  });

  // Handle disconnections
  socket.on("disconnect", () => {
    const userId = [...onlineUsers.entries()].find(([_, id]) => id === socket.id)?.[0];
    if (userId) {
      onlineUsers.delete(userId);
    }
    console.log("Client disconnected");
  });
});

const port = process.env.PORT || 5000;
server.listen(port, () => {
  console.log(`Server running on port: ${port}`);
});

module.exports = io; // Export 'io' for use in notification services if needed
