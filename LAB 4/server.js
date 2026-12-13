require("dotenv").config();

const http = require("http");
const express = require("express");
const { Server } = require("socket.io");
const { MongoClient } = require("mongodb");
const jwt = require("jsonwebtoken");
const { EventEmitter } = require("events");

const authRoutes = require("./routes/auth");
const createNotesRouter = require("./routes/notes");
const { createAuthMiddleware } = require("./middleware/auth");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" } // Restrict this to your frontend origin in production.
});

app.use(express.json());

const events = new EventEmitter();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is missing. Add it to your .env file.");
}

async function startServer() {
  const client = new MongoClient(
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017"
  );

  await client.connect();
  const db = client.db(process.env.DB_NAME || "secure_connect");

  const users = db.collection("users");
  const notes = db.collection("notes");

  await users.createIndex({ email: 1 }, { unique: true });
  await notes.createIndex({ owner: 1 });

  const authMiddleware = createAuthMiddleware(users);

  app.get("/", (req, res) => {
    res.json({ message: "Secure Connect API is running" });
  });

  app.use("/api/auth", authRoutes(users, JWT_SECRET));
  app.use("/api/notes", createNotesRouter(notes, authMiddleware));

  // Example role-based protected route.
  app.get("/api/admin", authMiddleware, (req, res) => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }
    res.json({ message: "Welcome, admin", user: req.user });
  });

  // Event-driven server-side logging.
  events.on("user:registered", (user) => {
    console.log(`[EVENT] New user registered: ${user.email}`);
  });

  events.on("note:created", (note) => {
    console.log(`[EVENT] Note created: ${note.title}`);
  });

  app.set("events", events);

  // Authenticate each Socket.IO connection using the JWT.
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Authentication token required"));

      const payload = jwt.verify(token, JWT_SECRET);
      const user = await users.findOne(
        { _id: new (require("mongodb").ObjectId)(payload.id) },
        { projection: { password: 0 } }
      );

      if (!user) return next(new Error("User not found"));

      socket.user = {
        id: user._id.toString(),
        username: user.username,
        role: user.role
      };
      next();
    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.user.username}`);

    socket.on("join-room", (roomName) => {
      if (typeof roomName !== "string" || !roomName.trim()) return;
      const room = roomName.trim().slice(0, 50);
      socket.join(room);
      socket.emit("joined-room", { room });
      console.log(`${socket.user.username} joined room ${room}`);
    });

    socket.on("chat-message", (data) => {
      if (!data || typeof data.message !== "string") return;

      const message = data.message.trim();
      const room = typeof data.room === "string" ? data.room.trim() : "general";

      if (!message || message.length > 1000) return;

      const payload = {
        username: socket.user.username,
        message,
        room,
        sentAt: new Date().toISOString()
      };

      io.to(room).emit("chat-message", payload);
      console.log(`[${room}] ${payload.username}: ${payload.message}`);
    });

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.user.username}`);
    });
  });

  // Central error handler.
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({
      message: err.status ? err.message : "Internal server error"
    });
  });

  server.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
