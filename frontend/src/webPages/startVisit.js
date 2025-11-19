import { useState } from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import '../styles/startVisit.css';
import '../styles/all.css'
import api from "../api";
import { useNavigate, useLocation } from "react-router-dom";


function StartSessionPage() {
    const location = useLocation();
    const { visitId } = location.state || {};
    const navigate = useNavigate();
    const [medicalInfo, setMedicalInfo] = useState("");
    const [treatments, setTreatments] = useState([]);
    const [treatmentName, setTreatmentName] = useState("");
    const [treatmentPrice, setTreatmentPrice] = useState("");
    const totalCost = treatments.reduce((sum, t) => sum + t.treatmentPrice, 0);
    // add treatment in webpage
    const addTreatment = () => {
        if (!treatmentName || !treatmentPrice) {
            alert("Please enter both treatment name and price.");
            return;
        }
        const newTreatment = {
            treatmentName: treatmentName,
            treatmentPrice: Number(treatmentPrice),
        };

        setTreatments([...treatments, newTreatment]);

        setTreatmentName("");
        setTreatmentPrice("");
    };
    // end visit, add data to database and navigate back to dashboard
    const endVisit = async (event) => {
        event.preventDefault();

        try {
            if (treatments.length > 0) {
                await api.patch(
                    `/visit/treatment/${visitId}`,
                    { treatments },
                    { withCredentials: true }
                );
            }

            if (medicalInfo) {
                await api.patch(
                    `/visit/medical-info/${visitId}`,
                    { medicalInfo },
                    { withCredentials: true }
                );
            }

            const response = await api.patch(
                `/visit/end-visit/${visitId}`,
                {},
                { withCredentials: true }
            );

            console.log("Visit ended:", response.data);

            navigate("/dashboard");
        } catch (err) {
            console.error(err);
            alert("Error ending visit.");
        }
    };

    return (
        <div className="container mt-4">
            <h1 className="mb-3">Start Visit Page</h1>
            <form className='needs-validation' noValidate>
                <div className="mb-4 w-100">
                    <label htmlFor="medicalInfo" className="form-label">Medical Info</label>
                    <textarea
                        className="form-control w-100"
                        id="medicalInfo"
                        rows={4}
                        style={{ resize: "none" }}
                        value={medicalInfo}
                        onChange={(e) => setMedicalInfo(e.target.value)}
                    />
                </div>

                <div className="d-flex flex-column flex-lg-row mb-3 gap-3">
                    <div className="d-flex align-items-lg-center gap-2 mb-3 mb-lg-0">
                        <label htmlFor="treatmentName" className="form-label flex-shrink-0 m-0">Treatment name</label>
                        <input
                            className="form-control w-100"
                            id="treatmentName"
                            value={treatmentName}
                            onChange={(e) => setTreatmentName(e.target.value)}
                        />
                    </div>
                    <div className="d-flex align-items-lg-center gap-2">
                        <label htmlFor="treatmentPrice" className="form-label flex-shrink-0 m-0">Treatment price</label>
                        <input
                            className="form-control w-100"
                            id="treatmentPrice"
                            value={treatmentPrice}
                            onChange={(e) => setTreatmentPrice(e.target.value)}
                        />
                    </div>

                    <button type="button" className="btn btn-primary add-button m-0 flex-shrink-0" onClick={addTreatment}>
                        Add treatment
                    </button>
                </div>

                <table className="w-100 mt-3 table table-bordered">
                    <thead>
                        <tr>
                            <th>Treatment Name</th>
                            <th>Treatment Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        {/* add treatment to table */}
                        {treatments.length === 0 ? (
                            <tr>
                                <td colSpan="2" className="text-center">No treatments added</td>
                            </tr>
                        ) : (
                            treatments.map((t, index) => (
                                <tr key={index}>
                                    <td>{t.treatmentName}</td>
                                    <td>${t.treatmentPrice}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
                {/* update cost */}
                <p>Total cost: ${totalCost}</p>
                <button type="submit" className="btn btn-danger mt-3 w-100" onClick={endVisit}>
                    End visit
                </button>
            </form>
        </div>
    )
}

export default StartSessionPage;