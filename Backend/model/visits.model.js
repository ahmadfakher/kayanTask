const mongoose = require("mongoose");

const visitsSchema = new mongoose.Schema({
    patient: {
        type: mongoose.Schema.ObjectId,
        ref: "Users"
    },
    doctor: {
        type: mongoose.Schema.ObjectId,
        ref: "Users"
    },
    visitDate: Date,
    medicalInfo: String,
    treatments: [
        {
            treatmentName: String,
            treatmentPrice: Number
        }
    ],
    totalPrice: {
        type: Number,
        default: 0
    },
    started: {
        type: Boolean,
        default: false
    },
    Ended: {
        type: Boolean,
        default: false
    }
});

const Visits = new mongoose.model("Visits", visitsSchema);

module.exports = Visits;