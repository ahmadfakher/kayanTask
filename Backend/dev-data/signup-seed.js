const mongoose = require("mongoose");
const dotenv = require("dotenv");
const { signToken } = require("../utils/signToken");

dotenv.config({ path: "../config.env" });
const DBLink = process.env.DB_LINK.replace(
    "<db_password>",
    process.env.DB_PASSWORD
);

exports.ImportToDataBase = async (model, name, email, password, role) => {
    try {
        const newUser = await model.create({
            name,
            email,
            password,
            role
        });

        const token = signToken({ id: newUser._id, role: newUser.role });

        console.log("Data imported");
        console.log("Generated token:", token);

    } catch (err) {
        console.log(err);
    } finally {
        process.exit();
    }
};

mongoose.connect(DBLink).then((res) => { console.log("db connected") }).catch((err) => { console.log(err) });