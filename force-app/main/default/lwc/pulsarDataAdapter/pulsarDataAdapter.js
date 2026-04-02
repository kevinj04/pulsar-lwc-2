import { DataAdapter } from 'c/dataAdapter';
import { createRuntimeCapabilities, normalizeRecord } from 'c/sharedModels';

/**
 * Pulsar SDK-backed adapter scaffold.
 * Runtime-specific API integration should be filled in behind this class.
 */
export class PulsarDataAdapter extends DataAdapter {
  /**
   * @param {{ sdk?: unknown }} input
   */
  constructor(input = {}) {
    super();
    this.sdk = input.sdk;
    this.initPromise = null;
  }

  async getRuntime() {
    return 'pulsar';
  }

  /**
   * @param {string} objectApiName
   * @param {string} id
   * @returns {Promise<import('c/sharedModels').RecordModel | null>}
   */
  async loadRecord(objectApiName, id) {
    const sdk = await this.ensureReady();

    if (!sdk?.read) {
      throw new Error('Pulsar SDK read() is not available.');
    }

    const rows = await sdk.read(objectApiName, { Id: id });
    return rows?.[0] ? normalizeRecord(objectApiName, rows[0]) : null;
  }

  async queryRecords() {
    throw new Error('PulsarDataAdapter.queryRecords() is not implemented yet.');
  }

  async createRecord() {
    throw new Error('PulsarDataAdapter.createRecord() is not implemented yet.');
  }

  async updateRecord() {
    throw new Error('PulsarDataAdapter.updateRecord() is not implemented yet.');
  }

  async deleteRecord() {
    throw new Error('PulsarDataAdapter.deleteRecord() is not implemented yet.');
  }

  /**
   * @param {string} objectApiName
   * @returns {Promise<{ fields: import('c/sharedModels').FieldModel[] }>}
   */
  async getObjectSchema(objectApiName) {
    const sdk = await this.ensureReady();

    if (!sdk?.getSObjectSchema) {
      throw new Error('Pulsar SDK getSObjectSchema() is not available.');
    }

    const schema = await sdk.getSObjectSchema(objectApiName);
    return {
      fields: Array.isArray(schema?.fields) ? schema.fields : []
    };
  }

  /**
   * @param {import('c/sharedModels').LayoutRequest} input
   * @returns {Promise<import('c/sharedModels').LayoutModel>}
   */
  async getLayout(input) {
    const sdk = await this.ensureReady();

    if (!sdk?.getLayout) {
      return { sections: [] };
    }

    return sdk.getLayout(input.objectApiName);
  }

  async getListViewInfo() {
    throw new Error('PulsarDataAdapter.getListViewInfo() is not implemented yet.');
  }

  async getListViewMetadata() {
    throw new Error('PulsarDataAdapter.getListViewMetadata() is not implemented yet.');
  }

  async resolveReferenceDisplay() {
    throw new Error('PulsarDataAdapter.resolveReferenceDisplay() is not implemented yet.');
  }

  async getCapabilities() {
    return createRuntimeCapabilities({
      supportsOfflineCache: true,
      supportsExplicitSync: true,
      supportsHostResizeMessaging: true
    });
  }

  /**
   * @returns {Promise<unknown>}
   */
  async ensureReady() {
    if (!this.initPromise) {
      this.initPromise = (async () => {
        if (!this.sdk) {
          throw new Error('Pulsar SDK has not been supplied to the adapter.');
        }

        if (typeof this.sdk.init === 'function') {
          await this.sdk.init();
        }

        return this.sdk;
      })();
    }

    return this.initPromise;
  }
}
