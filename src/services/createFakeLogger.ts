export function createFakeLogger() {
  const errors: unknown[] = [];

  return {
    errors,
    logError(error: unknown) {
      errors.push(error);
    },
  };
}
