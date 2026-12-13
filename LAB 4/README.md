# Lab 4 - Secure Connect and Communication Platform

Implements the PDF requirements:
- Signup and login
- Password hashing with bcrypt
- JWT authentication and protected routes
- Role-based access check (`/api/admin`)
- Notes CRUD API; each user can access only their own notes
- Authenticated real-time chat with Socket.IO
- Event-driven logs with Node.js EventEmitter
- Environment variables with dotenv
- MongoDB persistence

## 1. Requirements
Install Node.js and MongoDB Community Server, and make sure MongoDB is running.

## 2. Setup

```bash
npm install
```

Copy `.env.example` to `.env`, then set a strong `JWT_SECRET`.

```bash
npm start
```

Server: `http://localhost:5000`

## 3. Test APIs in Postman

Use `http://localhost:5000` as the base URL. Select **Body -> raw -> JSON**.

### Signup
`POST /api/auth/signup`

```json
{
  "username": "victor",
  "email": "victor@example.com",
  "password": "123456"
}
```

### Login
`POST /api/auth/login`

```json
{
  "email": "victor@example.com",
  "password": "123456"
}
```

Copy the returned token. For protected requests add this header:

`Authorization: Bearer YOUR_TOKEN_HERE`

### Get notes
`GET /api/notes`

### Create note
`POST /api/notes`

```json
{
  "title": "My First Note",
  "content": "This is my first note of Web Dev III."
}
```

### Update note
`PUT /api/notes/NOTE_ID`

```json
{
  "title": "Updated Note",
  "content": "Updated note content"
}
```

### Delete note
`DELETE /api/notes/NOTE_ID`

### Admin-only route
`GET /api/admin`

A normal signup creates a `user`, so it receives `403`. To test the admin route locally, change that user's `role` to `admin` directly in the MongoDB `users` collection, then log in again to obtain a token containing the updated role.

## 4. Socket.IO client test

Install the Socket.IO client in a separate frontend/test project:

```bash
npm install socket.io-client
```

Example client code:

```js
const { io } = require("socket.io-client");

const socket = io("http://localhost:5000", {
  auth: { token: "PASTE_LOGIN_TOKEN_HERE" }
});

socket.on("connect", () => {
  console.log("Connected:", socket.id);
  socket.emit("join-room", "general");
  socket.emit("chat-message", {
    room: "general",
    message: "Hello team!"
  });
});

socket.on("chat-message", (data) => {
  console.log(`${data.username}: ${data.message}`);
});

socket.on("connect_error", (error) => {
  console.error("Socket connection failed:", error.message);
});
```

Open two clients with valid login tokens to test messages between users.

## 5. Important
- Do not commit `.env` or expose your JWT secret.
- This is a lab implementation. For production, restrict Socket.IO CORS, add rate limiting, validation, HTTPS, and stronger operational controls.
- Public signup deliberately does not accept a `role` field, preventing users from making themselves admins.
