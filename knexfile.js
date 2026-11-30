require("dotenv").config();

module.exports = {
  development: {
    client: "pg",
    connection: {
      host: process.env.DB_HOST_DEV,
      port: process.env.DB_PORT_DEV,
      name: process.env.DB_NAME_DEV,
      password: process.env.DB_PASSWORD_DEV,
      user: process.env.DB_USER_DEV,
    },
    migrations: {
      tableName: "knex_migrations",
    },
    debug: true,
  },
  production: {
    client: "pg",
    connection: {
      connectionString: process.env.POSTGRES_URI,
    },
    migrations: {
      tableName: "knex_migrations",
    },
    debug: true,
  },
};
