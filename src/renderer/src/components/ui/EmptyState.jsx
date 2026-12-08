import { Box, Button, Typography } from '@mui/material';

/**
 * Concise empty state with a single optional recovery action.
 * Prevents blank white/dark voids.
 */
export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <Box
      sx={{
        py: 6,
        px: 2,
        textAlign: 'center',
        border: 1,
        borderStyle: 'dashed',
        borderColor: 'divider',
        borderRadius: 1,
        backgroundColor: 'background.paper',
      }}
    >
      {Icon && (
        <Box sx={{ color: 'text.secondary', mb: 1, display: 'inline-flex' }}>
          <Icon size={24} />
        </Box>
      )}
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>
      {description && (
        <Typography
          variant="body2"
          sx={{
            color: 'text.secondary',
            maxWidth: '46ch',
            mx: 'auto',
            mb: actionLabel ? 2 : 0,
          }}
        >
          {description}
        </Typography>
      )}
      {actionLabel && onAction && (
        <Button variant="outlined" size="small" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </Box>
  );
}
