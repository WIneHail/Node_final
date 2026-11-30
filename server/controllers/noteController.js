const notesService = require("../services/notesService");
exports.getNotes = async (req, res) => {
  const search = req.query.search;
  const age = req.query.age;
  const user_id = req.user.id;
  const page = req.query.page;
  try {
    const notes = await notesService.getNotes(age, search, user_id, page);
    res.status(200).json(notes);
  } catch (error) {
    res.status(403).send(error);
  }
};

exports.createNote = async (req, res) => {
  const { title, text } = req.body;
  const user_id = req.user.id;
  try {
    const [resId] = await notesService.createNote(title, text, user_id);
    res.status(201).json(resId);
  } catch (error) {
    res.status(403).send(error);
  }
};

exports.getNote = async (req, res) => {
  const user_id = req.user.id;
  const id = req.params.id;
  try {
    const note = await notesService.getNoteById(id, user_id);
    res.status(200).json(note);
  } catch (error) {
    res.status(403).send(error);
  }
};

exports.archiveNote = async (req, res) => {
  const user_id = req.user.id;
  const id = req.params.id;
  try {
    const [resId] = await notesService.archiveNote(id, user_id);
    res.status(200).json(resId);
  } catch (error) {
    res.status(403).send(error);
  }
};

exports.unarchiveNote = async (req, res) => {
  const user_id = req.user.id;
  const id = req.params.id;
  try {
    const [resId] = await notesService.unarchiveNote(id, user_id);
    res.status(200).json(resId);
  } catch (error) {
    res.status(403).send(error);
  }
};

exports.editNote = async (req, res) => {
  const { title, text } = req.body;
  const user_id = req.user.id;
  const id = req.params.id;
  try {
    const [resId] = await notesService.editNote(id, user_id, title, text);
    res.status(200).json(resId);
  } catch (error) {
    res.status(403).send(error);
  }
};

exports.deleteNote = async (req, res) => {
  const user_id = req.user.id;
  const id = req.params.id;
  try {
    const [resId] = await notesService.deleteNote(id, user_id);
    console.log(resId);
    res.status(200).json(resId);
  } catch (error) {
    res.status(403).send(error);
  }
};

exports.deleteAllArchived = async (req, res) => {
  const user_id = req.user.id;
  try {
    const [resId] = await notesService.deleteAllArchived(user_id);
    console.log(resId);
    res.status(200).json(resId);
  } catch (error) {
    res.status(403).send(error);
  }
};

exports.downloadPDF = async (req, res, next) => {
  const user_id = req.user.id;
  const noteId = req.params.id;
  try {
    const pdfBuffer = await notesService.generatePDF(noteId, user_id);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="note-${noteId}.pdf"`);

    res.end(pdfBuffer)
  } catch (error) {
    next(error);
  }
};
