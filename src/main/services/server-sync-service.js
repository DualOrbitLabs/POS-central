function notConfigured(operation) {
  throw new Error(
    `Server ${operation} is not configured. Connect the server API adapter before using this operation.`,
  );
}

export const serverSyncService = {
  getStatus() {
    return notConfigured('status');
  },

  syncPending() {
    return notConfigured('sync');
  },
};
