const PREFIX = window.location.origin;

const req = (url, options = {}) => {
  const { body } = options;

  return fetch((PREFIX + url).replace(/\/\/$/, ""), {
    ...options,
    body: body ? JSON.stringify(body) : null,
    headers: {
      ...options.headers,
      ...(body
        ? {
            "Content-Type": "application/json",
          }
        : null),
    },
  }).then((res) =>
    res.ok
      ? res.json()
      : res.text().then((message) => {
          throw new Error(message);
        }),
  );
};

export const getNotes = ({ age, search, page } = {}) => {
  return req(`/note?page=${page}&&age=${age}&&search=${search}`, {});
};

export const createNote = (title, text) => {
  return req(`/note/new`, { method: "POST", body: { title, text } });
};

export const getNote = (id) => {
  return req(`/note/${id}`, {});
};

export const archiveNote = (id) => {
  return req(`/note/${id}/archive`, { method: "PATCH" });
};

export const unarchiveNote = (id) => {
  return req(`/note/${id}/unarchive`, { method: "PATCH" });
};

export const editNote = (id, title, text) => {
  return req(`/note/${id}/edit`, { method: "PATCH", body: { title, text } });
};

export const deleteNote = (id) => {
  return req(`/note/${id}`, { method: "DELETE" });
};

export const deleteAllArchived = () => {
  return req(`/note/archive/delete`, { method: "DELETE" });
};

// export const getUrlPDF = async (id) => {
//   return req(`note/pdf/${id}`);
// };
