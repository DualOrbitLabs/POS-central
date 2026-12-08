import { Box, Divider, Stack, Typography } from '@mui/material';
import { SX_PRESETS } from '../../design-system/tokens.js';
import {
  formatCurrency,
  formatDateTime,
  PAYMENT_METHOD_LABELS,
} from '../../services/posBridge.js';
import { KeyValueRow } from './KeyValueRow.jsx';
import { StatusBadge } from './StatusBadge.jsx';

/**
 * Clean monospaced receipt preview suitable for transaction detail dialogs,
 * print previews, or digital ticket confirmation.
 */
export function ReceiptPreview({
  businessName = 'DOL.POS',
  folio,
  createdAt,
  reference,
  items = [],
  paymentMethod,
  total = 0,
  amountReceived,
  changeGiven,
  syncStatus,
  footerNote = 'Gracias por su preferencia.',
}) {
  return (
    <Box
      sx={{
        p: 2.5,
        border: 1,
        borderStyle: 'dashed',
        borderColor: 'divider',
        borderRadius: 1,
        backgroundColor: 'background.paper',
      }}
    >
      <Stack spacing={1.5}>
        <Stack direction="row" spacing={1} sx={SX_PRESETS.rowBetween}>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              {businessName}
            </Typography>
            <Typography variant="caption" className="font-mono" sx={{ color: 'text.secondary' }}>
              {folio || 'SIN FOLIO'} · {formatDateTime(createdAt)}
            </Typography>
          </Box>
          {syncStatus && <StatusBadge status={syncStatus} />}
        </Stack>

        {reference && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Ref: {reference}
          </Typography>
        )}

        <Divider />

        <Stack spacing={1}>
          {items.map((item, idx) => (
            <KeyValueRow
              key={item.id || idx}
              label={`${item.quantity} × ${item.name}`}
              value={formatCurrency((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0))}
              mono
            />
          ))}
        </Stack>

        <Divider />

        <KeyValueRow
          label="Método"
          value={PAYMENT_METHOD_LABELS[paymentMethod] || paymentMethod || '—'}
          tabular={false}
        />

        {paymentMethod === 'EFECTIVO' && (
          <>
            <KeyValueRow label="Recibido" value={formatCurrency(amountReceived)} mono />
            <KeyValueRow label="Cambio" value={formatCurrency(changeGiven)} mono />
          </>
        )}

        <KeyValueRow
          label="Total"
          value={formatCurrency(total)}
          strong
          sx={{ pt: 0.5 }}
        />

        {footerNote && (
          <>
            <Divider />
            <Typography
              variant="caption"
              align="center"
              sx={{ color: 'text.secondary', display: 'block' }}
            >
              {footerNote}
            </Typography>
          </>
        )}
      </Stack>
    </Box>
  );
}
