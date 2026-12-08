import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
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
import { ReceiptText, RefreshCw } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader.jsx';
import {
  EmptyState,
  KeyValueRow,
  MetricStrip,
  PosButton,
  SearchField,
  StatusBadge,
} from '../../components/ui/index.js';
import { SX_PRESETS } from '../../design-system/index.js';
import {
  formatCurrency,
  formatDateTime,
  PAYMENT_METHOD_LABELS,
  posBridge,
} from '../../services/posBridge.js';

export function TransactionsModule({ onNavigateCheckout }) {
  const theme = useTheme();
  const isCompact = useMediaQuery(theme.breakpoints.down('md'));
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedTx, setSelectedTx] = useState(null);

  const loadTransactions = useCallback(async () => {
    try {
      const { items } = await posBridge.transactions.list();
      setTransactions(items);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTransactions();
    return posBridge.subscribe(loadTransactions);
  }, [loadTransactions]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return transactions;
    return transactions.filter((tx) => {
      const haystack = [
        tx.folio,
        tx.id,
        tx.reference,
        PAYMENT_METHOD_LABELS[tx.paymentMethod] || tx.paymentMethod,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [transactions, search]);

  const metrics = useMemo(() => {
    const totalAmount = transactions.reduce((sum, tx) => sum + (Number(tx.total) || 0), 0);
    const cashAmount = transactions
      .filter((tx) => tx.paymentMethod === 'EFECTIVO')
      .reduce((sum, tx) => sum + (Number(tx.total) || 0), 0);
    const pendingSync = transactions.filter((tx) => tx.syncStatus === 'PENDING_SYNC').length;

    return [
      { label: 'Transacciones', value: transactions.length, helper: 'Registradas en caja' },
      { label: 'Total acumulado', value: formatCurrency(totalAmount), helper: 'Todos los métodos' },
      { label: 'Efectivo', value: formatCurrency(cashAmount), helper: 'Cobros físicos' },
      {
        label: 'Pendientes sync',
        value: pendingSync,
        helper: 'En cola local',
        tone: pendingSync > 0 ? 'warning' : 'success',
      },
    ];
  }, [transactions]);

  return (
    <Box sx={{ minWidth: 0 }}>
      <PageHeader
        title="Transacciones"
        subtitle="Historial operativo consultado vía window.pos.transactions.list."
        secondaryActions={
          <PosButton
            intent="secondary"
            size="small"
            onClick={loadTransactions}
            startIcon={<RefreshCw size={15} />}
          >
            Recargar
          </PosButton>
        }
        primaryActionLabel="Nueva venta"
        onPrimaryAction={onNavigateCheckout}
      />

      <MetricStrip items={metrics} />

      <Stack spacing={2} sx={{ minWidth: 0 }}>
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Buscar por folio, referencia o método de pago…"
          ariaLabel="Buscar transacciones"
        />

        {loading ? (
          <Stack spacing={1.5}>
            <Skeleton variant="rounded" height={56} />
            <Skeleton variant="rounded" height={56} />
            <Skeleton variant="rounded" height={56} />
          </Stack>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title="Sin transacciones registradas"
            description={
              search
                ? 'Ninguna transacción coincide con el filtro actual.'
                : 'Registra una venta desde Checkout para ver el historial aquí.'
            }
            actionLabel={!search && onNavigateCheckout ? 'Ir a Checkout' : undefined}
            onAction={onNavigateCheckout}
          />
        ) : isCompact ? (
          <Box
            sx={{
              border: 1,
              borderColor: 'divider',
              borderRadius: 1,
              backgroundColor: 'background.paper',
            }}
          >
            {filtered.map((tx, idx) => (
              <Box
                key={tx.id}
                component="button"
                type="button"
                onClick={() => setSelectedTx(tx)}
                sx={{
                  display: 'block',
                  width: '100%',
                  p: 2,
                  border: 0,
                  borderBottom: idx < filtered.length - 1 ? 1 : 0,
                  borderColor: 'divider',
                  backgroundColor: 'transparent',
                  color: 'text.primary',
                  textAlign: 'left',
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                }}
              >
                <Stack direction="row" sx={{ ...SX_PRESETS.rowBetween, mb: 0.5 }}>
                  <Typography variant="body2" className="font-mono" sx={{ fontWeight: 700 }}>
                    {tx.folio || tx.id}
                  </Typography>
                  <Typography variant="body1" className="tabular-nums" sx={{ fontWeight: 700 }}>
                    {formatCurrency(tx.total)}
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={1} sx={SX_PRESETS.rowBetween}>
                  <Typography variant="caption" noWrap sx={{ color: 'text.secondary' }}>
                    {tx.reference || 'Venta'} ·{' '}
                    {PAYMENT_METHOD_LABELS[tx.paymentMethod] || tx.paymentMethod}
                  </Typography>
                  <StatusBadge status={tx.syncStatus || 'COMPLETED'} />
                </Stack>
              </Box>
            ))}
          </Box>
        ) : (
          <TableContainer
            sx={{
              border: 1,
              borderColor: 'divider',
              borderRadius: 1,
              backgroundColor: 'background.paper',
            }}
          >
            <Table size="small" aria-label="Historial de transacciones">
              <TableHead>
                <TableRow>
                  <TableCell>Folio</TableCell>
                  <TableCell>Fecha</TableCell>
                  <TableCell>Referencia</TableCell>
                  <TableCell>Método</TableCell>
                  <TableCell>Sincronización</TableCell>
                  <TableCell align="right">Total</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((tx) => (
                  <TableRow
                    key={tx.id}
                    hover
                    onClick={() => setSelectedTx(tx)}
                    sx={{ cursor: 'pointer' }}
                  >
                    <TableCell className="font-mono">{tx.folio || tx.id}</TableCell>
                    <TableCell>{formatDateTime(tx.createdAt)}</TableCell>
                    <TableCell>{tx.reference || '—'}</TableCell>
                    <TableCell>
                      {PAYMENT_METHOD_LABELS[tx.paymentMethod] || tx.paymentMethod}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={tx.syncStatus || 'COMPLETED'} />
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      {formatCurrency(tx.total)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Stack>

      <Dialog
        open={Boolean(selectedTx)}
        onClose={() => setSelectedTx(null)}
        fullWidth
        maxWidth="xs"
      >
        {selectedTx && (
          <>
            <DialogTitle sx={{ pb: 1 }}>
              <Stack direction="row" sx={SX_PRESETS.rowBetween}>
                <Typography variant="h2" className="font-mono">
                  {selectedTx.folio || selectedTx.id}
                </Typography>
                <StatusBadge status={selectedTx.syncStatus || 'COMPLETED'} />
              </Stack>
            </DialogTitle>
            <DialogContent>
              <Stack spacing={1.5} sx={{ mt: 0.5 }}>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {formatDateTime(selectedTx.createdAt)} · {selectedTx.reference || 'Venta'}
                </Typography>

                <Divider />

                <Stack spacing={1}>
                  {(selectedTx.items || []).map((item, index) => (
                    <KeyValueRow
                      key={item.id || index}
                      label={`${item.quantity} × ${item.name}`}
                      value={formatCurrency(item.quantity * item.unitPrice)}
                    />
                  ))}
                </Stack>

                <Divider />

                <KeyValueRow
                  label="Método de pago"
                  value={
                    PAYMENT_METHOD_LABELS[selectedTx.paymentMethod] ||
                    selectedTx.paymentMethod
                  }
                  tabular={false}
                />

                {selectedTx.paymentMethod === 'EFECTIVO' && (
                  <>
                    <KeyValueRow
                      label="Recibido"
                      value={formatCurrency(selectedTx.amountReceived)}
                    />
                    <KeyValueRow
                      label="Cambio entregado"
                      value={formatCurrency(selectedTx.changeGiven)}
                    />
                  </>
                )}

                <KeyValueRow
                  label="Total"
                  value={formatCurrency(selectedTx.total)}
                  strong
                  sx={{ pt: 0.5 }}
                />
              </Stack>
            </DialogContent>
            <Divider />
            <DialogActions sx={{ p: 2 }}>
              <PosButton intent="secondary" onClick={() => setSelectedTx(null)}>
                Cerrar
              </PosButton>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
