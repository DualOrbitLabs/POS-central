import { Box, Button, Stack, Typography } from '@mui/material';

/**
 * High-density operational header.
 * Enforces anti-slop rule: at most ONE primary CTA button (`contained`) per screen;
 * secondary actions live in `secondaryActions` slot using `outlined` or `text`.
 */
export function PageHeader({
  title,
  subtitle,
  primaryActionLabel,
  primaryActionIcon,
  onPrimaryAction,
  primaryActionDisabled = false,
  secondaryActions,
}) {
  return (
    <Box
      sx={{
        pb: 2,
        mb: 2,
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          alignItems: { xs: 'stretch', sm: 'center' },
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h1" noWrap>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              {subtitle}
            </Typography>
          )}
        </Box>

        {(secondaryActions || primaryActionLabel) && (
          <Stack
            direction="row"
            spacing={1.5}
            sx={{ alignItems: 'center', flexShrink: 0, flexWrap: 'wrap' }}
          >
            {secondaryActions}
            {primaryActionLabel && (
              <Button
                variant="contained"
                color="primary"
                onClick={onPrimaryAction}
                disabled={primaryActionDisabled}
                startIcon={primaryActionIcon}
                sx={{ flex: { xs: 1, sm: '0 0 auto' } }}
              >
                {primaryActionLabel}
              </Button>
            )}
          </Stack>
        )}
      </Stack>
    </Box>
  );
}
