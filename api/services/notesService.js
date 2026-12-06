const notesProvider = require("../providers/noteProvider");
const { marked } = require("marked");
const sanitizeHtml = require("sanitize-html");
const { renderPdfFromHtml } = require("html-pdf-lite");
const path = require("path");
const fs = require("fs");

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

  const fontPath = path.join(__dirname, "..", "..", "public", "fonts", "Roboto-Regular.ttf");

  // console.log("font existing:", fs.existsSync(fontPath));

  // if (!fs.existsSync(fontPath)) {
  //   const dir = path.join(process.cwd(), "public", "fonts");
  //   console.error("fonts dir:", fs.existsSync(dir) ? fs.readdirSync(dir) : "MISSING");
  // }

  const rawNote = marked.parse(note.text);
  const htmlNote = `
    <!DOCTYPE html>
    <html lang="ru">
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: 'Roboto-Regular', sans-serif; }
      </style>
    </head>
    <body>
      ${rawNote}
    </body>
    </html>
  `;

  const pdfBuffer = await renderPdfFromHtml(htmlNote, {
    fonts: {
      "Roboto-Regular": {
        regular: fontPath,
      },
    },
  });
  return pdfBuffer;

  // const rawNote = marked.parse(note.text);
  // const htmlNote = `
  //   <!DOCTYPE html>
  //   <html lang="ru">
  //   <head>
  //     <meta charset="UTF-8">
  //     <style>
  //       @font-face {
  //         font-family: 'Roboto-Regular';
  //         src: url(${fontPath}) format('truetype');
  //       }
  //       * {
  //         font-family: 'Roboto-Regular' !important;
  //       }
  //     </style>
  //   </head>
  //   <body>
  //     ${rawNote}
  //   </body>
  //   </html>
  // `;

  // const pdfBuffer = await renderPdfFromHtml(htmlNote, {
  //   fonts: {
  //     "Roboto-Regular": {
  //       regular: fontPath,
  //       bold: fontPath,
  //       italic: fontPath,
  //       boldItalic: fontPath,
  //     },
  //     autoResolveFonts: false,
  //   },
  // });
  return pdfBuffer;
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
