const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const cookieParser = require('cookie-parser')
const { Server } = require('socket.io');
const http = require('http')

const app = express();
/*const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:5000", // Adjust to your React frontend URL
    methods: ["GET", "POST"]
  }
});
*/
const server = http.createServer(app);
const io = new Server(server);
app.use(express.json({ limit: '10mb' }));
app.use(cors({origin: 'http://localhost:5173', // Your frontend URL
    credentials: true,}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({limit: '10mb',extended:true}));
app.use(cookieParser())
const useRoutes = require('./Routes/routes.js')
app.use("/", useRoutes);

// io.on("connection", (socket) => {
//     console.log("New client connected");
  
//     // Emit a test notification
//     socket.emit("notification", { message: "Hello! You've got a new notification!" });
  
//     socket.on("disconnect", () => {
//       console.log("Client disconnected");
//     });
//   });
require('./server/server.js')(io);

const port = process.env.PORT || 5000;

app.listen(port, (req, res) => {
    console.log(`Server running on port: ${port}`);
})

