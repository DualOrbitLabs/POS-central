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
  { channel: 'server:status', api: 'window.pos.server.getStatus(options)' },
  { channel: 'server:sync', api: 'window.pos.server.syncPending()' },
];

function getConnectionPresentation(serverStatus, isIpc) {
  if (!isIpc) {
    return {
      value: 'Modo preview',
      helper: 'Fallback local (main sin configurar)',
      tone: 'warning',
    };
  }
  if (serverStatus?.state === 'maintenance' || serverStatus?.maintenance) {
    return {
      value: 'Mantenimiento',
      helper: 'Servidor en pausa operativa',
      tone: 'warning',
    };
  }
  if (serverStatus?.connected) {
    return {
      value: 'En línea',
      helper: serverStatus?.cached ? 'Canal IPC activo (caché)' : 'Canal IPC activo',
      tone: 'success',
    };
  }
  if (serverStatus?.state === 'unconfigured') {
    return {
      value: 'Offline (sin .env)',
      helper: 'Guardando ventas en caché local',
      tone: 'warning',
    };
  }
  return {
    value: 'Sin conexión',
    helper: 'Modo offline activo · caché local',
    tone: 'warning',
  };
}

export function ServerModule({
  serverStatus,
  syncing = false,
  onRefreshStatus,
  onSyncPending,
}) {
  const [feedback, setFeedback] = useState(null);
  const [checking, setChecking] = useState(false);

  const isIpc = serverStatus?.bridgeSource === 'ipc';
  const pendingCount = serverStatus?.pendingCount ?? 0;
  const failedCount = serverStatus?.failedCount ?? 0;
  const unsyncedCount =
    serverStatus?.unsyncedCount ?? pendingCount + failedCount;

  const connection = getConnectionPresentation(serverStatus, isIpc);

  const metrics = [
    {
      label: 'Conexión servidor',
      value: connection.value,
      helper: connection.helper,
      tone: connection.tone,
    },
    {
      label: 'Cola pendiente',
      value: unsyncedCount,
      helper:
        failedCount > 0
          ? `${pendingCount} pendientes · ${failedCount} con error`
          : 'Transacciones por enviar',
      tone: failedCount > 0 ? 'error' : unsyncedCount > 0 ? 'warning' : 'success',
    },
    {
      label: 'Última sincronización',
      value: formatDateTime(serverStatus?.lastSyncedAt),
      helper: 'Registro en caché local',
    },
  ];

  const handleRefresh = async () => {
    setChecking(true);
    try {
      const nextStatus = await onRefreshStatus?.();
      setFeedback({
        severity: nextStatus?.connected ? 'success' : 'warning',
        message: nextStatus?.connected
          ? 'Conexión con el servidor verificada.'
          : nextStatus?.error || 'Sin conexión al servidor. Operando en modo offline.',
      });
    } catch (err) {
      setFeedback({
        severity: 'error',
        message: err?.message || 'No se pudo consultar el estado del servidor.',
      });
    } finally {
      setChecking(false);
    }
  };

  const handleSync = async () => {
    try {
      const result = await onSyncPending?.();
      if (!result) {
        setFeedback({
          severity: 'success',
          message: 'Sincronización de operaciones pendientes ejecutada.',
        });
        return;
      }

      if (result.skipped) {
        setFeedback({
          severity: 'warning',
          message:
            result.error ||
            'No hay conexión con el servidor. Las ventas permanecen en caché local.',
        });
        return;
      }

      if (result.failedCount > 0 && result.syncedCount > 0) {
        setFeedback({
          severity: 'warning',
          message: `Se sincronizaron ${result.syncedCount} ventas, pero ${result.failedCount} fallaron y pueden reintentarse.`,
        });
        return;
      }

      if (result.failedCount > 0) {
        setFeedback({
          severity: 'error',
          message:
            result.error ||
            `No se pudieron sincronizar ${result.failedCount} ventas.`,
        });
        return;
      }

      setFeedback({
        severity: 'success',
        message:
          result.syncedCount > 0
            ? `Se sincronizaron ${result.syncedCount} ${
                result.syncedCount === 1 ? 'venta' : 'ventas'
              } correctamente.`
            : 'No había ventas pendientes por sincronizar.',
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
            onClick={handleRefresh}
            disabled={syncing || checking}
          >
            {checking ? 'Consultando…' : 'Consultar estado'}
          </PosButton>
        }
        primaryActionLabel={syncing ? 'Sincronizando…' : 'Sincronizar pendientes'}
        primaryActionIcon={<RefreshCw size={18} />}
        primaryActionDisabled={syncing || unsyncedCount === 0}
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

        {isIpc && !serverStatus?.connected && (
          <Alert severity="warning">
            {serverStatus?.maintenance
              ? serverStatus?.serverMessage ||
                'El servidor está en mantenimiento. Puedes seguir vendiendo y las ventas se sincronizarán al concluir.'
              : `Modo offline activo: las ventas se guardan en caché local y se enviarán cuando el servidor esté disponible.${
                  serverStatus?.error ? ` (${serverStatus.error})` : ''
                }`}
          </Alert>
        )}

        {isIpc && serverStatus?.outdated && (
          <Alert severity="info">
            Hay una versión mínima requerida por el servidor ({serverStatus.minAppVersion}).
            Considera actualizar la aplicación.
          </Alert>
        )}

        {isIpc && failedCount > 0 && (
          <Alert severity="error">
            Hay {failedCount} {failedCount === 1 ? 'venta' : 'ventas'} con error de
            sincronización. Usa &ldquo;Sincronizar pendientes&rdquo; para reintentar.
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
