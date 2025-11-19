import { useEffect, useState } from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import '../styles/dashboard.css';
import '../styles/all.css'
import LoadingScreen from '../components/loadingPage'
import api from "../api";
import * as bootstrap from 'bootstrap'
import { useNavigate } from "react-router-dom";

function Dashboard() {

    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [userData, setUserData] = useState(null);
    const [user, setUser] = useState(null);

    // load user to get his data from token the retrieve all data from database
    useEffect(() => {
        const loadUser = async () => {
            const res = await api.get("/user/me", { withCredentials: true });
            setUserData(res.data.user);

            const res2 = await api.get(`/visit/myUser/${res.data.user.id}`, { withCredentials: true });
            setUser(res2.data.userDetails);

            setLoading(false);
        };

        loadUser();
    }, []);

    const [doctors, setDoctors] = useState(null);
    const [loadingDoctors, setLoadingDoctors] = useState(true);
    // get list of available doctors
    useEffect(() => {
        const loadDoctors = async () => {
            if (userData && userData.role === "patient") {
                try {
                    const res = await api.get("/visit/doctors", { withCredentials: true });
                    setDoctors(res.data.doctors);
                } catch (err) {
                    console.error("Error fetching doctors:", err);
                } finally {
                    setLoadingDoctors(false);
                }
            } else {
                setLoadingDoctors(false);
            }
        };

        loadDoctors();
    }, [userData]);

    const [visits, setVisits] = useState([]);
    const [loadingVisits, setLoadingVisits] = useState(true);
    // get user upcoming visits
    useEffect(() => {
        const loadVisits = async () => {
            const res = await api.get("/visit/visits", { withCredentials: true });
            setVisits(res.data.visits.visits);
            setLoadingVisits(false);
        };
        loadVisits();
    }, []);

    const [endedVisits, setEndedVisits] = useState([]);
    const [loadingEndedVisits, setLoadingEndedVisits] = useState(true);
    // get user ended visits
    useEffect(() => {
        const loadEndedVisits = async () => {
            const res = await api.get("/visit/ended-visits", { withCredentials: true });
            setEndedVisits(res.data.visitsEnded.visits);
            setLoadingEndedVisits(false);
        };
        loadEndedVisits();
    }, []);

    const [selectedDoctor, setSelectedDoctor] = useState(null);
    // modal that appears to reserve visit
    const openModal = (doc) => {
        setSelectedDoctor(doc);
        const modalEl = document.getElementById('reserveModal');
        const modal = new bootstrap.Modal(modalEl);
        modal.show();
    };

    const [appointmentDate, setAppointmentDate] = useState("");
    const [appointmentTime, setAppointmentTime] = useState("");
    // reserve appointment
    const handleReserve = async () => {
        if (!appointmentDate || !appointmentTime) {
            alert("Please select date and time");
            return;
        }

        try {
            const res = await api.post(
                `/visit/${selectedDoctor._id}`,
                {
                    visitDate: appointmentDate,
                    visitTime: appointmentTime
                },
                { withCredentials: true }
            );

            console.log("Reserved:", res.data);

            const modalEl = document.getElementById("reserveModal");
            const modal = bootstrap.Modal.getInstance(modalEl);
            modal.hide();

            setAppointmentDate("");
            setAppointmentTime("");

            window.location.reload();


        } catch (err) {
            console.error("Reserve error:", err);
            alert(err.response?.data?.message || "Could not reserve visit");
        }
    };
    // start visit for doctors only
    const startVisit = async (visitId) => {
        try {
            await api.patch(`/visit/start-visit/${visitId}`, {}, { withCredentials: true });
            navigate("/dashboard/start", { state: { visitId } });
        } catch (error) {
            console.error("Reserve error:", error);
        }
    }

    return (
        <div>
            {loading ? (
                <LoadingScreen />
            ) : (
                <div className="container py-5">
                    <h1>Welcome, {user.name}</h1>
                    {userData.role === "patient" && (
                        <div className="row mt-4">
                            <h3>Available Doctors</h3>
                            {/* get available doctors */}
                            {loadingDoctors ? (
                                <LoadingScreen />
                            ) : doctors && doctors.length > 0 ? (
                                doctors.map((doc) => (
                                    <div key={doc._id} className="col-12 col-md-6 bg-primary bg-opacity-50 text-light p-3 rounded-3 m-2">
                                        <p>Doctor: {doc.name}</p>
                                        <button className="btn btn-light py-1 px-3" onClick={() => openModal(doc)}>Reserve Visit</button>
                                    </div>
                                ))
                            ) : (
                                <p>No doctors available.</p>
                            )}
                            {/* reserve visit modal */}
                            <div className="modal fade" id="reserveModal" tabIndex="-1">
                                <div className="modal-dialog">
                                    <div className="modal-content">
                                        <div className="modal-header">
                                            <h5 className="modal-title">
                                                Reserve with Dr.{selectedDoctor?.name || ""}
                                            </h5>
                                            <button
                                                type="button"
                                                className="btn-close"
                                                data-bs-dismiss="modal"
                                            ></button>
                                        </div>
                                        <div className="modal-body">
                                            <p>
                                                Please select your visit date and time
                                            </p>
                                            <label className="me-2">Date:</label>
                                            <input
                                                className="mb-3"
                                                type="date"
                                                required
                                                value={appointmentDate}
                                                onChange={(e) => setAppointmentDate(e.target.value)}
                                            />
                                            <br />
                                            <label className="me-2">Time:</label>
                                            <input
                                                type="time"
                                                required
                                                value={appointmentTime}
                                                onChange={(e) => setAppointmentTime(e.target.value)}
                                            />
                                        </div>
                                        <div className="modal-footer">
                                            <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">
                                                Close
                                            </button>
                                            <button
                                                type="button"
                                                className="btn btn-primary"
                                                onClick={handleReserve}
                                            >
                                                Reserve
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    <h3 className="mt-4 mb-3">Upcoming visits</h3>
                    {/* get upcoming visits */}
                    {loadingVisits ? (
                        <LoadingScreen />
                    ) : visits.length === 0 ? (
                        <p>No visits found.</p>
                    ) : (
                        <div className="row gx-0 gy-3 gx-lg-3">
                            {visits.map((v) => (
                                <div className='col-12 col-lg-6 col-xl-4'>
                                    <div className='p-3 rounded-4 visit-card' key={v._id}>
                                        <p className='mb-4 visit-id web-font'>{`id: ${v._id}`}</p>
                                        <div className="d-flex align-items-center flex-column">
                                            <p className='mb-1 web-font'>{new Date(v.visitDate).toLocaleString()}</p>
                                            <div className='names d-flex gap-2 mb-2'>
                                                {
                                                    userData.role === "patient" ? `Doctor: ${v.doctor.name}` : `Patient: ${v.patient.name}`
                                                }
                                            </div>
                                            {userData.role === "doctor" && <button className="btn btn-light" onClick={() => startVisit(v._id)}>Start visit</button>}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    <h3 className="mt-4">Previous Visits</h3>
                    {/* get ended visits */}
                    {loadingEndedVisits ? (
                        <LoadingScreen />
                    ) : endedVisits.length === 0 ? (
                        <p>No visits found.</p>
                    ) : (
                        <div className="row gx-0 gy-3 gx-lg-3">
                            {endedVisits.map((v) => (
                                <div className='col-12 col-lg-6 col-xl-4'>
                                    <div className='p-3 rounded-4 visit-card' key={v._id}>
                                        <p className='mb-2 visit-id web-font'>{`id: ${v._id}`}</p>
                                        <p className='mb-1 web-font'>{new Date(v.visitDate).toLocaleString()}</p>
                                        <div className='names d-flex gap-2 mb-2'>
                                            <p className='m-0 web-font'>{`Doctor: ${v.doctor?.name}`}</p>
                                            <p className='m-0 web-font'>{`Patient: ${v.patient?.name}`}</p>
                                        </div>
                                        <p className='m-0 web-font field-label'>Medical Notes</p>
                                        <div className='inner-content p-2 rounded-2'>
                                            <p className='m-0'>{v.medicalInfo || "No mediacal data available"}</p>
                                        </div>
                                        <p className='mt-3 mb-0 web-font field-label'>Treatments</p>
                                        <div className='inner-content p-2 rounded-2'>
                                            {v.treatments?.length > 0 ? (
                                                v.treatments.map((t, index) => (
                                                    <div className='d-flex justify-content-between'>
                                                        <div>
                                                            <p className='m-0' key={index}>
                                                                {t.treatmentName}
                                                            </p>
                                                        </div>
                                                        <div>
                                                            <p className='m-0' key={index}>
                                                                {`$${t.treatmentPrice}`}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                "No treatments for this visit"
                                            )}
                                        </div>
                                        <div className='mt-3 text-center web-font fw-bold'>
                                            <p className='m-0'>{`Total cost: $${v.totalPrice}`}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default Dashboard;