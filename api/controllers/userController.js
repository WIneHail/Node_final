const userService = require("../services/userService");

exports.register = async (req, res) => {
  try {
    const token = await userService.signIn(req.body);
    res.status(201).cookie("token", token, { httpOnly: true });
    res.redirect("/dashboard");
  } catch (error) {
    console.error(error);
    res.render("index.njk", { authError: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const token = await userService.login(req.body);
    res.status(200).cookie("token", token, { httpOnly: true });
    res.redirect("/dashboard");
  } catch (error) {
    console.error(error);
    res.render("index.njk", { authError: error.message });
  }
};

exports.logout = async (req, res) => {
  res.clearCookie("token");
  res.redirect("/");
};
