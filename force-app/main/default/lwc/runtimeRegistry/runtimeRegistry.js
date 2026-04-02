import { assertDataAdapter } from 'c/dataAdapter';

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
