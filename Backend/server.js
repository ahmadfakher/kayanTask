const app = require("./app");
const dotenv = require("dotenv");
const mongoose = require("mongoose");

dotenv.config({ path: "./config.env" });


// DATABASE CONNECTION
const dbAtlasLink = process.env.DB_LINK.replace("<db_password>", process.env.DB_PASSWORD);

mongoose
    .connect(dbAtlasLink)
    .then((con) => {
        console.log("DB Connected Successfully");
    })
    .catch((err) => {
        console.log(err.message);
    });


// SERVER CONNECTION
const portNumber = process.env.PORT || 8080;

app.listen(portNumber, () => {
    console.log(`Server is running on port ${portNumber}`);
});