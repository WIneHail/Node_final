const db = require("../config/db");

exports.getNotes = (to, search, user_id, offset) => {
  const query = db("notes").where({ user_id, is_deleted: false }).orderBy("created_at", "asc");
  if (offset >= 0) {
    query.limit(20).offset(offset);
  }

  if (to === "archive") {
    query.where({ is_archive: true });
  } else {
    query.where("created_at", "<", to).where({ is_archive: false });
  }

  if (search) {
    const escapeLike = (s) => s.replace(/[\\%_]/g, "\\$&");
    const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    query
      .select("*", db.raw(`regexp_replace(title, ?, '<mark>\\&</mark>', 'gi') AS title`, [escapeRegex(search)]))
      .whereRaw(`title ILIKE ? ESCAPE '\\'`, [`%${escapeLike(search)}%`]);
  }

  return query;
};

exports.createNote = (title, text, user_id) => {
  return db("notes").insert({ title, text, user_id }).returning("id");
};

exports.getNoteById = (id, user_id) => {
  return db("notes").where({ is_deleted: false, id, user_id }).first();
};

exports.archiveNote = (id, user_id) => {
  return db("notes").where({ id, user_id }).update({ is_archive: true, updated_at: new Date() }).returning("id");
};

exports.unarchiveNote = (id, user_id) => {
  return db("notes").where({ id, user_id }).update({ is_archive: false, updated_at: new Date() }).returning("id");
};

exports.editNote = (id, user_id, title, text) => {
  return db("notes").where({ id, user_id }).update({ title, text, updated_at: new Date() }).returning("id");
};

exports.deleteNote = (id, user_id) => {
  console.log("deleting note", id, user_id);
  return db("notes").where({ id, user_id }).update({ is_deleted: true, updated_at: new Date() }).returning("id");
};

exports.deleteAllArchived = (user_id) => {
  console.log("delete", user_id);
  return db("notes")
    .where({ user_id, is_archive: true, is_deleted: false })
    .update({ is_deleted: true, updated_at: new Date() })
    .returning("id");
};

// exports.notePdfUrl = (id) => {};
