import { Box, Stack, Typography } from '@mui/material';
import { SX_PRESETS } from '../../design-system/tokens.js';

/**
 * Standard structural POS surface container with optional section header and action slot.
 */
export function PosSection({
  title,
  subtitle,
  action,
  compact = false,
  sx,
  children,
}) {
  return (
    <Box
      component="section"
      sx={[compact ? SX_PRESETS.surfaceCompact : SX_PRESETS.surface, sx]}
    >
      {(title || action) && (
        <Stack
          direction="row"
          spacing={1.5}
          sx={{ ...SX_PRESETS.rowBetween, mb: subtitle ? 0.5 : 1.5 }}
        >
          {title && (
            <Typography variant="caption" sx={SX_PRESETS.sectionLabel}>
              {title}
            </Typography>
          )}
          {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
        </Stack>
      )}
      {subtitle && (
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>
          {subtitle}
        </Typography>
      )}
      {children}
    </Box>
  );
}
