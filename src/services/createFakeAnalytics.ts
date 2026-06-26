export function createFakeAnalytics() {
  const events: Array<{ name: string; payload?: unknown }> = [];

  return {
    events,
    trackEvent(name: string, payload?: unknown) {
      events.push({ name, payload });
    },
  };
}
