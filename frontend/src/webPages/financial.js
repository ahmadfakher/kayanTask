import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import '../styles/financial.css';
import api from '../api.js';
import '../styles/all.css';
import LoadingScreen from '../components/loadingPage'
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Financial() {
    const navigate = useNavigate();
    const [visits, setVisits] = useState([]);
    const [loading, setLoading] = useState(true);
    // get all the visits
    useEffect(() => {
        const getVisits = async () => {
            try {
                const res = await api.get("/visit/visits/financial");
                setVisits(res.data.visits || []);
            } catch (error) {
                console.error("Error fetching visits");
                setVisits([]);
            } finally {
                setLoading(false);
            }
        };

        getVisits();
    }, []);

    const [visitId, setVisitId] = useState("");
    const [doctor, setDoctor] = useState("");
    const [patient, setPatient] = useState("");
    // add filters and get visits
    const handleSearch = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await api.get("/visit/visits/financial", {
                params: {
                    visitId,
                    doctor,
                    patient
                }
            });

            setVisits(res.data.visits || []);
        } catch (error) {
            console.error("Error fetching visits");
            setVisits([]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="container py-4">
                <p
                    className='mt-2 mb-3 py-2 return-button'
                    style={{ cursor: "pointer", width: "fit-content" }}
                    onClick={() => navigate("/")}
                >
                    &lt; Back to Homepage
                </p>
                {/* search form */}
                <form className="d-flex flex-column flex-lg-row gap-3 pb-5" role="search" onSubmit={handleSearch}>
                    <input className="form-control" type="search" placeholder="visitID" value={visitId} onChange={(e) => setVisitId(e.target.value)} aria-label="Search using visit ID" />
                    <input className="form-control" type="search" placeholder="Patient Name" value={patient} onChange={(e) => setPatient(e.target.value)} aria-label="Search using patient" />
                    <input className="form-control" type="search" placeholder="Doctor Name" value={doctor} onChange={(e) => setDoctor(e.target.value)} aria-label="Search using doctor" />
                    <button className="btn btn-outline-success" type="submit">Search</button>
                </form>
                {/* visits cards */}
                <div>
                    <p className="h2 mb-3">Available Visits</p>
                    {loading ? (
                        <LoadingScreen/>
                    ) : visits.length === 0 ? (
                        <p className='h4 mt-4 text-center text-danger'>No visits available</p>
                    ) : (
                        <div className='row gx-0 gy-3 gx-lg-3'>
                            {visits.map((v) => (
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
            </div >
        </>
    );
}

export default Financial