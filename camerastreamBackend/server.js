import express from "express";
import cors from "cors";
import auth from "basic-auth";
import ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "ffmpeg-static";

ffmpeg.setFfmpegPath(ffmpegPath);

const app = express();
const PORT = 4000;

/* =========================
   CORS
========================= */
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());

/* =========================
   CAMERA CONFIG
========================= */
const cameras = {
  0: {
    username: "cam0",
    password: "1234",
    device: "HP TrueVision HD Camera",
  },
  1: {
    username: "cam1",
    password: "1234",
    device: "USB CAMERA",
  },
};

/* =========================
   AUTH
========================= */
const authenticate = (req, res, next) => {
  const user = auth(req);
  const { id } = req.params;

  if (!user || !cameras[id]) {
    return res.status(401).send("Unauthorized");
  }

  const cam = cameras[id];

  if (user.name !== cam.username || user.pass !== cam.password) {
    return res.status(401).send("Invalid credentials");
  }

  next();
};

/* =========================
   📸 CAPTURE IMAGE
========================= */
const captureImage = (deviceName) => {
  return new Promise((resolve, reject) => {
    const chunks = [];

    ffmpeg()
      .input(`video=${deviceName}`) // ✅ no quotes here
      .inputFormat("dshow") // ✅ must be separate
      .inputOptions([`-video_size 640x480`])
      .outputOptions(["-frames:v 1", "-q:v 2"])
      .format("image2pipe")
      .on("error", reject)
      .on("end", () => resolve(Buffer.concat(chunks)))
      .pipe()
      .on("data", (chunk) => chunks.push(chunk));
  });
};

/* =========================
   📸 PHOTO ROUTE
========================= */
app.get("/camera/:id/photo", authenticate, async (req, res) => {
  const { id } = req.params;
  const cam = cameras[id];

  try {
    console.log(`📸 Capturing from ${cam.device}`);

    const image = await captureImage(cam.device);

    res.set("Content-Type", "image/jpeg");
    res.send(image);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: err.message });
  }
});

/* =========================
   🎥 STREAM (MJPEG)
========================= */
app.get("/camera/:id/stream", authenticate, (req, res) => {
  const { id } = req.params;
  const cam = cameras[id];

  res.writeHead(200, {
    "Content-Type": "multipart/x-mixed-replace; boundary=frame",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
    Pragma: "no-cache",
  });

  const stream = ffmpeg()
    .input(`video=${cam.device}`) // ✅ no quotes
    .inputFormat("dshow") // ✅ critical
    .inputOptions(["-video_size 640x480"])
    .outputOptions(["-r 5", "-f mjpeg", "-q:v 5"])
    .on("error", (err) => {
      console.error("FFmpeg stream error:", err.message);
      res.end();
    })
    .pipe();

  stream.on("data", (chunk) => {
    res.write(`--frame\r\n`);
    res.write(`Content-Type: image/jpeg\r\n\r\n`);
    res.write(chunk);
    res.write(`\r\n`);
  });

  req.on("close", () => {
    console.log(`❌ Stream closed for camera ${id}`);
    stream.destroy();
  });
});

/* =========================
   START SERVER
========================= */
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
