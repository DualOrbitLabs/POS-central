import { Box, Typography } from '@mui/material';

/**
 * Compact operational metric strip using 1px structural dividers instead of
 * wrapping every stat in a separate shadowed card (Card Restraint rule).
 */
export function MetricStrip({ items = [] }) {
  if (!items.length) return null;

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'repeat(2, minmax(0, 1fr))',
          md: `repeat(${items.length}, minmax(0, 1fr))`,
        },
        borderTop: 1,
        borderBottom: 1,
        borderColor: 'divider',
        backgroundColor: 'background.paper',
        mb: 2,
      }}
    >
      {items.map((item, index) => (
        <Box
          key={item.label}
          sx={{
            px: 2,
            py: 1.5,
            minWidth: 0,
            borderRight: {
              xs: index % 2 === 0 ? 1 : 0,
              md: index < items.length - 1 ? 1 : 0,
            },
            borderBottom: {
              xs: index < items.length - (items.length % 2 || 2) ? 1 : 0,
              md: 0,
            },
            borderColor: 'divider',
          }}
        >
          <Typography
            variant="caption"
            noWrap
            sx={{
              color: 'text.secondary',
              fontWeight: 600,
              display: 'block',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            {item.label}
          </Typography>
          <Typography
            variant="h2"
            noWrap
            className="tabular-nums"
            sx={{
              mt: 0.5,
              color: item.tone ? `${item.tone}.main` : 'text.primary',
            }}
          >
            {item.value}
          </Typography>
          {item.helper && (
            <Typography
              variant="caption"
              noWrap
              sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}
            >
              {item.helper}
            </Typography>
          )}
        </Box>
      ))}
    </Box>
  );
}
