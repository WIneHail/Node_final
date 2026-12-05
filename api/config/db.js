const knex = require("knex");
const knexConfig = require("../../knexfile.js");

const enviroment = process.env.NODE_ENV || "development";
const config = knexConfig[enviroment];

if (!config) {
  throw new Error("Config has not been provided");
}

const db = knex({ ...config, pool: { min: 1, max: 5 } });

module.exports = db;
