import { useEffect, useRef, useState } from "react";
import io from "socket.io-client";

const socket = io("https://sync-system.onrender.com");

function App() {
  const videoRef = useRef(null);
  const [roomId, setRoomId] = useState("");

  const joinRoom = () => {
    socket.emit("join-room", roomId);
  };

  useEffect(() => {
    const video = videoRef.current;

    // 🔥 Emit events
    video.onplay = () => socket.emit("play", roomId);
    video.onpause = () => socket.emit("pause", roomId);
    video.onseeked = () =>
      socket.emit("seek", {
        roomId,
        time: video.currentTime,
      });

    // ⏱️ Sync time every 2 sec
    setInterval(() => {
      socket.emit("time-update", {
        roomId,
        time: video.currentTime,
      });
    }, 2000);

    // 🔥 Receive events
    socket.on("play", () => video.play());
    socket.on("pause", () => video.pause());
    socket.on("seek", (time) => (video.currentTime = time));

    socket.on("time-update", (time) => {
      if (Math.abs(video.currentTime - time) > 1) {
        video.currentTime = time;
      }
    });
  }, [roomId]);

  return (
    <div style={{ textAlign: "center" }}>
      <h1>SyncStream</h1>

      <input
        placeholder="Enter Room ID"
        onChange={(e) => setRoomId(e.target.value)}
      />
      <button onClick={joinRoom}>Join Room</button>

      <video
        ref={videoRef}
        width="600"
        controls
        src="https://www.w3schools.com/html/mov_bbb.mp4"
      />
    </div>
  );
}

export default App;