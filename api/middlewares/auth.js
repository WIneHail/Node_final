require("dotenv").config();
const jwt = require("jsonwebtoken");

exports.auth = () => async (req, res, next) => {
  const token = req.cookies["token"];

  if (!token) return next();

  try {
    console.log("token", token);
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    console.log("payload auth", payload);
    req.user = payload.user;
    res.locals.user = payload.user;
  } catch (error) {
    res.clearCookie("token");
    res.render("index.njk", { authError: "Пользователь не авторизован" });
  }
  next();
};
