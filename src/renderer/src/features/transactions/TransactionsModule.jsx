import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import { ReceiptText, RefreshCw } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader.jsx';
import {
  DataList,
  EmptyState,
  FilterChipBar,
  MetricStrip,
  PosButton,
  ReceiptPreview,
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
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL');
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

  const filterOptions = useMemo(() => {
    const cashCount = transactions.filter((tx) => tx.paymentMethod === 'EFECTIVO').length;
    const cardCount = transactions.filter((tx) => tx.paymentMethod === 'TARJETA').length;
    const pendingCount = transactions.filter((tx) => tx.syncStatus === 'PENDING_SYNC').length;

    return [
      { id: 'ALL', label: 'Todas', count: transactions.length },
      { id: 'EFECTIVO', label: 'Efectivo', count: cashCount },
      { id: 'TARJETA', label: 'Tarjeta', count: cardCount },
      { id: 'PENDING_SYNC', label: 'Pendientes sync', count: pendingCount },
    ];
  }, [transactions]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (activeFilter === 'PENDING_SYNC' && tx.syncStatus !== 'PENDING_SYNC') {
        return false;
      }
      if (
        (activeFilter === 'EFECTIVO' || activeFilter === 'TARJETA') &&
        tx.paymentMethod !== activeFilter
      ) {
        return false;
      }
      if (!term) return true;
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
  }, [transactions, search, activeFilter]);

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

  const columns = useMemo(
    () => [
      { key: 'folio', label: 'Folio', mono: true, render: (tx) => tx.folio || tx.id },
      { key: 'createdAt', label: 'Fecha', render: (tx) => formatDateTime(tx.createdAt) },
      { key: 'reference', label: 'Referencia', render: (tx) => tx.reference || '—' },
      {
        key: 'paymentMethod',
        label: 'Método',
        render: (tx) => PAYMENT_METHOD_LABELS[tx.paymentMethod] || tx.paymentMethod,
      },
      {
        key: 'syncStatus',
        label: 'Sincronización',
        render: (tx) => <StatusBadge status={tx.syncStatus || 'COMPLETED'} />,
      },
      {
        key: 'total',
        label: 'Total',
        align: 'right',
        strong: true,
        render: (tx) => formatCurrency(tx.total),
      },
    ],
    [],
  );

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

        <FilterChipBar
          options={filterOptions}
          value={activeFilter}
          onChange={setActiveFilter}
          ariaLabel="Filtrar transacciones"
        />

        <DataList
          columns={columns}
          rows={filtered}
          loading={loading}
          onRowClick={setSelectedTx}
          ariaLabel="Historial de transacciones"
          renderMobileRow={(tx) => (
            <Stack spacing={0.5}>
              <Stack direction="row" sx={SX_PRESETS.rowBetween}>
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
            </Stack>
          )}
          emptyState={
            <EmptyState
              icon={ReceiptText}
              title="Sin transacciones registradas"
              description={
                search || activeFilter !== 'ALL'
                  ? 'Ninguna transacción coincide con el filtro actual.'
                  : 'Registra una venta desde Checkout para ver el historial aquí.'
              }
              actionLabel={
                search || activeFilter !== 'ALL'
                  ? 'Limpiar filtros'
                  : onNavigateCheckout
                    ? 'Ir a Checkout'
                    : undefined
              }
              onAction={
                search || activeFilter !== 'ALL'
                  ? () => {
                      setSearch('');
                      setActiveFilter('ALL');
                    }
                  : onNavigateCheckout
              }
            />
          }
        />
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
              <Typography variant="h2">Detalle de Recibo</Typography>
            </DialogTitle>
            <DialogContent>
              <Box sx={{ mt: 0.5 }}>
                <ReceiptPreview
                  folio={selectedTx.folio || selectedTx.id}
                  createdAt={selectedTx.createdAt}
                  reference={selectedTx.reference}
                  items={selectedTx.items}
                  paymentMethod={selectedTx.paymentMethod}
                  total={selectedTx.total}
                  amountReceived={selectedTx.amountReceived}
                  changeGiven={selectedTx.changeGiven}
                  syncStatus={selectedTx.syncStatus || 'COMPLETED'}
                />
              </Box>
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
