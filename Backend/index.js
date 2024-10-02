const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const cookieParser = require('cookie-parser')

const app = express();

app.use(express.json({ limit: '10mb' }));
app.use(cors({origin: 'http://localhost:5173', // Your frontend URL
    credentials: true,}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({limit: '10mb',extended:true}));
app.use(cookieParser())
const useRoutes = require('./Routes/routes.js')
app.use("/", useRoutes);

const port = process.env.PORT || 5000;

app.listen(port, (req, res) => {
    console.log(`Server running on port: ${port}`);
})

