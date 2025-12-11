import { useState, useEffect } from 'react';
import axios from 'axios';
import { FaUserPlus, FaFileUpload, FaUsers, FaMobileAlt, FaEnvelope, FaListAlt } from 'react-icons/fa';

function Dashboard({ token }) {
  const [file, setFile] = useState(null);
  const [agents, setAgents] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [newAgent, setNewAgent] = useState({ name: '', email: '', mobile: '', password: '' });

  // Use Vercel URL or Localhost
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

  // Fetch All Data on Load
  useEffect(() => {
    fetchAgents();
    fetchCustomers();
  }, []);

  const fetchAgents = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/agents`);
      setAgents(res.data);
    } catch (error) {
      console.error("Error fetching agents:", error);
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/customers`);
      setCustomers(res.data);
    } catch (error) {
      console.error("Error fetching customers:", error);
    }
  };

  const handleAddAgent = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/api/agents`, newAgent);
      alert('Agent Added Successfully!');
      setNewAgent({ name: '', email: '', mobile: '', password: '' }); 
      fetchAgents(); 
    } catch (err) {
      alert('Error adding agent.');
    }
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a file first.");
      return;
    }
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post(`${API_URL}/api/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert(res.data.msg);
      fetchCustomers(); // Refresh the leads table
    } catch (err) {
      alert('Upload Failed');
    }
  };

  return (
    <div style={{ padding: '40px 20px', maxWidth: '1000px', margin: '0 auto' }}>
      
      {/* Header */}
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>Admin Dashboard</h1>
        <p style={{ color: '#94a3b8' }}>Manage your outreach team and distribute data efficiently.</p>
      </div>
      
      {/* 1. Create Agent Section */}
      <section className="glass-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <div style={{ padding: '10px', background: 'rgba(99, 102, 241, 0.2)', borderRadius: '8px', color: '#818cf8' }}>
            <FaUserPlus size={20} />
          </div>
          <h3>Create New Agent</h3>
        </div>

        <form onSubmit={handleAddAgent} className="input-group">
          <input placeholder="Full Name" value={newAgent.name} onChange={e => setNewAgent({...newAgent, name: e.target.value})} required />
          <input placeholder="Email Address" value={newAgent.email} onChange={e => setNewAgent({...newAgent, email: e.target.value})} required />
          <input placeholder="Mobile Number" value={newAgent.mobile} onChange={e => setNewAgent({...newAgent, mobile: e.target.value})} required />
          <input placeholder="Password" type="password" value={newAgent.password} onChange={e => setNewAgent({...newAgent, password: e.target.value})} required />
          <button type="submit" className="btn-primary">Add Agent</button>
        </form>
      </section>

      {/* Grid for Team & Upload */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '40px' }}>
        
        {/* 2. Team Members List (RESTORED) */}
        <section className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{ padding: '10px', background: 'rgba(236, 72, 153, 0.2)', borderRadius: '8px', color: '#f472b6' }}>
              <FaUsers size={20} />
            </div>
            <h3>Team Members ({agents.length})</h3>
          </div>

          <ul className="agent-list" style={{ maxHeight: '300px', overflowY: 'auto' }}>
            {agents.length === 0 ? <p style={{ color: '#94a3b8', textAlign: 'center' }}>No agents found.</p> : null}
            {agents.map(agent => (
              <li key={agent._id} className="agent-item">
                <div className="agent-info">
                  <h4>{agent.name}</h4>
                  <div style={{ display: 'flex', gap: '15px', marginTop: '4px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: '#94a3b8' }}>
                      <FaEnvelope size={12}/> {agent.email}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: '#94a3b8' }}>
                      <FaMobileAlt size={12}/> {agent.mobile}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* 3. Upload Section */}
        <section className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{ padding: '10px', background: 'rgba(34, 197, 94, 0.2)', borderRadius: '8px', color: '#4ade80' }}>
              <FaFileUpload size={20} />
            </div>
            <h3>Upload Data</h3>
          </div>
          
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '20px' }}>
            Upload CSV/Excel. Auto-distributes to {agents.length} agents.
          </p>

          <div style={{ padding: '20px', border: '2px dashed var(--glass-border)', borderRadius: '8px', textAlign: 'center' }}>
            <input 
              type="file" 
              onChange={e => setFile(e.target.files[0])} 
              accept=".csv, .xlsx, .xls"
              style={{ width: '100%', marginBottom: '15px' }}
            />
            <button onClick={handleUpload} className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
              Upload & Distribute
            </button>
          </div>
        </section>

      </div>

      {/* 4. Distributed Leads Table */}
      <section className="glass-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <div style={{ padding: '10px', background: 'rgba(236, 72, 153, 0.2)', borderRadius: '8px', color: '#f472b6' }}>
            <FaListAlt size={20} />
          </div>
          <h3>Distributed Leads ({customers.length})</h3>
        </div>

        {customers.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center' }}>No leads distributed yet.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', color: '#f8fafc' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #334155', textAlign: 'left' }}>
                  <th style={{ padding: '12px' }}>Customer Name</th>
                  <th style={{ padding: '12px' }}>Phone</th>
                  <th style={{ padding: '12px' }}>Assigned To Agent</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #1e293b' }}>
                    <td style={{ padding: '12px' }}>{c.firstName}</td>
                    <td style={{ padding: '12px' }}>{c.phone}</td>
                    <td style={{ padding: '12px', color: '#818cf8', fontWeight: 'bold' }}>
                      {c.assignedTo ? c.assignedTo.name : 'Unassigned'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </div>
  );
}

export default Dashboard;