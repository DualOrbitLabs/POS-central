function notConfigured(operation) {
  throw new Error(
    `Transaction ${operation} is not configured. Add a durable repository and transaction rules before using this operation.`,
  );
}

export const transactionService = {
  list() {
    return notConfigured('listing');
  },

  create(_input) {
    return notConfigured('creation');
  },
};
