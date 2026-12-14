import { useState } from 'react';
import {
  alpha,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  Menu,
  RadioTower,
  ReceiptText,
  RefreshCw,
  ShoppingBasket,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';

const SIDEBAR_WIDTH = 232;

const NAV_ITEMS = [
  { id: 'checkout', label: 'Checkout', icon: ShoppingBasket },
  { id: 'transactions', label: 'Transacciones', icon: ReceiptText },
  { id: 'server', label: 'Servidor', icon: RadioTower },
];

function SyncStatusPanel({ serverStatus, syncing, onSync }) {
  const pendingCount =
    serverStatus?.unsyncedCount ??
    (serverStatus?.pendingCount ?? 0) + (serverStatus?.failedCount ?? 0);
  const isIpc = serverStatus?.bridgeSource === 'ipc';
  const isIpcConnected = isIpc && Boolean(serverStatus?.connected);
  const statusLabel = !isIpc
    ? 'Modo Local'
    : serverStatus?.maintenance
      ? 'Mantenimiento'
      : isIpcConnected
        ? 'Servidor en línea'
        : 'Modo Offline';

  return (
    <Box
      sx={{
        p: 1.5,
        borderTop: 1,
        borderColor: 'divider',
      }}
    >
      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1 }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', minWidth: 0 }}>
          <Box
            sx={{
              color: isIpcConnected ? 'success.main' : 'text.secondary',
              display: 'inline-flex',
              flexShrink: 0,
            }}
          >
            {isIpcConnected ? <Wifi size={16} /> : <WifiOff size={16} />}
          </Box>
          <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
            {statusLabel}
          </Typography>
        </Stack>
        <Typography
          variant="caption"
          className="tabular-nums"
          sx={{
            color: pendingCount > 0 ? 'warning.main' : 'text.secondary',
            fontWeight: 600,
            flexShrink: 0,
          }}
        >
          {pendingCount} pend.
        </Typography>
      </Stack>

      <Button
        variant="outlined"
        size="small"
        fullWidth
        disabled={syncing || pendingCount === 0}
        onClick={onSync}
        startIcon={<RefreshCw size={15} />}
      >
        {syncing ? 'Sincronizando…' : 'Sincronizar'}
      </Button>
    </Box>
  );
}

export function AppShell({
  activeModule,
  onSelectModule,
  moduleCounts = {},
  serverStatus,
  syncing = false,
  onSync,
  children,
}) {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleSelect = (moduleId) => {
    onSelectModule(moduleId);
    setDrawerOpen(false);
  };

  const renderNavList = () => (
    <Stack component="nav" aria-label="Módulos POS" spacing={0.5} sx={{ p: 1.5, flex: 1 }}>
      {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
        const selected = activeModule === id;
        const badgeValue = moduleCounts[id];

        return (
          <Box
            key={id}
            component="button"
            type="button"
            onClick={() => handleSelect(id)}
            aria-current={selected ? 'page' : undefined}
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1.5,
              width: '100%',
              minHeight: 48,
              px: 1.5,
              py: 1,
              border: '1px solid',
              borderColor: selected
                ? alpha(theme.palette.primary.main, 0.3)
                : 'transparent',
              borderRadius: 1,
              backgroundColor: selected
                ? alpha(theme.palette.primary.main, 0.08)
                : 'transparent',
              color: selected ? 'primary.main' : 'text.primary',
              cursor: 'pointer',
              textAlign: 'left',
              fontFamily: 'inherit',
              fontSize: '0.9375rem',
              fontWeight: selected ? 700 : 500,
              transition:
                'background-color 120ms ease, border-color 120ms ease, color 120ms ease',
              '&:hover': {
                backgroundColor: selected
                  ? alpha(theme.palette.primary.main, 0.12)
                  : alpha(theme.palette.text.primary, 0.04),
              },
              '&:active': {
                transform: 'translateY(1px)',
              },
            }}
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
              <Icon size={18} strokeWidth={selected ? 2.25 : 1.9} />
              <Typography
                component="span"
                variant="body1"
                noWrap
                sx={{ fontWeight: 'inherit', color: 'inherit' }}
              >
                {label}
              </Typography>
            </Stack>

            {typeof badgeValue === 'number' && badgeValue > 0 && (
              <Box
                component="span"
                className="tabular-nums"
                sx={{
                  px: 1,
                  py: 0.25,
                  borderRadius: 1,
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  lineHeight: 1.4,
                  backgroundColor: selected
                    ? 'primary.main'
                    : alpha(theme.palette.text.primary, 0.08),
                  color: selected ? 'primary.contrastText' : 'text.secondary',
                }}
              >
                {badgeValue}
              </Box>
            )}
          </Box>
        );
      })}
    </Stack>
  );

  const currentNav = NAV_ITEMS.find((item) => item.id === activeModule) || NAV_ITEMS[0];

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: isDesktop ? 'row' : 'column',
        minHeight: '100vh',
        width: '100%',
        backgroundColor: 'background.default',
      }}
    >
      {isDesktop ? (
        <Box
          component="aside"
          sx={{
            width: SIDEBAR_WIDTH,
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            borderRight: 1,
            borderColor: 'divider',
            backgroundColor: 'background.paper',
            position: 'sticky',
            top: 0,
            height: '100vh',
          }}
        >
          <Box sx={{ px: 2, py: 2, borderBottom: 1, borderColor: 'divider' }}>
            <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: '-0.03em' }}>
              DOL
              <Box component="span" sx={{ color: 'primary.main' }}>
                .
              </Box>
              POS
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              Sistema Central de Operaciones
            </Typography>
          </Box>

          {renderNavList()}

          <SyncStatusPanel
            serverStatus={serverStatus}
            syncing={syncing}
            onSync={onSync}
          />
        </Box>
      ) : (
        <>
          <Box
            component="header"
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1.5,
              px: 2,
              minHeight: 56,
              borderBottom: 1,
              borderColor: 'divider',
              backgroundColor: 'background.paper',
              position: 'sticky',
              top: 0,
              zIndex: 1100,
            }}
          >
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', minWidth: 0 }}>
              <IconButton
                aria-label="Abrir menú de navegación"
                onClick={() => setDrawerOpen(true)}
                edge="start"
              >
                <Menu size={20} />
              </IconButton>
              <Typography variant="h6" noWrap>
                {currentNav.label}
              </Typography>
            </Stack>

            <Button
              variant="outlined"
              size="small"
              onClick={onSync}
              disabled={
                syncing ||
                (serverStatus?.unsyncedCount ?? serverStatus?.pendingCount ?? 0) === 0
              }
              startIcon={<RefreshCw size={14} />}
              className="tabular-nums"
            >
              {serverStatus?.unsyncedCount ?? serverStatus?.pendingCount ?? 0} pend.
            </Button>
          </Box>

          <Drawer
            anchor="left"
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            slotProps={{
              paper: {
                sx: {
                  width: 272,
                  display: 'flex',
                  flexDirection: 'column',
                },
              },
            }}
          >
            <Stack
              direction="row"
              sx={{
                alignItems: 'center',
                justifyContent: 'space-between',
                px: 2,
                py: 1.5,
              }}
            >
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  DOL
                  <Box component="span" sx={{ color: 'primary.main' }}>
                    .
                  </Box>
                  POS
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Sistema Central
                </Typography>
              </Box>
              <IconButton aria-label="Cerrar menú" onClick={() => setDrawerOpen(false)}>
                <X size={18} />
              </IconButton>
            </Stack>
            <Divider />
            {renderNavList()}
            <SyncStatusPanel
              serverStatus={serverStatus}
              syncing={syncing}
              onSync={onSync}
            />
          </Drawer>
        </>
      )}

      <Box
        component="main"
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          px: { xs: 2, sm: 3, lg: 4 },
          py: { xs: 2, sm: 3 },
          pb: { xs: 10, md: 3 },
        }}
      >
        {children}
      </Box>

      {!isDesktop && (
        <Box
          component="nav"
          aria-label="Acceso rápido inferior"
          sx={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 1100,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            borderTop: 1,
            borderColor: 'divider',
            backgroundColor: 'background.paper',
          }}
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const selected = activeModule === id;
            return (
              <Box
                key={id}
                component="button"
                type="button"
                onClick={() => handleSelect(id)}
                aria-current={selected ? 'page' : undefined}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 0.5,
                  minHeight: 56,
                  px: 0.5,
                  py: 0.75,
                  border: 0,
                  backgroundColor: 'transparent',
                  color: selected ? 'primary.main' : 'text.secondary',
                  fontFamily: 'inherit',
                  fontSize: '0.75rem',
                  fontWeight: selected ? 700 : 500,
                  cursor: 'pointer',
                }}
              >
                <Icon size={18} />
                <Typography
                  component="span"
                  variant="caption"
                  noWrap
                  sx={{ maxWidth: '100%', fontWeight: 'inherit', color: 'inherit' }}
                >
                  {label}
                </Typography>
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
