import { Stack, Typography } from '@mui/material';
import { SX_PRESETS } from '../../design-system/tokens.js';

/**
 * Clean 2-column operational label/value row for receipts, summaries, and diagnostics.
 */
export function KeyValueRow({
  label,
  value,
  mono = false,
  tabular = true,
  strong = false,
  tone,
  sx,
}) {
  return (
    <Stack direction="row" spacing={1.5} sx={[SX_PRESETS.rowBetween, sx]}>
      <Typography
        variant={strong ? 'h6' : 'body2'}
        sx={{ color: strong ? 'text.primary' : 'text.secondary' }}
      >
        {label}
      </Typography>
      <Typography
        variant={strong ? 'h2' : 'body2'}
        className={mono ? 'font-mono' : tabular ? 'tabular-nums' : undefined}
        sx={{
          fontWeight: strong ? 700 : 600,
          color: tone ? `${tone}.main` : 'text.primary',
          textAlign: 'right',
        }}
      >
        {value}
      </Typography>
    </Stack>
  );
}
