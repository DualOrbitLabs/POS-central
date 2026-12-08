import { alpha, Box, useTheme } from '@mui/material';
import { TRANSACTION_STATUS_MAP } from '../../services/posBridge.js';

export function StatusBadge({ status }) {
  const theme = useTheme();
  const def = TRANSACTION_STATUS_MAP[status];
  const label = def ? def.label : status;

  let baseColor = theme.palette.text.secondary;
  if (def?.tone === 'success') baseColor = theme.palette.success.main;
  else if (def?.tone === 'warning') baseColor = theme.palette.warning.dark;
  else if (def?.tone === 'error') baseColor = theme.palette.error.main;
  else if (def?.tone === 'info') baseColor = theme.palette.primary.main;

  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        px: 1,
        py: 0.25,
        borderRadius: 1,
        border: '1px solid',
        borderColor: alpha(baseColor, 0.28),
        backgroundColor: alpha(baseColor, 0.08),
        color: baseColor,
        fontSize: '0.75rem',
        fontWeight: 600,
        lineHeight: 1.4,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </Box>
  );
}
