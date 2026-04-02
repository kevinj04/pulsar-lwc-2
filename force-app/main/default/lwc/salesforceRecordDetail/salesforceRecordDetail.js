import { LightningElement, api, track } from 'lwc';
import { ensureDefaultAdapter } from 'c/runtimeRegistry';
import { loadRecordDetail } from 'c/sharedRecordService';

export default class SalesforceRecordDetail extends LightningElement {
  @api recordId;
  @api objectApiName;
  @api title = 'Pulsar Record Detail';

  @track sections = [];
  @track errorMessage = '';
  @track isLoading = false;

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
      const adapter = ensureDefaultAdapter({ runtime: 'salesforce' });
      const detail = await loadRecordDetail(adapter, this.objectApiName, this.recordId);
      this.sections = detail.sections;
    } catch (error) {
      this.sections = [];
      this.errorMessage = error instanceof Error ? error.message : 'Unexpected Salesforce detail error.';
    } finally {
      this.isLoading = false;
    }
  }

  get hasError() {
    return Boolean(this.errorMessage);
  }

  get hasSections() {
    return this.sections.length > 0;
  }
}
