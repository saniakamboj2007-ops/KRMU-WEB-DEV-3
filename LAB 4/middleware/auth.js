const jwt = require("jsonwebtoken");
const { ObjectId } = require("mongodb");

function createAuthMiddleware(users) {
  return async function authenticateToken(req, res, next) {
    try {
      const authHeader = req.headers.authorization;
      const token = authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : null;

      if (!token) {
        return res.status(401).json({ message: "No token provided" });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      if (!ObjectId.isValid(decoded.id)) {
        return res.status(401).json({ message: "Invalid token" });
      }

      const user = await users.findOne(
        { _id: new ObjectId(decoded.id) },
        { projection: { password: 0 } }
      );

      if (!user) {
        return res.status(401).json({ message: "User no longer exists" });
      }

      req.user = {
        id: user._id.toString(),
        username: user.username,
        email: user.email,
        role: user.role
      };

      next();
    } catch (error) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
  };
}

module.exports = { createAuthMiddleware };
