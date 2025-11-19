const express = require("express");
const { login, protect, getUser } = require("../controller/auth.controller");


const authRouter = express.Router();
// Login route
authRouter.route("/login").post(login);
authRouter.get("/me", protect, getUser);

module.exports = authRouter;