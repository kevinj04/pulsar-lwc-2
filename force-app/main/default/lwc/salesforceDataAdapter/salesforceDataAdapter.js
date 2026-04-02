import { DataAdapter } from 'c/dataAdapter';
import { createRuntimeCapabilities } from 'c/sharedModels';

/**
 * Salesforce adapter scaffold.
 * This module defines the contract surface before wiring in LDS/UI API specifics.
 */
export class SalesforceDataAdapter extends DataAdapter {
  async getRuntime() {
    return 'salesforce';
  }

  async loadRecord() {
    throw new Error('SalesforceDataAdapter.loadRecord() is not implemented yet.');
  }

  async queryRecords() {
    throw new Error('SalesforceDataAdapter.queryRecords() is not implemented yet.');
  }

  async createRecord() {
    throw new Error('SalesforceDataAdapter.createRecord() is not implemented yet.');
  }

  async updateRecord() {
    throw new Error('SalesforceDataAdapter.updateRecord() is not implemented yet.');
  }

  async deleteRecord() {
    throw new Error('SalesforceDataAdapter.deleteRecord() is not implemented yet.');
  }

  async getObjectSchema() {
    throw new Error('SalesforceDataAdapter.getObjectSchema() is not implemented yet.');
  }

  async getLayout() {
    return { sections: [] };
  }

  async getListViewInfo() {
    throw new Error('SalesforceDataAdapter.getListViewInfo() is not implemented yet.');
  }

  async getListViewMetadata() {
    throw new Error('SalesforceDataAdapter.getListViewMetadata() is not implemented yet.');
  }

  async resolveReferenceDisplay() {
    throw new Error('SalesforceDataAdapter.resolveReferenceDisplay() is not implemented yet.');
  }

  async getCapabilities() {
    return createRuntimeCapabilities({
      supportsNativeLookup: true,
      supportsNativeNavigation: true
    });
  }
}
