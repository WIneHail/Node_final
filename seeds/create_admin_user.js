/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */

const bcrypt = require("bcryptjs");

exports.seed = async function (knex) {
  const user = await knex("users").where({ username: "admin" }).first();

  if (user) {
    console.log("Admin exists");
    return;
  }

  const adminPass = await bcrypt.hash("PWR007$", 10);

  await knex("users").insert({
    username: "admin",
    password: adminPass,
  });

  await knex("notes").insert({
    title: "Test",
    text: `# Заголовок заметки

Это **жирный**, *курсив* и \`код в строке\`.

## Список
- первый пункт
- второй с [ссылкой](https://example.com)

> Цитата для проверки.`,
    user_id: 1,
  });

  console.log("Admin created");
};
