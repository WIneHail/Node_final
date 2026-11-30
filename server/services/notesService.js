const notesProvider = require("../providers/noteProvider");
const sanitizeHtml = require("sanitize-html");
const { mdToPdf } = require('md-to-pdf');
const fs = require('fs');
const path = require('path');


exports.getNotes = async (age, search, user_id, page) => {
  const offset = page ? (page - 1) * 20 : 0;
  let to;
  if (age === "1month") {
    to = addMonths(new Date(), 1);
  } else if (age === "3months") {
    to = addMonths(new Date(), 3);
  } else if (age === "alltime") {
    to = null;
  } else if (age === "archive") {
    to = age;
  }

  const hasMore = await notesProvider.getNotes(to, search, user_id, offset + 20);
  const data = await notesProvider.getNotes(to, search, user_id, offset);
  const sanitizedData = data.map((note) => ({ ...note, title: sanitizeHtml(note.title) }));

  return { data: sanitizedData, hasMore: !!hasMore.length };
};

exports.createNote = async (title, text, user_id) => {
  const sanitizedText = sanitizeHtml(text);
  return await notesProvider.createNote(title, sanitizedText, user_id);
};

exports.getNoteById = async (id, user_id) => {
  const note = await notesProvider.getNoteById(id, user_id);
  const sanitizedHtml = sanitizeHtml(note.text);
  return Object.assign(note, { text: sanitizedHtml, title: sanitizeHtml(note.title) });
};

exports.archiveNote = async (id, user_id) => {
  return await notesProvider.archiveNote(id, user_id);
};

exports.unarchiveNote = async (id, user_id) => {
  return await notesProvider.unarchiveNote(id, user_id);
};

exports.editNote = async (id, user_id, title, text) => {
  const sanitizedText = sanitizeHtml(text);
  return await notesProvider.editNote(id, user_id, title, sanitizedText);
};

exports.deleteNote = async (id, user_id) => {
  return await notesProvider.deleteNote(id, user_id);
};

exports.deleteAllArchived = async (user_id) => {
  return await notesProvider.deleteAllArchived(user_id);
};

exports.generatePDF = async (noteId, user_id) => {
  const note = await notesProvider.getNoteById(noteId, user_id);
  if (!note) throw new Error("Note not found");

  const fontPath = path.join(__dirname, '..','..', 'public', 'fonts', 'Roboto-Regular.ttf');
  const fontBase64 = fs.readFileSync(fontPath).toString('base64');

  const customCss = `
    @font-face {
      font-family: 'MyRoboto';
      src: url(data:font/ttf;base64,${fontBase64}) format('truetype');
      font-weight: normal;
      font-style: normal;
    }
    body {
      font-family: 'MyRoboto', sans-serif;
    }
  `;

  const pdf = await mdToPdf({content: note.text}, {
    css: customCss,
    pdf_options:{
      format: "A4",
    }
  })
  return pdf.content;
};

function addMonths(date, months) {
  const d = new Date(date);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, lastDay));
  return d;
}
