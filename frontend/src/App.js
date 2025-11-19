import './App.css';
import Homepage from './webPages/homepage';
import Login from './webPages/login';
import Financial from './webPages/financial';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Dashboard from './webPages/dashboard';
import ProtectedRoute from './components/ProtectedRoute'
import StartSessionPage from './webPages/startVisit'
import NotFoundPage from './components/pageNotFound'

function App() {
  return (
    <Router>
      <Routes>

        <Route path="/" element={<Homepage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/financial" element={<Financial />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/start"
          element={
            <ProtectedRoute>
              <StartSessionPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />

      </Routes>
    </Router>
  );
}

export default App;