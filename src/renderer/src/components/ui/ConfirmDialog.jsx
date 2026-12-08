import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Typography,
} from '@mui/material';
import { PosButton } from './PosButton.jsx';

/**
 * Reusable confirmation modal for destructive or critical POS operations
 * (clearing a ticket, voiding a sale, closing a shift).
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  intent = 'primary',
  loading = false,
  onClose,
  onConfirm,
}) {
  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ pb: 1 }}>
        <Typography variant="h2">{title}</Typography>
      </DialogTitle>
      {description && (
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {description}
          </Typography>
        </DialogContent>
      )}
      <Divider />
      <DialogActions sx={{ p: 2, gap: 1 }}>
        <PosButton intent="secondary" onClick={onClose} disabled={loading}>
          {cancelLabel}
        </PosButton>
        <PosButton intent={intent} loading={loading} onClick={onConfirm}>
          {confirmLabel}
        </PosButton>
      </DialogActions>
    </Dialog>
  );
}
