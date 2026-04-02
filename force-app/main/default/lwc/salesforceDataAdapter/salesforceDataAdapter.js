import { DataAdapter } from 'c/dataAdapter';
import { createRuntimeCapabilities } from 'c/sharedModels';
import loadRecord from '@salesforce/apex/PulsarSalesforceGateway.loadRecord';
import getObjectSchema from '@salesforce/apex/PulsarSalesforceGateway.getObjectSchema';
import getLayout from '@salesforce/apex/PulsarSalesforceGateway.getLayout';

/**
 * Salesforce adapter backed by a lightweight Apex gateway.
 */
export class SalesforceDataAdapter extends DataAdapter {
  async getRuntime() {
    return 'salesforce';
  }

  /**
   * @param {string} objectApiName
   * @param {string} recordId
   * @returns {Promise<import('c/sharedModels').RecordModel | null>}
   */
  async loadRecord(objectApiName, recordId) {
    return loadRecord({ objectApiName, recordId });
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

  /**
   * @param {string} objectApiName
   * @returns {Promise<{ fields: import('c/sharedModels').FieldModel[] }>}
   */
  async getObjectSchema(objectApiName) {
    return getObjectSchema({ objectApiName });
  }

  /**
   * @param {import('c/sharedModels').LayoutRequest} input
   * @returns {Promise<import('c/sharedModels').LayoutModel>}
   */
  async getLayout(input) {
    return getLayout({
      objectApiName: input.objectApiName,
      mode: input.mode || 'view'
    });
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
