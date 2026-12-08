import { Alert, Snackbar } from '@mui/material';

/**
 * Reusable transient toast notification for operational feedback.
 */
export function FeedbackSnackbar({ feedback, onClose, duration = 4000 }) {
  return (
    <Snackbar
      open={Boolean(feedback)}
      autoHideDuration={duration}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
    >
      {feedback ? (
        <Alert
          severity={feedback.severity || 'info'}
          onClose={onClose}
          variant="filled"
        >
          {feedback.message}
        </Alert>
      ) : undefined}
    </Snackbar>
  );
}
