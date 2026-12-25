import './Snackbar.css';
export default function Snackbar({ snackbar, onClose }) {
  if (!snackbar) return null;
  return <div className={`app-snackbar snackbar-${snackbar.type || 'info'}`} role="status" aria-live="polite">
    <span>{snackbar.message}</span><button type="button" className="snackbar-close" aria-label="Close notification" onClick={onClose}>×</button>
  </div>;
}
