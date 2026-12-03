const db = require("../config/db");

exports.getByName = (username) => {
  return db("users").select("id", "username", "password").where(username).first();
};

exports.inserUser = ({ username, password }) => {
  console.log(username, password);
  return db("users").insert({ username, password }).returning(["id", "username"]);
};
