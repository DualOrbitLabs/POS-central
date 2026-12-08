import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import { Lock } from 'lucide-react';
import { NumericKeypad } from './NumericKeypad.jsx';
import { PosButton } from './PosButton.jsx';

/**
 * Reusable PIN authorization modal for sensitive POS operations
 * (voids, refunds, manual discounts, or shift closure).
 */
export function PinPadDialog({
  open,
  title = 'Autorización por PIN',
  description = 'Ingresa el PIN de supervisor para continuar.',
  pinLength = 4,
  loading = false,
  error = '',
  onClose,
  onSubmit,
}) {
  const [pin, setPin] = useState('');

  useEffect(() => {
    if (open) {
      setPin('');
    }
  }, [open]);

  const isComplete = pin.length === pinLength;

  const handleConfirm = () => {
    if (!isComplete || loading) return;
    onSubmit?.(pin);
  };

  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ pb: 1 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Lock size={18} />
          <Typography variant="h2">{title}</Typography>
        </Stack>
      </DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={{ mt: 0.5 }}>
          {description && (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {description}
            </Typography>
          )}

          {error && <Alert severity="error">{error}</Alert>}

          {/* Masked PIN indicator slots */}
          <Stack
            direction="row"
            spacing={1.5}
            aria-label={`PIN ingresado: ${pin.length} de ${pinLength} dígitos`}
            sx={{ justifyContent: 'center', py: 1 }}
          >
            {Array.from({ length: pinLength }).map((_, idx) => {
              const filled = idx < pin.length;
              return (
                <Box
                  key={idx}
                  sx={{
                    width: 44,
                    height: 48,
                    display: 'grid',
                    placeItems: 'center',
                    border: filled ? 2 : 1,
                    borderColor: filled ? 'primary.main' : 'divider',
                    borderRadius: 1,
                    backgroundColor: 'background.default',
                  }}
                >
                  <Box
                    sx={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      backgroundColor: filled ? 'primary.main' : 'transparent',
                    }}
                  />
                </Box>
              );
            })}
          </Stack>

          <NumericKeypad
            value={pin}
            onChange={setPin}
            allowDecimal={false}
            maxLength={pinLength}
            disabled={loading}
          />
        </Stack>
      </DialogContent>

      <Divider />

      <DialogActions sx={{ p: 2, gap: 1 }}>
        <PosButton intent="secondary" onClick={onClose} disabled={loading}>
          Cancelar
        </PosButton>
        <PosButton
          intent="primary"
          loading={loading}
          disabled={!isComplete}
          onClick={handleConfirm}
        >
          Autorizar
        </PosButton>
      </DialogActions>
    </Dialog>
  );
}
