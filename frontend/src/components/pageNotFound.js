import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

function NotFoundPage() {
    return (
        <div className="d-flex flex-column justify-content-center align-items-center w-100" style={{ height: "100vh" }}>
            <img className='logo-animation img-fluid mb-3' src="/kayan-logo.png" alt="Logo" />
            <h3>Error 404</h3>
            <h4>Page not found</h4>
        </div>
    );
}

export default NotFoundPage