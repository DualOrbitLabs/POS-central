import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import { formatCurrency } from '../../services/posBridge.js';
import { PaymentFields } from './PaymentFields.jsx';

export function PaymentDialog({
  open,
  total = 0,
  itemCount = 0,
  reference = '',
  onClose,
  onConfirm,
}) {
  const [paymentMethod, setPaymentMethod] = useState('EFECTIVO');
  const [amountReceived, setAmountReceived] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setPaymentMethod('EFECTIVO');
      setAmountReceived(String(total));
      setError('');
    }
  }, [open, total]);

  const isCashInvalid =
    paymentMethod === 'EFECTIVO' && (Number(amountReceived) || 0) < total;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isCashInvalid) {
      setError('El efectivo recibido debe cubrir el total.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await onConfirm?.({
        paymentMethod,
        amountReceived: paymentMethod === 'EFECTIVO' ? Number(amountReceived) : total,
      });
      onClose?.();
    } catch (err) {
      setError(err?.message || 'No fue posible registrar la transacción.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={submitting ? undefined : onClose} fullWidth maxWidth="sm">
      <Box component="form" onSubmit={handleSubmit}>
        <DialogTitle sx={{ pb: 1 }}>
          <Typography variant="h2">Confirmar Transacción</Typography>
        </DialogTitle>

        <DialogContent>
          <Stack spacing={2} sx={{ mt: 0.5 }}>
            {error && <Alert severity="error">{error}</Alert>}

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                py: 1.5,
                borderTop: 1,
                borderBottom: 1,
                borderColor: 'divider',
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="body1" noWrap sx={{ fontWeight: 600 }}>
                  {reference || 'Venta de mostrador'}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {itemCount} {itemCount === 1 ? 'concepto' : 'conceptos'}
                </Typography>
              </Box>
              <Typography variant="h1" className="tabular-nums">
                {formatCurrency(total)}
              </Typography>
            </Box>

            <PaymentFields
              total={total}
              paymentMethod={paymentMethod}
              onChangeMethod={setPaymentMethod}
              amountReceived={amountReceived}
              onChangeAmountReceived={setAmountReceived}
            />
          </Stack>
        </DialogContent>

        <Divider />

        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button type="button" variant="outlined" onClick={onClose} disabled={submitting}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={submitting || isCashInvalid || total <= 0}
          >
            {submitting ? 'Registrando…' : 'Completar cobro'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
