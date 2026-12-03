/* eslint-disable node/no-unpublished-require */
require("dotenv").config();
const express = require("express");
const nunjucks = require("nunjucks");
const cors = require("cors");
const { auth } = require("./server/middlewares/auth");
const cookieParser = require("cookie-parser");
const userRouter = require("./server/routes/userRoute");
const noteRouter = require("./server/routes/noteRoute");
const path = require("path");

const app = express();

nunjucks.configure("views", {
  autoescape: true,
  express: app,
});

app.set("view engine", "njk");
app.use(cors({ origin: process.env.ALLOWED_ORIGIN, credentials: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());
app.use(cookieParser());
app.use("/", userRouter);
app.use("/note", noteRouter);

app.get("/", auth(), (req, res) => {
  if (req.user) return res.redirect("dashboard");
  res.render("index", {
    authError: null,
  });
});

app.get("/dashboard", auth(), (req, res) => {
  if (!req.user) return res.render("index.njk", { authError: "Пользователь не авторизован" });
  res.render("dashboard");
});

const port = process.env.PORT || 3000;

(async () => {
  try {
    app.listen(port, () => {
      console.log(`Server listening on http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Server start failed", error);
    process.exit(1);
  }
})();

module.exports = app;
