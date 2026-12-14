import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './components/layout/AppShell.jsx';
import { CheckoutModule } from './features/checkout/CheckoutModule.jsx';
import { ServerModule } from './features/server/ServerModule.jsx';
import { TransactionsModule } from './features/transactions/TransactionsModule.jsx';
import { posBridge } from './services/posBridge.js';

function App() {
  const [activeModule, setActiveModule] = useState('checkout');
  const [moduleCounts, setModuleCounts] = useState({
    transactions: 0,
    server: 0,
  });
  const [serverStatus, setServerStatus] = useState({
    connected: false,
    online: false,
    maintenance: false,
    state: 'offline',
    pendingCount: 0,
    failedCount: 0,
    unsyncedCount: 0,
    lastSyncedAt: null,
    bridgeSource: 'local-preview',
  });
  const [syncing, setSyncing] = useState(false);

  const refreshShellState = useCallback(async (statusOptions) => {
    const [{ items }, status] = await Promise.all([
      posBridge.transactions.list(),
      posBridge.server.getStatus(statusOptions),
    ]);

    const unsyncedCount =
      status.unsyncedCount ??
      (status.pendingCount ?? 0) + (status.failedCount ?? 0);

    setModuleCounts({
      transactions: items.length,
      server: unsyncedCount,
    });
    setServerStatus(status);
    return status;
  }, []);

  useEffect(() => {
    refreshShellState();
    return posBridge.subscribe(() => refreshShellState());
  }, [refreshShellState]);

  const handleSyncPending = async () => {
    setSyncing(true);
    try {
      const result = await posBridge.server.syncPending();
      await refreshShellState({ forceRefresh: true });
      return result;
    } finally {
      setSyncing(false);
    }
  };

  return (
    <AppShell
      activeModule={activeModule}
      onSelectModule={setActiveModule}
      moduleCounts={moduleCounts}
      serverStatus={serverStatus}
      syncing={syncing}
      onSync={handleSyncPending}
    >
      {activeModule === 'checkout' && (
        <CheckoutModule onTransactionCreated={refreshShellState} />
      )}
      {activeModule === 'transactions' && (
        <TransactionsModule onNavigateCheckout={() => setActiveModule('checkout')} />
      )}
      {activeModule === 'server' && (
        <ServerModule
          serverStatus={serverStatus}
          syncing={syncing}
          onRefreshStatus={() => refreshShellState({ forceRefresh: true })}
          onSyncPending={handleSyncPending}
        />
      )}
    </AppShell>
  );
}

export default App;
