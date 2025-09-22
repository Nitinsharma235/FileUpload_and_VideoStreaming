import { useState, useEffect, useRef } from "react";
import STATES from "./States";

function FileUploader() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [socket, setSocket] = useState(null);
  const [progress, setProgress] = useState(0);
  const [uploadState, setUploadState] = useState(STATES.IDLE);
  const offsetRef = useRef(0);
  const temp = useRef(uploadState);

  useEffect(() => {
    temp.current = uploadState;
  }, [uploadState]);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:4040");

    ws.onopen = () => console.log(" Connected to WebSocket server");
    ws.onclose = () => console.log(" Disconnected from WebSocket server");

    setSocket(ws);

    return () => ws.close();
  }, []);

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
    setProgress(0);
    setUploadState(STATES.READY);
  };

  const handlePause = () => {
    setUploadState(STATES.PAUSED);
  };

  const handleResume = () => {
    setUploadState(STATES.UPLOADING);
    socket.send(JSON.stringify({ filename: selectedFile.name, size: selectedFile.size, resume: true }));
    readChunk();
  };

  const handleUpload = () => {
    if (!selectedFile) {
      console.log("No file selected.");
      return;
    }
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      console.log(" WebSocket not connected.");
      return;
    }

    console.log("Uploading file:", selectedFile.name);
    setUploadState(STATES.UPLOADING);
    // console.log("uploadState", uploadState, temp.current);

    offsetRef.current = 0;
    // let offset = 0;

    socket.send(
      JSON.stringify({ filename: selectedFile.name, size: selectedFile.size })
    );
    readChunk();
  };

  function readChunk() {
    // console.log("Selected File", selectedFile);
    // console.log("uploadState", uploadState, temp.current);
    const chunkSize =  64*1024;
    const slice = selectedFile.slice(
      offsetRef.current,
      offsetRef.current + chunkSize
    );
    const reader = new FileReader();
    // console.log(slice)

    reader.onload = (e) => {
      // console.log("Raw bytes:", new Uint8Array(e.target.result));
      if (temp.current === STATES.UPLOADING) {
      const chunk = e.target.result;

      if (socket.readyState === WebSocket.OPEN) {
        socket.send(chunk);
      } else {
        console.log("Socket closed upload stopped.");
        return;
      }
        offsetRef.current += chunkSize;
        // console.log('offset values',offsetRef.current);
        setProgress(
          Math.min(
            ((offsetRef.current / selectedFile.size) * 100).toFixed(2),
            100
          )
        );

        if (offsetRef.current < selectedFile.size) {
          readChunk();
          //setUploadState(STATES.PAUSED);
        } else {
          setUploadState(STATES.COMPLETED);
          socket.send("EOF");
          console.log(" Upload finished:", selectedFile.name); 
        }
      } 
    };

    reader.readAsArrayBuffer(slice);
  }

  return (
    <div>
      <h5>File upload</h5>
      <input type="file" onChange={handleFileChange} />
      {uploadState === STATES.READY && (
        <button onClick={handleUpload}>Upload File</button>
      )}
      {uploadState === STATES.UPLOADING && (
        <button onClick={handlePause}>Pause</button>
      )}
      {uploadState === STATES.PAUSED && (
        <button onClick={handleResume}>Resume</button>
      )}
      {uploadState === STATES.COMPLETED && <p> Upload finished</p>}

      {selectedFile && <p>Selected: {selectedFile.name}</p>}
      {progress > 0 && <p>Progress: {progress}%</p>}
    </div>
  );
}

export default FileUploader;
