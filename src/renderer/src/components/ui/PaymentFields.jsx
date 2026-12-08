import {
  alpha,
  Box,
  Button,
  InputAdornment,
  Stack,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import { formatCurrency, PAYMENT_METHODS } from '../../services/posBridge.js';

const QUICK_BILLS = [50, 100, 200, 500, 1000];

/**
 * Generic POS payment input block.
 * Shows change calculator exclusively when paymentMethod === 'EFECTIVO'.
 */
export function PaymentFields({
  total = 0,
  paymentMethod = 'EFECTIVO',
  onChangeMethod,
  amountReceived = '',
  onChangeAmountReceived,
}) {
  const theme = useTheme();
  const isCash = paymentMethod === 'EFECTIVO';
  const numericReceived = Number(amountReceived) || 0;
  const changeAmount = Math.max(0, numericReceived - total);
  const missingAmount = Math.max(0, total - numericReceived);

  return (
    <Stack spacing={2}>
      <Box>
        <Typography
          variant="caption"
          sx={{ color: 'text.secondary', fontWeight: 600, display: 'block', mb: 1 }}
        >
          MÉTODO DE PAGO
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'minmax(0, 1fr)',
              sm: `repeat(${PAYMENT_METHODS.length}, minmax(0, 1fr))`,
            },
            gap: 1,
          }}
        >
          {PAYMENT_METHODS.map((method) => {
            const selected = paymentMethod === method.id;
            return (
              <Button
                key={method.id}
                type="button"
                variant="outlined"
                onClick={() => onChangeMethod?.(method.id)}
                sx={{
                  borderColor: selected ? 'primary.main' : 'divider',
                  borderWidth: selected ? 2 : 1,
                  backgroundColor: selected
                    ? alpha(theme.palette.primary.main, 0.08)
                    : 'background.paper',
                  color: selected ? 'primary.main' : 'text.primary',
                  fontWeight: selected ? 700 : 500,
                }}
              >
                {method.label}
              </Button>
            );
          })}
        </Box>
      </Box>

      {isCash && (
        <Box
          sx={{
            p: 2,
            border: 1,
            borderColor: 'divider',
            borderRadius: 1,
            backgroundColor: 'background.default',
          }}
        >
          <Stack spacing={1.5}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              sx={{ alignItems: { xs: 'stretch', sm: 'center' } }}
            >
              <TextField
                label="Efectivo recibido"
                value={amountReceived}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^0-9.]/g, '');
                  onChangeAmountReceived?.(val);
                }}
                fullWidth
                slotProps={{
                  htmlInput: {
                    inputMode: 'decimal',
                    className: 'tabular-nums',
                  },
                  input: {
                    startAdornment: <InputAdornment position="start">$</InputAdornment>,
                  },
                }}
              />

              <Box sx={{ minWidth: 160, textAlign: { xs: 'left', sm: 'right' } }}>
                <Typography
                  variant="caption"
                  sx={{ color: 'text.secondary', fontWeight: 600 }}
                >
                  {numericReceived >= total ? 'CAMBIO' : 'RESTANTE'}
                </Typography>
                <Typography
                  variant="h2"
                  className="tabular-nums"
                  sx={{
                    color: numericReceived >= total ? 'success.main' : 'error.main',
                  }}
                >
                  {formatCurrency(numericReceived >= total ? changeAmount : missingAmount)}
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
              <Button
                type="button"
                variant="outlined"
                size="small"
                onClick={() => onChangeAmountReceived?.(String(total))}
                className="tabular-nums"
              >
                Exacto ({formatCurrency(total)})
              </Button>
              {QUICK_BILLS.filter((bill) => bill >= total).map((bill) => (
                <Button
                  key={bill}
                  type="button"
                  variant="outlined"
                  size="small"
                  onClick={() => onChangeAmountReceived?.(String(bill))}
                  className="tabular-nums"
                >
                  ${bill}
                </Button>
              ))}
            </Stack>
          </Stack>
        </Box>
      )}
    </Stack>
  );
}
