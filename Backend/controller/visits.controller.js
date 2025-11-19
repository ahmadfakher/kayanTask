const User = require("../model/user.model");
const Visit = require("../model/visits.model");
const { catchAsync } = require("../utils/catchAsync");
const AppError = require("../utils/appErrors");
const mongoose = require("mongoose");

// financial user function. Apply filters on ended visits
exports.getAllVisits = catchAsync(async (req, res, next) => {

    const { doctor, patient, visitId } = req.query;
    let filter = {};

    if (visitId) {
        if (!mongoose.Types.ObjectId.isValid(visitId)) {
            return next(new AppError("Invalid visit ID", 400));
        }
        filter._id = visitId;
    }

    if (doctor) {
        const doctors = await User.find({
            name: { $regex: doctor, $options: "i" },
            role: "doctor"
        }).select("_id");
        filter.doctor = { $in: doctors.map(d => d._id) };
    }

    if (patient) {
        const patients = await User.find({
            name: { $regex: patient, $options: "i" },
            role: "patient"
        }).select("_id");
        filter.patient = { $in: patients.map(p => p._id) };
    }

    const allVisits = await Visit.find({ Ended: true, ...filter }).populate([
        { path: "patient", select: "name" },
        { path: "doctor", select: "name" }
    ]);

    res.status(201).json({
        message: "visits retrieved",
        visits: allVisits
    });
});

// start visit for doctors only
exports.startVisit = catchAsync(async (req, res, next) => {
    const visitId = req.params.visitId;
    const updatedStart = await Visit.findByIdAndUpdate(visitId, { started: true });
    res.status(201).json({
        message: "visit started"
    });
});

// end visit for doctors only
exports.endVisit = catchAsync(async (req, res, next) => {
    const visitId = req.params.visitId;
    const updatedEnd = await Visit.findByIdAndUpdate(visitId, { Ended: true });
    res.status(201).json({
        message: "visit ended"
    });
});

// add medical data by doctors
exports.updateMedical = catchAsync(async (req, res, next) => {
    const visitId = req.params.visitId;
    const { medicalInfo } = req.body;
    const updatedMedical = await Visit.findByIdAndUpdate(visitId, { medicalInfo: medicalInfo });
    res.status(201).json({
        message: "medicalInfo updated",
        medicalInfo: updatedMedical.medicalInfo
    });
});

// add treatment data by doctors
exports.updateTreatment = catchAsync(async (req, res, next) => {
    const visitId = req.params.visitId;
    const { treatments } = req.body;
    if (!Array.isArray(treatments)) {
        return next(new AppError("Treatments must be an array", 400));
    }
    const totalPrice = treatments.reduce((sum, t) => sum + (t.treatmentPrice || 0), 0);
    const updatedMedical = await Visit.findByIdAndUpdate(
        visitId,
        {
            $push: { treatments: { $each: treatments } },
            $inc: { totalPrice: totalPrice }
        },
        { new: true }
    );
    res.status(201).json({
        message: "Treatments updated",
        medicalInfo: updatedMedical.treatments
    });
});

// validate id format
exports.validateId = catchAsync(async (req, res, next) => {
    const visitId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(visitId)) {
        return next(new AppError("Invalid id", 400));
    }
    next();
});

// validate that visit id is valid to be able to start, end, add medical info and treatments
exports.validateVisitId = catchAsync(async (req, res, next) => {
    const isDoctor = req.user.role;
    if (isDoctor !== "doctor") {
        return next(new AppError("This page is not accessible", 400));
    }
    const visitId = req.params.visitId;
    if (!mongoose.Types.ObjectId.isValid(visitId)) {
        return next(new AppError("Invalid visit", 400));
    }
    const visitExists = await User.findOne({
        _id: req.user._id,
        visits: visitId
    });
    if (!visitExists) {
        return next(new AppError("Visit does not exist", 400));
    }

    next();
});

// validate that visit did not end
exports.validateVisitNotEnd = catchAsync(async (req, res, next) => {
    const visitId = req.params.visitId;
    const endStatus = await Visit.findById(visitId);
    if (endStatus.Ended) {
        return next(new AppError("Visit is finished", 400));
    }
    next();
});

// validate that visit did not start
exports.validateVisitNotStarted = catchAsync(async (req, res, next) => {
    const visitId = req.params.visitId;
    const endStatus = await Visit.findById(visitId);
    if (endStatus.started) {
        return next(new AppError("Visit already Started", 400));
    }
    next();
});

// validate that visit started
exports.validateVisitStarted = catchAsync(async (req, res, next) => {
    const visitId = req.params.visitId;
    const endStatus = await Visit.findById(visitId);
    if (!endStatus.started) {
        return next(new AppError("Visit did not Start", 400));
    }
    next();
});

// get visits for doctors/patients
exports.userVisits = catchAsync(async (req, res, next) => {
    const userId = req.user.id;
    let availableVisits = await User.findById(userId).select("visits").populate({
        path: "visits",
        match: { Ended: false },
        populate: [
            { path: "patient", select: "name" },
            { path: "doctor", select: "name" }
        ]
    });
    res.status(201).json({
        message: "success",
        visits: availableVisits
    });
});

// get visits for doctors/patients that ended
exports.userEndedVisits = catchAsync(async (req, res, next) => {
    const userId = req.user._id;
    let endedVisits = await User.findById(userId).select("visits").populate({
        path: "visits",
        match: { Ended: true },
        populate: [
            { path: "patient", select: "name" },
            { path: "doctor", select: "name" }
        ]
    });
    res.status(201).json({
        message: "success",
        visitsEnded: endedVisits
    });
});

// get list of available doctors
exports.availableDoctors = catchAsync(async (req, res, next) => {
    if (req.user.role === "doctor") {
        return next(new AppError("This page is not accessible to doctors", 400));
    }
    const doctors = await User.find({ role: "doctor" });
    res.status(201).json({
        message: "success",
        doctors: doctors
    });
});

// reserve the visit
exports.reserveVisit = catchAsync(async (req, res, next) => {
    const doctorId = req.params.drId;
    const visit = req.visitDateTime;
    const visitAdd = await Visit.create({
        patient: req.user._id,
        doctor: doctorId,
        visitDate: visit,
    });
    await User.findByIdAndUpdate(
        req.user._id,
        { $push: { visits: visitAdd._id } }
    );

    await User.findByIdAndUpdate(
        doctorId,
        { $push: { visits: visitAdd._id } }
    );
    const populatedVisit = await visitAdd.populate([
        { path: "patient", select: "name email" },
        { path: "doctor", select: "name email" }
    ]);
    res.status(201).json({
        message: "visit reserved",
        appointment: populatedVisit
    });
});

// make sure that visit date is available
exports.validateVisitTime = catchAsync(async (req, res, next) => {
    const doctorId = req.params.drId;
    const visit = normalizeDate(req.visitDateTime);
    console.log(visit)
    console.log(doctorId)
    const visitAvailable = await Visit.findOne({ doctor: doctorId, visitDate: visit });
    if (visitAvailable) {
        return next(new AppError("This date is not available for reservation", 400));
    }

    next();
});

function normalizeDate(date) {
    const d = new Date(date);
    d.setSeconds(0);
    d.setMilliseconds(0);
    return d;
}

// validate that doctor exists
exports.validateDoctor = catchAsync(async (req, res, next) => {
    if (req.user.role !== "patient") {
        return next(new AppError("This page is not accessible", 400));
    }
    const doctorId = req.params.drId;
    if (!mongoose.Types.ObjectId.isValid(doctorId)) {
        return next(new AppError("Invalid doctor ID format", 400));
    }
    const doctorData = await User.findById(doctorId);
    if (!doctorData) {
        return next(new AppError("Doctor unavailable", 400));
    }
    if (doctorData.role !== "doctor") {
        return next(new AppError("Doctor unavailable", 400));
    }
    next();
});

// validate that date and time are in correct format
exports.validateDate = catchAsync(async (req, res, next) => {
    const { visitDate, visitTime } = req.body;
    if (!isValidDate(visitDate)) {
        return next(new AppError("Invalid date format. Use YYYY-MM-DD", 400));
    }

    if (!isValidTime(visitTime)) {
        return next(new AppError("Invalid time format. Use HH:MM (24h)", 400));
    }

    const visitDateTime = new Date(`${visitDate}T${visitTime}:00`);
    req.visitDateTime = visitDateTime;
    next();
});

// function to validate date
function isValidDate(dateStr) {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateStr)) return false;

    const date = new Date(dateStr);
    return !isNaN(date.getTime());
}

// function to validate time
function isValidTime(timeStr) {
    const regex = /^([01]\d|2[0-3]):([0-5]\d)$/;
    return regex.test(timeStr);
}