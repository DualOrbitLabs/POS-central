import { alpha, Box, Stack, Typography, useTheme } from '@mui/material';
import { formatCurrency } from '../../services/posBridge.js';

/**
 * Responsive touch grid for frequent POS items, quick charges, or register shortcuts.
 */
export function QuickActionGrid({
  items = [],
  onSelect,
  columns = { xs: 2, sm: 3, md: 4 },
  disabled = false,
}) {
  const theme = useTheme();

  if (!items.length) return null;

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: `repeat(${columns.xs ?? 2}, minmax(0, 1fr))`,
          sm: `repeat(${columns.sm ?? 3}, minmax(0, 1fr))`,
          md: `repeat(${columns.md ?? 4}, minmax(0, 1fr))`,
        },
        gap: 1.5,
      }}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isDisabled = disabled || Boolean(item.disabled);
        return (
          <Box
            key={item.id}
            component="button"
            type="button"
            disabled={isDisabled}
            onClick={() => onSelect?.(item)}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: 1,
              minHeight: 84,
              p: 2,
              border: 1,
              borderColor: 'divider',
              borderRadius: 1,
              backgroundColor: 'background.paper',
              color: 'text.primary',
              textAlign: 'left',
              fontFamily: 'inherit',
              cursor: isDisabled ? 'not-allowed' : 'pointer',
              opacity: isDisabled ? 0.55 : 1,
              transition: 'background-color 120ms ease, border-color 120ms ease, transform 80ms ease',
              '&:hover:not(:disabled)': {
                borderColor: 'primary.main',
                backgroundColor: alpha(theme.palette.primary.main, 0.04),
              },
              '&:active:not(:disabled)': {
                transform: 'translateY(1px)',
              },
            }}
          >
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', width: '100%', minWidth: 0 }}>
              {Icon && (
                <Box sx={{ color: 'primary.main', display: 'inline-flex', flexShrink: 0 }}>
                  <Icon size={18} />
                </Box>
              )}
              <Typography variant="body2" noWrap sx={{ fontWeight: 700 }}>
                {item.label}
              </Typography>
            </Stack>

            <Box sx={{ width: '100%', minWidth: 0 }}>
              {item.subtitle && (
                <Typography
                  variant="caption"
                  noWrap
                  sx={{ color: 'text.secondary', display: 'block' }}
                >
                  {item.subtitle}
                </Typography>
              )}
              {typeof item.price === 'number' && (
                <Typography variant="body1" className="tabular-nums" sx={{ fontWeight: 700 }}>
                  {formatCurrency(item.price)}
                </Typography>
              )}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}
