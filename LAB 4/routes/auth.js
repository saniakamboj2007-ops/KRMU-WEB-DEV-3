const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

module.exports = function authRoutes(users, jwtSecret) {
  const router = express.Router();

  // POST /api/auth/signup
  router.post("/signup", async (req, res, next) => {
    try {
      const { username, email, password } = req.body;

      if (!username || !email || !password) {
        return res.status(400).json({
          message: "username, email and password are required"
        });
      }

      if (password.length < 6) {
        return res.status(400).json({
          message: "Password must contain at least 6 characters"
        });
      }

      const normalizedEmail = String(email).trim().toLowerCase();
      const existingUser = await users.findOne({ email: normalizedEmail });

      if (existingUser) {
        return res.status(409).json({ message: "Email already registered" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      // Public signup always creates a normal user; never accept role from client.
      const newUser = {
        username: String(username).trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: "user",
        createdAt: new Date()
      };

      const result = await users.insertOne(newUser);

      req.app.get("events")?.emit("user:registered", {
        id: result.insertedId.toString(),
        email: newUser.email
      });

      return res.status(201).json({
        message: "User registered",
        id: result.insertedId.toString(),
        username: newUser.username,
        email: newUser.email
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({ message: "Email already registered" });
      }
      next(error);
    }
  });

  // POST /api/auth/login
  router.post("/login", async (req, res, next) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: "Email and password required" });
      }

      const user = await users.findOne({
        email: String(email).trim().toLowerCase()
      });

      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const passwordMatches = await bcrypt.compare(password, user.password);

      if (!passwordMatches) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const token = jwt.sign(
        { id: user._id.toString(), role: user.role },
        jwtSecret,
        { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
      );

      return res.json({
        message: "Login successful",
        token,
        user: {
          id: user._id.toString(),
          username: user.username,
          email: user.email,
          role: user.role
        }
      });
    } catch (error) {
      next(error);
    }
  });

  return router;
};
