import { alpha, Box, Stack, Typography, useTheme } from '@mui/material';
import { TOUCH } from '../../design-system/tokens.js';

/**
 * Touch-friendly horizontal filter bar (`44px` minimum height per pill)
 * for filtering lists by status, payment method, or category.
 */
export function FilterChipBar({
  options = [],
  value,
  onChange,
  ariaLabel = 'Filtros rápidos',
}) {
  const theme = useTheme();

  if (!options.length) return null;

  return (
    <Stack
      direction="row"
      spacing={1}
      useFlexGap
      role="group"
      aria-label={ariaLabel}
      sx={{ flexWrap: 'wrap' }}
    >
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <Box
            key={option.id}
            component="button"
            type="button"
            aria-pressed={selected}
            onClick={() => onChange?.(option.id)}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              minHeight: TOUCH.min,
              px: 1.5,
              py: 0.75,
              border: '1px solid',
              borderColor: selected ? 'primary.main' : 'divider',
              borderRadius: 1,
              backgroundColor: selected
                ? alpha(theme.palette.primary.main, 0.08)
                : 'background.paper',
              color: selected ? 'primary.main' : 'text.primary',
              fontFamily: 'inherit',
              fontSize: '0.8125rem',
              fontWeight: selected ? 700 : 500,
              cursor: 'pointer',
              transition: 'background-color 120ms ease, border-color 120ms ease',
              '&:hover': {
                backgroundColor: selected
                  ? alpha(theme.palette.primary.main, 0.12)
                  : alpha(theme.palette.text.primary, 0.04),
              },
            }}
          >
            <span>{option.label}</span>
            {typeof option.count === 'number' && (
              <Typography
                component="span"
                variant="caption"
                className="tabular-nums"
                sx={{
                  fontWeight: 700,
                  color: selected ? 'primary.main' : 'text.secondary',
                }}
              >
                {option.count}
              </Typography>
            )}
          </Box>
        );
      })}
    </Stack>
  );
}
