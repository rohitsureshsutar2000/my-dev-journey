import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import WelcomeView from './WelcomeView';
import Snackbar from '../../components/Snackbar/Snackbar';
export default function Welcome() {
  const location = useLocation(); const navigate = useNavigate();
  const [snackbar, setSnackbar] = useState(location.state?.successMessage ? { type: 'success', message: location.state.successMessage } : null);
  const username = location.state?.username;
  if (!username) return <Navigate to="/" replace/>;
  return <><WelcomeView username={username} onBack={() => navigate('/', { replace: true })}/><Snackbar snackbar={snackbar} onClose={() => setSnackbar(null)}/></>;
}
