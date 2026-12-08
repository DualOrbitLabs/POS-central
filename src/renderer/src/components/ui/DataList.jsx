import {
  Box,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { SX_PRESETS } from '../../design-system/tokens.js';

/**
 * Responsive data primitive:
 * - Desktop / Tablet (md+): renders a crisp MUI Table with tabular-nums.
 * - Mobile / Compact (xs-sm): automatically switches to 1px-divided touch rows
 *   with zero horizontal overflow.
 */
export function DataList({
  columns = [],
  rows = [],
  getRowKey = (row, idx) => row?.id ?? idx,
  onRowClick,
  renderMobileRow,
  loading = false,
  skeletonRows = 3,
  emptyState = null,
  ariaLabel = 'Lista de datos',
}) {
  const theme = useTheme();
  const isCompact = useMediaQuery(theme.breakpoints.down('md'));

  if (loading) {
    return (
      <Stack spacing={1.5}>
        {Array.from({ length: skeletonRows }).map((_, idx) => (
          <Skeleton key={idx} variant="rounded" height={56} />
        ))}
      </Stack>
    );
  }

  if (rows.length === 0) {
    return emptyState;
  }

  if (isCompact) {
    return (
      <Box
        sx={{
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
          backgroundColor: 'background.paper',
          overflow: 'hidden',
        }}
      >
        {rows.map((row, idx) => {
          const key = getRowKey(row, idx);
          const interactive = typeof onRowClick === 'function';
          const content = renderMobileRow ? (
            renderMobileRow(row, idx)
          ) : (
            <Stack direction="row" spacing={1.5} sx={SX_PRESETS.rowBetween}>
              <Box sx={{ minWidth: 0 }}>
                {columns[0] && (
                  <Typography
                    variant="body2"
                    className={columns[0].mono ? 'font-mono' : undefined}
                    noWrap
                    sx={{ fontWeight: 700 }}
                  >
                    {columns[0].render ? columns[0].render(row) : row[columns[0].key]}
                  </Typography>
                )}
                {columns[1] && (
                  <Typography variant="caption" noWrap sx={{ color: 'text.secondary' }}>
                    {columns[1].render ? columns[1].render(row) : row[columns[1].key]}
                  </Typography>
                )}
              </Box>
              {columns.length > 2 && (
                <Box sx={{ flexShrink: 0, textAlign: 'right' }}>
                  {columns[columns.length - 1].render
                    ? columns[columns.length - 1].render(row)
                    : row[columns[columns.length - 1].key]}
                </Box>
              )}
            </Stack>
          );

          return (
            <Box
              key={key}
              component={interactive ? 'button' : 'div'}
              type={interactive ? 'button' : undefined}
              onClick={interactive ? () => onRowClick(row) : undefined}
              sx={{
                display: 'block',
                width: '100%',
                p: 2,
                border: 0,
                borderBottom: idx < rows.length - 1 ? 1 : 0,
                borderColor: 'divider',
                backgroundColor: 'transparent',
                color: 'text.primary',
                textAlign: 'left',
                fontFamily: 'inherit',
                cursor: interactive ? 'pointer' : 'default',
              }}
            >
              {content}
            </Box>
          );
        })}
      </Box>
    );
  }

  return (
    <TableContainer
      sx={{
        border: 1,
        borderColor: 'divider',
        borderRadius: 1,
        backgroundColor: 'background.paper',
      }}
    >
      <Table size="small" aria-label={ariaLabel}>
        <TableHead>
          <TableRow>
            {columns.map((col) => (
              <TableCell key={col.key} align={col.align || 'left'}>
                {col.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row, idx) => (
            <TableRow
              key={getRowKey(row, idx)}
              hover={Boolean(onRowClick)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              sx={onRowClick ? { cursor: 'pointer' } : undefined}
            >
              {columns.map((col) => (
                <TableCell
                  key={col.key}
                  align={col.align || 'left'}
                  className={col.mono ? 'font-mono' : undefined}
                  sx={col.strong ? { fontWeight: 700 } : undefined}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
