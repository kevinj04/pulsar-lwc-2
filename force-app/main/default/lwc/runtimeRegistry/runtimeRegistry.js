import { assertDataAdapter } from 'c/dataAdapter';
import { PulsarDataAdapter } from 'c/pulsarDataAdapter';
import { SalesforceDataAdapter } from 'c/salesforceDataAdapter';

/** @type {Map<string, import('c/dataAdapter').DataAdapter>} */
const registeredAdapters = new Map();

/**
 * @param {'salesforce' | 'pulsar'} runtime
 * @param {import('c/dataAdapter').DataAdapter} adapter
 */
export function registerAdapter(runtime, adapter) {
  assertDataAdapter(adapter);
  registeredAdapters.set(runtime, adapter);
}

/**
 * @param {'salesforce' | 'pulsar'} runtime
 * @returns {import('c/dataAdapter').DataAdapter}
 */
export function getAdapter(runtime) {
  const adapter = registeredAdapters.get(runtime);

  if (!adapter) {
    throw new Error(`No adapter has been registered for the ${runtime} runtime.`);
  }

  return adapter;
}

/**
 * Creates and registers the default adapter for a runtime when one has not been explicitly supplied yet.
 *
 * @param {{ runtime: 'salesforce' | 'pulsar', pulsarSdk?: unknown }} input
 * @returns {import('c/dataAdapter').DataAdapter}
 */
export function ensureDefaultAdapter(input) {
  const existingAdapter = registeredAdapters.get(input.runtime);
  if (existingAdapter) {
    return existingAdapter;
  }

  const adapter =
    input.runtime === 'pulsar'
      ? new PulsarDataAdapter({ sdk: input.pulsarSdk })
      : new SalesforceDataAdapter();

  registerAdapter(input.runtime, adapter);
  return adapter;
}
