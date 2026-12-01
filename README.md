# Cinebox 🎬

A premium, high-performance streaming website built to mimic Netflix's user experience. It leverages a fully reverse-engineered streaming resolution backend engine to fetch and decrypt high-definition HLS video streams on-the-fly.

## 🚀 Features

- **Cinematic Netflix UI**: Beautiful dark-theme layout with responsive grids, animated spotlights, hover scale effects, and dynamic backdrop visuals.
- **Dynamic Browse & Detail Pages**: Pre-loaded with blockbuster movies and premium TV shows. Selecting a card dynamically retrieves cast, crew, ratings, synopsis, and seasons/episodes on-the-fly.
- **Dynamic HLS.js Player**: High-definition video player that supports adaptive streaming, dual play speeds (1.0x - 2.0x), full volume control, native full-screen mode, and custom resolution togglers (1080p, 720p, 480p).
- **Global Search**: Deep, rapid queries powered by the backend 4K library database, finding matching listings instantaneously.
- **Download Streams**: Download video playlists (`.m3u8` master file or quality streams) to play locally in media players like VLC.
- **Self-Healing Backend**: The Express.js backend dynamically fetches the current build configurations from the movie providers on startup, making the service completely autonomous and resilient to upstream changes.

---

## 🛠️ Tech Stack

- **Frontend**: Single-Page App built with **HTML5**, **Tailwind CSS**, **FontAwesome Glyphs**, and **Vanilla JavaScript**.
- **HLS Player**: Powered by the **Hls.js** client-side engine.
- **Backend API Server**: Powered by **Node.js** and **Express.js**, implementing our custom reverse-engineered stream cipher decryption algorithm.

---

## ⚙️ Installation & Launch

To spin up your local streaming server, follow these simple steps:

### **1. Navigate to the project folder**
Open your terminal and enter:
```bash
cd "C:\Users\Jason Aguilar\Downloads\Cinebox"
```

### **2. Start the Cinebox server**
Launch the server using Node:
```bash
npm start
```

This will initialize the server on port `3000` and automatically fetch the latest dynamic build configurations:
```text
[Cinebox] Server started at http://localhost:3000
[Cinebox] Dynamic build ID updated: o9oyo5k_YK-qaiw8FpXNh
```

### **3. Stream Movies!**
Open your web browser and navigate to:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 🔒 Security & Decryption Details (Reverse Engineered)

The backend implements the custom XOR stream cipher used by premium networks to lock stream files in transit.
1. The server performs a handshake with the streaming CDN to obtain a dynamic `seed` corresponding to the TMDB ID.
2. The server requests the encrypted stream sources by passing proper referrer validation headers.
3. The server runs our custom high-speed stream key-bytes schedule generation and XOR decrypter on the raw payload.
4. The raw, decrypted JSON is served securely to your frontend to play in `HLS.js`.
