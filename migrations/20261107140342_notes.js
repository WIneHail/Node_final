/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("notes", (table) => {
    table.increments("id");
    table.string("title", 255).notNullable();
    table.string("text", 255).notNullable();
    table.boolean("is_deleted").defaultTo(false);
    table.boolean("is_archive").defaultTo(false);
    table.timestamps(true, true);
    table.integer("user_id").notNullable();
    table.foreign("user_id").references("users.id");
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTable("notes");
};
