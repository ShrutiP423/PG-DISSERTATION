const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();

app.use(express.json({ limit: '10mb' }));
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({limit: '10mb',extended:true}));
const useRoutes = require('./Routes/routes.js')
app.use("/", useRoutes);

const port = process.env.PORT || 5000;

app.listen(port, (req, res) => {
    console.log(`Server running on port: ${port}`);
})

