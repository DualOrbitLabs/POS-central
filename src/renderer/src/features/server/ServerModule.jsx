import { useState } from 'react';
import { Alert, Box, Divider, Stack, Typography } from '@mui/material';
import { RefreshCw } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader.jsx';
import {
  FeedbackSnackbar,
  MetricStrip,
  PosButton,
  PosSection,
  StatusBadge,
} from '../../components/ui/index.js';
import { formatDateTime } from '../../services/posBridge.js';

const PRELOAD_CHANNELS = [
  { channel: 'transactions:list', api: 'window.pos.transactions.list()' },
  { channel: 'transactions:create', api: 'window.pos.transactions.create(input)' },
  { channel: 'server:status', api: 'window.pos.server.getStatus()' },
  { channel: 'server:sync', api: 'window.pos.server.syncPending()' },
];

export function ServerModule({
  serverStatus,
  syncing = false,
  onRefreshStatus,
  onSyncPending,
}) {
  const [feedback, setFeedback] = useState(null);

  const isIpc = serverStatus?.bridgeSource === 'ipc';
  const pendingCount = serverStatus?.pendingCount ?? 0;

  const metrics = [
    {
      label: 'Conexión servidor',
      value: serverStatus?.connected ? 'En línea' : 'Sin conexión',
      helper: isIpc ? 'Canal IPC activo' : 'Fallback local (main sin configurar)',
      tone: serverStatus?.connected ? 'success' : 'warning',
    },
    {
      label: 'Cola pendiente',
      value: pendingCount,
      helper: 'Transacciones por enviar',
      tone: pendingCount > 0 ? 'warning' : 'success',
    },
    {
      label: 'Última sincronización',
      value: formatDateTime(serverStatus?.lastSyncedAt),
      helper: 'Registro local',
    },
  ];

  const handleSync = async () => {
    try {
      await onSyncPending?.();
      setFeedback({
        severity: 'success',
        message: 'Sincronización de operaciones pendientes ejecutada.',
      });
    } catch (err) {
      setFeedback({
        severity: 'error',
        message: err?.message || 'Error al sincronizar con el servidor.',
      });
    }
  };

  return (
    <Box sx={{ minWidth: 0 }}>
      <PageHeader
        title="Servidor y Sincronización"
        subtitle="Estado del puente IPC (preload ↔ main) y cola de sincronización offline."
        secondaryActions={
          <PosButton
            intent="secondary"
            size="small"
            onClick={onRefreshStatus}
            disabled={syncing}
          >
            Consultar estado
          </PosButton>
        }
        primaryActionLabel={syncing ? 'Sincronizando…' : 'Sincronizar pendientes'}
        primaryActionIcon={<RefreshCw size={18} />}
        primaryActionDisabled={syncing || pendingCount === 0}
        onPrimaryAction={handleSync}
      />

      <Stack spacing={3} sx={{ minWidth: 0 }}>
        <MetricStrip items={metrics} />

        {!isIpc && (
          <Alert severity="info">
            Los servicios en <code>src/main/services/</code> aún devuelven &ldquo;not
            configured&rdquo;. El renderer está listo y conmutará automáticamente a IPC real
            en cuanto se implementen los handlers en main.
          </Alert>
        )}

        <PosSection title="Contrato activo con preload (window.pos)">
          <Stack divider={<Divider />} spacing={1}>
            {PRELOAD_CHANNELS.map(({ channel, api }) => (
              <Stack
                key={channel}
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1}
                sx={{
                  alignItems: { xs: 'flex-start', sm: 'center' },
                  justifyContent: 'space-between',
                  py: 0.75,
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" className="font-mono" sx={{ fontWeight: 700 }}>
                    {api}
                  </Typography>
                  <Typography
                    variant="caption"
                    className="font-mono"
                    sx={{ color: 'text.secondary' }}
                  >
                    IPC: {channel}
                  </Typography>
                </Box>
                <StatusBadge status={isIpc ? 'SYNCED' : 'PENDING_SYNC'} />
              </Stack>
            ))}
          </Stack>
        </PosSection>
      </Stack>

      <FeedbackSnackbar feedback={feedback} onClose={() => setFeedback(null)} />
    </Box>
  );
}
