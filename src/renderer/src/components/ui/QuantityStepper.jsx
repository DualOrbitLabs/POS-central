import { IconButton, Stack, Typography } from '@mui/material';
import { Minus, Plus } from 'lucide-react';
import { SX_PRESETS } from '../../design-system/tokens.js';

/**
 * Touch-friendly numeric quantity stepper (`-` qty `+`).
 */
export function QuantityStepper({
  value = 1,
  min = 0,
  max = Infinity,
  step = 1,
  label = 'cantidad',
  onChange,
}) {
  const numeric = Number(value) || 0;

  const update = (delta) => {
    const next = Math.min(max, Math.max(min, Math.round((numeric + delta) * 100) / 100));
    onChange?.(next);
  };

  return (
    <Stack direction="row" spacing={0.5} sx={SX_PRESETS.rowCenter}>
      <IconButton
        type="button"
        aria-label={`Disminuir ${label}`}
        size="small"
        disabled={numeric <= min}
        onClick={() => update(-step)}
      >
        <Minus size={15} />
      </IconButton>
      <Typography
        variant="body2"
        className="tabular-nums"
        sx={{ minWidth: 28, textAlign: 'center', fontWeight: 700 }}
      >
        {numeric}
      </Typography>
      <IconButton
        type="button"
        aria-label={`Aumentar ${label}`}
        size="small"
        disabled={numeric >= max}
        onClick={() => update(step)}
      >
        <Plus size={15} />
      </IconButton>
    </Stack>
  );
}
