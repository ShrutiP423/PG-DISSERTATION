const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const http = require("http");
const socketIo = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:5000", // Adjust to your React frontend URL
    methods: ["GET", "POST"]
  }
});

app.use(express.json({ limit: '10mb' }));
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({limit: '10mb',extended:true}));
const useRoutes = require('./Routes/routes.js')
app.use("/", useRoutes);

io.on("connection", (socket) => {
    console.log("New client connected");
  
    // Emit a test notification
    socket.emit("notification", { message: "Hello! You've got a new notification!" });
  
    socket.on("disconnect", () => {
      console.log("Client disconnected");
    });
  });

const port = process.env.PORT || 5000;

app.listen(port, (req, res) => {
    console.log(`Server running on port: ${port}`);
})

