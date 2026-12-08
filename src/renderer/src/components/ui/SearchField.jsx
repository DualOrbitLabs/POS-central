import { IconButton, InputAdornment, TextField } from '@mui/material';
import { Search, X } from 'lucide-react';

/**
 * Reusable touch-friendly POS search field with 1-tap clear button.
 */
export function SearchField({
  value,
  onChange,
  placeholder = 'Buscar…',
  ariaLabel = 'Buscar',
  ...rest
}) {
  return (
    <TextField
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      placeholder={placeholder}
      fullWidth
      slotProps={{
        htmlInput: {
          'aria-label': ariaLabel,
        },
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <Search size={18} />
            </InputAdornment>
          ),
          endAdornment: value ? (
            <InputAdornment position="end">
              <IconButton
                aria-label="Limpiar búsqueda"
                size="small"
                edge="end"
                onClick={() => onChange?.('')}
              >
                <X size={16} />
              </IconButton>
            </InputAdornment>
          ) : null,
        },
      }}
      {...rest}
    />
  );
}
