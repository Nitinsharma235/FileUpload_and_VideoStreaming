const WebSocket = require("ws");
const fs = require("fs");
const path = require("path");

const wss = new WebSocket.Server({ port: 4040 });
console.log(" WebSocket server running on ws://localhost:4040");
let fielUploaded = Date.now();
wss.on("connection", (ws) => {
  let writeStream;
  let filename;

  ws.on("message", (msg) => {
    // console.log("msg",msg);
    const textMsg = msg.toString();
    // console.log("textmsg",textMsg);
    try {
      const meta = JSON.parse(textMsg);
      console.log("Meta parsed:", meta);

      if (meta.filename) {
        const uploadDir = path.join(__dirname, "uploads");

        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir);
          console.log(" uploads/ folder created");
        }

        filename = `uploaded_${fielUploaded}${path.basename(meta.filename)}`;
        const filepath = path.join(uploadDir, filename);

        console.log(" Receiving:", meta.filename, "size:", meta.size);

        const flags = meta.resume ? "a" : "w";
        writeStream = fs.createWriteStream(filepath, { flags });

        // console.log(`${meta.resume ? "Resuming" : "Starting"} upload for:`, meta.filename);
        return;
      }
    } catch (err) {
      if (textMsg === "EOF") {
        fielUploaded += 1;
        console.log(" File transfer complete:", filename);
        if (writeStream) writeStream.end();
        return;
      }
    }

    if (Buffer.isBuffer(msg)) {
      // console.log(" Received chunk:", msg.length, "bytes");
      if (writeStream) writeStream.write(msg);
    }
  });

  ws.on("close", () => {
    console.log(" Client disconnected");
    if (writeStream) writeStream.end();
  });
});
