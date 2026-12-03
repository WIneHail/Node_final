const userRouter = require("express").Router();
const userController = require("../controllers/userController");
const bodyParser = require("body-parser");
const { auth } = require("../middlewares/auth");

userRouter.post("/signup", bodyParser.urlencoded({ extended: false }), userController.register);
userRouter.post("/login", bodyParser.urlencoded({ extended: false }), userController.login);
userRouter.get("/logout", auth(), userController.logout);

module.exports = userRouter;
