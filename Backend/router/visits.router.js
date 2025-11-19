const express = require("express");
const { protect, getUserData } = require("../controller/auth.controller");
const {
    availableDoctors,
    reserveVisit,
    validateDoctor,
    validateDate,
    validateVisitTime,
    userVisits,
    validateVisitId,
    startVisit,
    validateVisitNotEnd,
    validateVisitNotStarted,
    validateVisitStarted,
    endVisit,
    updateMedical,
    updateTreatment,
    getAllVisits,
    userEndedVisits,
    validateId } = require("../controller/visits.controller");

const visitRouter = express.Router();

// get user data
visitRouter.get("/myUser/:id", protect, validateId, getUserData);

// get available doctors
visitRouter.get("/doctors", protect, availableDoctors);

// get visits of user or doctor
visitRouter.get("/visits", protect, userVisits);

// get visits of user or doctor that ended
visitRouter.get("/ended-visits", protect, userEndedVisits);

// get visits that ended
visitRouter.get("/visits/financial", getAllVisits);

// reserve visit with doctor after making sure that appointment is available
visitRouter.post("/:drId", protect, validateDoctor, validateDate, validateVisitTime, reserveVisit);

// start visit
visitRouter.patch("/start-visit/:visitId", protect, validateVisitId, validateVisitNotEnd, validateVisitNotStarted, startVisit);

// end visit
visitRouter.patch("/end-visit/:visitId", protect, validateVisitId, validateVisitNotEnd, validateVisitStarted, endVisit);

// update medical info
visitRouter.patch("/medical-info/:visitId", protect, validateVisitId, validateVisitNotEnd, validateVisitStarted, updateMedical);

// add treatment
visitRouter.patch("/treatment/:visitId", protect, validateVisitId, validateVisitNotEnd, validateVisitStarted, updateTreatment);

module.exports = visitRouter;