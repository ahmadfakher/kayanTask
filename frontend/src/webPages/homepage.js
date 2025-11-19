import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import '../styles/homePage.css';
import '../styles/all.css'
import { useNavigate } from "react-router-dom";

function HomePage() {
    const navigate = useNavigate();

    return (
        <div id='homepage-container' className='container d-flex justify-content-center align-items-center'>
            <div id='homepage' className='p-4 p-lg-5 rounded-4 bg-success w-100 border border-1 border-success d-flex flex-column flex-lg-row gap-lg-5 justify-content-center align-items-center'>
                <p className='head-text mb-3 mb-lg-0 mb-sm-4 text-lg-start text-center flex-shrink-0 web-font fw-bold d-block'>Welcome to <span className='d-block'>Kayan </span>Test Homepage</p>
                <div className='d-flex flex-column gap-3 w-100'>
                    <div className='mt-sm-2'>
                        <p className='mb-2 mb-sm-3 button-label web-font fw-lighter'>Returning doctor or patient</p>
                        <button
                            className='btn btn-primary w-100 py-2 h5 rounded-3'
                            onClick={() => navigate("/login")}>Login</button>
                    </div>
                    <div className='mt-sm-2'>
                        <p className='mb-2 mb-sm-3 button-label web-font fw-lighter'>Financial user</p>
                        <button
                            className='btn btn-primary w-100 py-2 h5 rounded-3'
                            onClick={() => navigate("/financial")}>Financial</button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default HomePage