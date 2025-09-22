# File Transfer & Video Streaming App

## Description
This project allows users to **upload large video files via WebSocket** and **stream them using HLS** in a React frontend.

---

## Features

- **File Upload**  
  - Upload video files in **chunks (64KB)** via WebSocket.  
  - Supports **pause and resume** functionality.  
  - Displays **upload progress** in percentage.  
  - Uploaded files are saved to the **`uploads/` folder**.  
  - Supports **resuming interrupted uploads**.

- **Video Streaming**  
  - Stream `.m3u8` HLS videos using **HLS.js**.  
  - Supports multiple **quality levels** with a dropdown selection.  
  - Stops or starts loading when the video is **paused, played, or seeking**.  
  - Responsive video player with **Auto/Manual quality selection**.  

- **Integration**  
  - File uploads can later be converted to **HLS segments** for streaming.  
  - React components (`FileUploader` and `VideoPlayer`) handle frontend interactions.  

---

## Project Structure

filetransfer/
│
├─ backend/
│  ├─ server.js        # WebSocket server for file upload
│  ├─ videoServer.js   # Express server for HLS streaming
│  ├─ uploads/         # Uploaded files
│  └─ hls/             # HLS segments & master.m3u8
│
├─ frontend/
│  ├─ src/
│  │  ├─ components/
│  │  │  ├─ FileUploader.js
│  │  │  ├─ VideoPlayer.js
│  │  │  ├─ Stream.js
│  │  │  └─ STATES.js
│  │  └─ App.js
│  └─ package.json
│
└─ README.md


## Running the Project

**Start WebSocket server (file uploads)**  
node server.js

**Start Express server (HLS streaming)**  
node videoServer.js



- React app runs on default port (usually `http://localhost:3000`).  

---
