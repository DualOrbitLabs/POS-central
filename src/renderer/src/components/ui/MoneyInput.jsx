import { InputAdornment, TextField } from '@mui/material';

/**
 * Standardized numeric currency input with decimal sanitization and tabular-nums.
 */
export function MoneyInput({
  value,
  onChange,
  label = 'Monto',
  placeholder = '0.00',
  prefix = '$',
  ...rest
}) {
  return (
    <TextField
      label={label}
      value={value}
      placeholder={placeholder}
      onChange={(e) => {
        const sanitized = e.target.value.replace(/[^0-9.]/g, '');
        onChange?.(sanitized);
      }}
      slotProps={{
        htmlInput: {
          inputMode: 'decimal',
          className: 'tabular-nums',
        },
        input: {
          startAdornment: <InputAdornment position="start">{prefix}</InputAdornment>,
        },
      }}
      {...rest}
    />
  );
}
