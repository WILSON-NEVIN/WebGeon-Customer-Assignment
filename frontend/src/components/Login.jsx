import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Login({ setToken }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  // Use Vercel URL or Localhost
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/api/login`, { email, password });
      setToken(res.data.token);
      navigate('/dashboard');
    } catch (err) {
      alert('Invalid Login');
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh', 
      flexDirection: 'column' 
    }}>
      
      {/* Login Card */}
      <div className="glass-card" style={{ width: '100%', maxWidth: '400px', padding: '40px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '30px', fontSize: '2rem' }}>Admin Login</h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <input 
            type="email" 
            placeholder="Email Address" 
            onChange={e => setEmail(e.target.value)} 
            required 
            style={{ width: '100%', boxSizing: 'border-box' }}
          />
          <input 
            type="password" 
            placeholder="Password" 
            onChange={e => setPassword(e.target.value)} 
            required 
            style={{ width: '100%', boxSizing: 'border-box' }}
          />
          <button type="submit" className="btn-primary" style={{ justifyContent: 'center' }}>
            Login to Dashboard
          </button>
        </form>
      </div>

      {/* Helper Text for Demo */}
      <div style={{ 
        marginTop: '20px', 
        padding: '15px', 
        background: 'rgba(255, 255, 255, 0.1)', 
        borderRadius: '8px', 
        textAlign: 'center',
        border: '1px solid rgba(255, 255, 255, 0.2)'
      }}>
        <p style={{ margin: '0 0 10px 0', color: '#94a3b8', fontSize: '0.9rem' }}>Use these credentials for testing:</p>
        <div style={{ fontFamily: 'monospace', color: '#818cf8' }}>
          <strong>Email:</strong> admin@test.com <br/>
          <strong>Password:</strong> admin123
        </div>
      </div>

    </div>
  );
}

export default Login;