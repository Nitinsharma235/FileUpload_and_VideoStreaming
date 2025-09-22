import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";

export default function VideoPlayer() {
  const videoRef = useRef(null);
  const hlsRef = useRef(null); 
  const [levels, setLevels] = useState([]); 
  const [currentLevel, setCurrentLevel] = useState(-1); 

  useEffect(() => {
    const video = videoRef.current;

    if (Hls.isSupported()) {
      console.log("Hls.js supported, initializing…");
      const hls = new Hls({
        maxBufferLength: 20,   
        maxMaxBufferLength:20,
        maxBufferSize: 50 * 1024 * 1024, 
      });
      hls.loadSource("http://localhost:3000/hls/master.m3u8");
      hls.attachMedia(video);
      hlsRef.current = hls;

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        console.log("Manifest parsed");
        setLevels(hls.levels);
        setCurrentLevel(hls.currentLevel);
      });

      hls.on(Hls.Events.ERROR, (event, data) => {
        console.error("Hls.js error:", data);
      });

      video.addEventListener("pause", () => {
        hls.stopLoad();
      });

      video.addEventListener("play", () => {
        hls.startLoad();
      });

      video.addEventListener("seeking", () => {
        if (video.paused) {
          hls.stopLoad();
        }
      });

      return () => {
        hls.destroy();
      };
    } 
  }, []);

  const changeQuality = (e) => {
    const level = Number(e.target.value);
    if (hlsRef.current) {
      hlsRef.current.currentLevel = level; 
      setCurrentLevel(level);
      console.log(level === -1 ? "Switched to Auto" : `Switched to ${hlsRef.current.levels[level].height}p`);
    }
  };

  return (
    <div className="flex flex-col justify-center items-center h-screen bg-gray-900 text-white">
      <h2 className="text-2xl font-bold mb-4">Video Player</h2>

      <video
        ref={videoRef}
        controls
        style={{ width: "70%", borderRadius: "12px" }}
      />

      <div className="mt-4 flex gap-4 items-center">

        <select
          value={currentLevel}
          onChange={changeQuality}
          className="px-2 py-1 rounded text-black"
        >
          <option value={-1}>Auto</option>
          {levels.map((level, index) => (
            <option key={index} value={index}>
              {level.height}p
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
