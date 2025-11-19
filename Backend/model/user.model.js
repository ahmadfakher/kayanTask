const mongoose = require("mongoose");
const bcrypt = require("bcrypt");


const userSchema = new mongoose.Schema({
    name: String,
    email: {
        type: String,
        unique: true
    },
    password: { type: String, select: false },
    role: {
        type: String,
        enum: {
            values: ["doctor", "patient"],
            default: "patient"
        }
    },
    visits: [
        {
            type: mongoose.Schema.ObjectId,
            ref: "Visits"
        }
    ]
});

// hash password before storing
userSchema.pre("save", async function (next) {
    this.password = await bcrypt.hash(this.password, 12);
    next();
});


// check if login password is correct
userSchema.methods.comparePassword = async function (userPassword) {
    return await bcrypt.compare(userPassword, this.password);
};

const User = new mongoose.model("Users", userSchema);

module.exports = User;