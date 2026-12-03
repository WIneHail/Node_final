const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const userProvider = require("../providers/userProvider");
const notesService = require("../providers/noteProvider");

function signToken({ user }) {
  return jwt.sign({ user }, process.env.JWT_SECRET, { expiresIn: "1d" });
}

exports.signIn = async ({ username, password }) => {
  if (!username || !password) throw new Error("Ошибка ввода");
  const user = await userProvider.getByName({ username });
  if (user) throw new Error("Такой пользователь уже существует");
  const hashPass = await bcrypt.hash(password, 10);
  const [newUser] = await userProvider.inserUser({ username, password: hashPass });
  await notesService.createNote(
    "Demo",
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
    newUser.id,
  );
  console.log("newUser", newUser);
  const token = signToken({ user: newUser });
  return token;
};

exports.login = async ({ username, password }) => {
  if (!username || !password) throw new Error("Ошибка ввода");
  const user = await userProvider.getByName({ username });
  console.log("user", user);
  if (!user) throw new Error("Пользователь не создан");
  const hashPass = await bcrypt.hash(password, 10);
  console.log("passes", "1", hashPass, "2", user.password);
  if (await bcrypt.compare(password, user.password)) {
    // eslint-disable-next-line no-unused-vars
    const { password, ...userRest } = user;
    const token = signToken({ user: userRest });
    return token;
  }
  throw new Error("Неправильный пароль");
};
