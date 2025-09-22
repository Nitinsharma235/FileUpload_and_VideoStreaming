const express = require("express");
const path = require("path");
const cors = require("cors");

const app = express();
app.use(cors()); 

app.get("/", (req, res) => {
  res.send("<h1>HLS Server Running</h1>");
});


app.use("/hls", express.static(path.join(__dirname, "hls")));

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
