const noteRouter = require("express").Router();
const noteController = require("../controllers/noteController");
const { auth } = require("../middlewares/auth");

noteRouter.get("/", auth(), noteController.getNotes);
noteRouter.post("/new", auth(), noteController.createNote);
noteRouter.get("/:id", auth(), noteController.getNote);
noteRouter.patch("/:id/archive", auth(), noteController.archiveNote);
noteRouter.patch("/:id/unarchive", auth(), noteController.unarchiveNote);
noteRouter.patch("/:id/edit", auth(), noteController.editNote);
noteRouter.delete("/:id", auth(), noteController.deleteNote);
noteRouter.delete("/archive/delete", auth(), noteController.deleteAllArchived);
// noteRouter.get("/pdf/:id", auth(), noteController.getUrlPDF);
// noteRouter.get("/download/:token", noteController.downloadPDF);
noteRouter.get("/pdf/:id", auth(), noteController.downloadPDF);

noteRouter.get("/logout", auth());

module.exports = noteRouter;
