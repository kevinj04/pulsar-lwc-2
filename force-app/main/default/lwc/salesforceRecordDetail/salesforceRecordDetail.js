import { LightningElement, api, track } from 'lwc';
import { SalesforceDataAdapter } from 'c/salesforceDataAdapter';
import { loadRecordDetail } from 'c/sharedRecordService';

export default class SalesforceRecordDetail extends LightningElement {
  @api recordId;
  @api objectApiName;
  @api title = 'Pulsar Record Detail';

  @track sections = [];
  @track errorMessage = '';
  @track isLoading = false;

  adapter = new SalesforceDataAdapter();

  connectedCallback() {
    void this.refresh();
  }

  async refresh() {
    if (!this.recordId || !this.objectApiName) {
      this.sections = [];
      this.errorMessage = 'This component requires a record context.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    try {
      const detail = await loadRecordDetail(this.adapter, this.objectApiName, this.recordId);
      this.sections = detail.sections;
    } catch (error) {
      this.sections = [];
      this.errorMessage = error instanceof Error ? error.message : 'Unexpected Salesforce detail error.';
    } finally {
      this.isLoading = false;
    }
  }
}
