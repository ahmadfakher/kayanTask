const express = require("express");
const authRouter = require("./router/auth.router");
const visitRouter = require("./router/visits.router");
const cookieParser = require("cookie-parser");
const app = express();
const cors = require("cors");
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(cookieParser());
// parser for queries
app.set("query parser", "extended");
app.use(express.json());

app.use("/api/user", authRouter);
app.use("/api/visit", visitRouter);


module.exports = app;