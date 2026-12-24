import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function App() {
  const [status, setStatus] = useState('Checking backend connection...');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    fetch(`${API_URL}/health`)
      .then(async (response) => {
        if (!response.ok) throw new Error(`API returned ${response.status}`);
        return response.json();
      })
      .then((data) => {
        if (active) setStatus(data.message || 'Backend connected');
      })
      .catch((err) => {
        if (active) {
          setStatus('Backend connection failed');
          setError(err.message);
        }
      });

    return () => { active = false; };
  }, []);

  return (
    <main className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="card shadow-sm border-0">
            <div className="card-body p-4 p-md-5">
              <span className="badge text-bg-primary mb-3">Starter project</span>
              <h1 className="h3 mb-2">React + Node.js + MySQL</h1>
              <p className="text-secondary">
                The frontend is configured to call the Express backend.
              </p>
              <div className="alert alert-info mb-0" role="status">
                <strong>API status: </strong>{status}
                {error && <div className="small mt-1">{error}</div>}
              </div>
              <p className="small text-secondary mt-3 mb-0">
                API URL: <code>{API_URL}</code>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
