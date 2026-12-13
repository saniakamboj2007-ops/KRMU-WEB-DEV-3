const express = require("express");
const { ObjectId } = require("mongodb");

module.exports = function createNotesRouter(notes, authMiddleware) {
  const router = express.Router();

  // All notes endpoints require a valid JWT.
  router.use(authMiddleware);

  // GET /api/notes - list only the logged-in user's notes.
  router.get("/", async (req, res, next) => {
    try {
      const result = await notes
        .find({ owner: req.user.id })
        .sort({ createdAt: -1 })
        .toArray();

      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  // POST /api/notes - create a note.
  router.post("/", async (req, res, next) => {
    try {
      const { title, content } = req.body;

      if (!title || !content) {
        return res.status(400).json({
          message: "title and content are required"
        });
      }

      const now = new Date();
      const note = {
        title: String(title).trim(),
        content: String(content).trim(),
        owner: req.user.id,
        createdAt: now,
        updatedAt: now
      };

      const result = await notes.insertOne(note);
      const savedNote = { ...note, _id: result.insertedId };

      req.app.get("events")?.emit("note:created", savedNote);

      res.status(201).json(savedNote);
    } catch (error) {
      next(error);
    }
  });

  // PUT /api/notes/:id - update a note owned by the logged-in user.
  router.put("/:id", async (req, res, next) => {
    try {
      if (!ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ message: "Invalid note id" });
      }

      const updates = {};
      if (typeof req.body.title === "string") {
        updates.title = req.body.title.trim();
      }
      if (typeof req.body.content === "string") {
        updates.content = req.body.content.trim();
      }

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ message: "No valid fields to update" });
      }

      updates.updatedAt = new Date();

      const result = await notes.findOneAndUpdate(
        { _id: new ObjectId(req.params.id), owner: req.user.id },
        { $set: updates },
        { returnDocument: "after" }
      );

      if (!result) {
        return res.status(404).json({ message: "Note not found" });
      }

      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  // DELETE /api/notes/:id - delete only the owner's note.
  router.delete("/:id", async (req, res, next) => {
    try {
      if (!ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ message: "Invalid note id" });
      }

      const result = await notes.deleteOne({
        _id: new ObjectId(req.params.id),
        owner: req.user.id
      });

      if (result.deletedCount === 0) {
        return res.status(404).json({ message: "Note not found" });
      }

      res.json({ message: "Note deleted successfully" });
    } catch (error) {
      next(error);
    }
  });

  return router;
};
