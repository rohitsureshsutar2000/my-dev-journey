import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SignupView from './SignupView';
import Snackbar from '../../components/Snackbar/Snackbar';
import { checkEmail, checkUsername, registerUser } from '../../actions/authActions';
import './Signup.css';

const initialValues = { username: '', email: '', password: '', confirmPassword: '' };
const usernamePattern = /^[a-zA-Z0-9_]{3,30}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Signup() {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [statuses, setStatuses] = useState({ username: { state: 'idle' }, email: { state: 'idle' } });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [snackbar, setSnackbar] = useState(null);
  const requestIds = useRef({ username: 0, email: 0 });
  const navigate = useNavigate();

  const onChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    if (name === 'username' || name === 'email') {
      requestIds.current[name] += 1;
      setStatuses((current) => ({ ...current, [name]: { state: 'idle' } }));
    }
    if (name === 'password' || name === 'confirmPassword') setErrors((current) => ({ ...current, confirmPassword: '' }));
  };

  const onBlur = async (event) => {
    const field = event.target.name;
    const raw = values[field];
    const value = raw.trim();
    if (!value) { setStatuses((s) => ({ ...s, [field]: { state: 'idle' } })); return; }
    const valid = field === 'username' ? usernamePattern.test(value) : emailPattern.test(value);
    if (!valid) { setStatuses((s) => ({ ...s, [field]: { state: 'idle' } })); return; }
    const requestId = ++requestIds.current[field];
    setStatuses((s) => ({ ...s, [field]: { state: 'checking' } }));
    try {
      const result = field === 'username' ? await checkUsername(value) : await checkEmail(value);
      if (requestIds.current[field] !== requestId) return;
      setStatuses((s) => ({ ...s, [field]: { state: result.available ? 'available' : 'taken', message: result.message } }));
    } catch (error) {
      if (requestIds.current[field] !== requestId) return;
      setStatuses((s) => ({ ...s, [field]: { state: 'error', message: error.message } }));
    }
  };

  const validate = () => {
    const next = {};
    const username = values.username.trim(); const email = values.email.trim();
    if (!username) next.username = 'Username is required.';
    else if (!usernamePattern.test(username)) next.username = 'Use 3–30 letters, numbers, or underscores.';
    if (!email) next.email = 'Email is required.';
    else if (!emailPattern.test(email)) next.email = 'Enter a valid email address.';
    if (!values.password) next.password = 'Password is required.';
    else if (values.password.length < 8) next.password = 'Password must contain at least 8 characters.';
    else if (!/[A-Z]/.test(values.password) || !/[a-z]/.test(values.password) || !/[0-9]/.test(values.password)) next.password = 'Include uppercase, lowercase, and a number.';
    if (!values.confirmPassword) next.confirmPassword = 'Please re-enter your password.';
    else if (values.password !== values.confirmPassword) next.confirmPassword = 'Passwords do not match.';
    if (statuses.username.state === 'taken') next.username = 'This username is already taken.';
    if (statuses.email.state === 'taken') next.email = 'This email is already registered.';
    if (statuses.username.state === 'checking' || statuses.email.state === 'checking') next.availability = 'Wait for availability checks to finish.';
    return next;
  };

  const onSubmit = async (event) => {
    event.preventDefault(); if (loading) return;
    const nextErrors = validate(); setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      if (nextErrors.availability) setSnackbar({ type: 'info', message: nextErrors.availability });
      return;
    }
    // Recheck both values at submit time; the database UNIQUE indexes remain authoritative.
    setLoading(true);
    try {
      const [usernameResult, emailResult] = await Promise.all([checkUsername(values.username.trim()), checkEmail(values.email.trim())]);
      if (!usernameResult.available || !emailResult.available) {
        setStatuses({ username: { state: usernameResult.available ? 'available' : 'taken', message: usernameResult.message }, email: { state: emailResult.available ? 'available' : 'taken', message: emailResult.message } });
        setErrors({ ...(!usernameResult.available ? { username: 'This username is already taken.' } : {}), ...(!emailResult.available ? { email: 'This email is already registered.' } : {}) });
        return;
      }
      const result = await registerUser({ username: values.username.trim(), email: values.email.trim(), password: values.password, confirmPassword: values.confirmPassword });
      setSnackbar({ type: 'success', message: result.message || 'Registration successful.' });
      navigate('/welcome', { replace: true, state: { username: result.data?.username || values.username.trim(), successMessage: result.message || 'Registration successful.' } });
    } catch (error) {
      if (error.status === 409 && error.details) {
        setErrors((current) => ({ ...current, ...error.details }));
        setStatuses((current) => ({ ...current, ...(error.details.username ? { username: { state: 'taken', message: error.details.username } } : {}), ...(error.details.email ? { email: { state: 'taken', message: error.details.email } } : {}) }));
      } else setSnackbar({ type: 'error', message: error.message || 'Unable to create your account.' });
    } finally { setLoading(false); }
  };

  return <><SignupView values={values} errors={errors} statuses={statuses} loading={loading} showPassword={showPassword} onChange={onChange} onBlur={onBlur} onSubmit={onSubmit} onTogglePassword={() => setShowPassword((v) => !v)}/><Snackbar snackbar={snackbar} onClose={() => setSnackbar(null)}/></>;
}
