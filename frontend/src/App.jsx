import { useState } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));

  const setAuth = (t) => {
    localStorage.setItem('token', t);
    setToken(t);
  };

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login setToken={setAuth} />} />
        <Route 
          path="/dashboard" 
          element={token ? <Dashboard token={token} /> : <Navigate to="/login" />} 
        />
        <Route path="*" element={<Navigate to={token ? "/dashboard" : "/login"} />} />
      </Routes>
    </Router>
  );
}

export default App;