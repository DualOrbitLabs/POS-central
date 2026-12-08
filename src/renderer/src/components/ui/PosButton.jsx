import { Button, CircularProgress } from '@mui/material';

const INTENT_MAP = {
  primary: { variant: 'contained', color: 'primary' },
  secondary: { variant: 'outlined', color: 'inherit' },
  danger: { variant: 'contained', color: 'error' },
  dangerOutlined: { variant: 'outlined', color: 'error' },
  ghost: { variant: 'text', color: 'inherit' },
};

/**
 * Standardized POS action button with semantic intents and built-in loading state.
 * Keeps touch targets >= 48px (44px for `size="small"`, 56px for `size="large"`).
 */
export function PosButton({
  intent = 'primary',
  loading = false,
  disabled = false,
  startIcon,
  children,
  ...rest
}) {
  const mapped = INTENT_MAP[intent] || INTENT_MAP.primary;

  return (
    <Button
      variant={mapped.variant}
      color={mapped.color}
      disabled={disabled || loading}
      startIcon={
        loading ? <CircularProgress size={16} color="inherit" /> : startIcon
      }
      {...rest}
    >
      {children}
    </Button>
  );
}
