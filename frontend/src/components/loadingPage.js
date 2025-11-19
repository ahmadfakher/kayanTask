import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

function LoadingScreen() {
    return (
        <div className="position-absolute d-flex justify-content-center align-items-center top-0 bottom-0 start-0 end-0 bg-dark bg-opacity-25">
            <img className='logo-animation img-fluid' src="/kayan-logo.png" alt="Logo" />
        </div>
    );
}

export default LoadingScreen