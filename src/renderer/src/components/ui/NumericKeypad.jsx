import { Box, Button, Stack } from '@mui/material';
import { Delete } from 'lucide-react';
import { TOUCH } from '../../design-system/tokens.js';

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

/**
 * Touch-optimized numeric keypad (`56px` key height) for cash entry,
 * quantities, discounts, or PIN input on counter touchscreens.
 */
export function NumericKeypad({
  value = '',
  onChange,
  allowDecimal = true,
  maxLength = 10,
  showClear = true,
  onSubmit,
  submitLabel = 'Confirmar',
  disabled = false,
}) {
  const strValue = String(value ?? '');

  const appendChar = (char) => {
    if (disabled) return;
    if (char === '.' && (!allowDecimal || strValue.includes('.'))) return;
    if (strValue.length >= maxLength) return;
    const next = char === '.' && strValue === '' ? '0.' : `${strValue}${char}`;
    onChange?.(next);
  };

  const handleBackspace = () => {
    if (disabled || !strValue.length) return;
    onChange?.(strValue.slice(0, -1));
  };

  const handleClear = () => {
    if (disabled) return;
    onChange?.('');
  };

  const keySx = {
    minHeight: TOUCH.large,
    fontSize: '1.125rem',
    fontWeight: 700,
  };

  return (
    <Stack spacing={1}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: 1,
        }}
      >
        {DIGITS.map((digit) => (
          <Button
            key={digit}
            type="button"
            variant="outlined"
            disabled={disabled}
            onClick={() => appendChar(digit)}
            className="tabular-nums"
            sx={keySx}
          >
            {digit}
          </Button>
        ))}

        {allowDecimal ? (
          <Button
            type="button"
            variant="outlined"
            disabled={disabled || strValue.includes('.')}
            onClick={() => appendChar('.')}
            sx={keySx}
          >
            .
          </Button>
        ) : (
          <Button
            type="button"
            variant="outlined"
            disabled={disabled || !strValue.length}
            onClick={handleClear}
            sx={{ minHeight: TOUCH.large, fontWeight: 600 }}
          >
            Limpiar
          </Button>
        )}

        <Button
          type="button"
          variant="outlined"
          disabled={disabled}
          onClick={() => appendChar('0')}
          className="tabular-nums"
          sx={keySx}
        >
          0
        </Button>

        <Button
          type="button"
          variant="outlined"
          aria-label="Borrar último dígito"
          disabled={disabled || !strValue.length}
          onClick={handleBackspace}
          sx={{ minHeight: TOUCH.large }}
        >
          <Delete size={20} />
        </Button>
      </Box>

      {(showClear && allowDecimal) || onSubmit ? (
        <Stack direction="row" spacing={1}>
          {showClear && allowDecimal && (
            <Button
              type="button"
              variant="outlined"
              fullWidth
              disabled={disabled || !strValue.length}
              onClick={handleClear}
            >
              Limpiar
            </Button>
          )}
          {onSubmit && (
            <Button
              type="button"
              variant="contained"
              color="primary"
              fullWidth
              disabled={disabled || !strValue.length}
              onClick={() => onSubmit(strValue)}
            >
              {submitLabel}
            </Button>
          )}
        </Stack>
      ) : null}
    </Stack>
  );
}
