import { LightningElement, api, track } from 'lwc';
import { PulsarDataAdapter } from 'c/pulsarDataAdapter';
import { loadRecordDetail } from 'c/sharedRecordService';

export default class PulsarRecordDetail extends LightningElement {
  @api objectApiName;
  @api recordId;
  @api pulsarSdk;

  @track sections = [];
  @track errorMessage = '';
  @track isLoading = false;

  connectedCallback() {
    void this.refresh();
  }

  async refresh() {
    if (!this.objectApiName || !this.recordId) {
      this.sections = [];
      this.errorMessage = 'Set both object-api-name and record-id before loading record detail.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    try {
      const adapter = new PulsarDataAdapter({ sdk: this.pulsarSdk });
      const detail = await loadRecordDetail(adapter, this.objectApiName, this.recordId);
      this.sections = detail.sections;
    } catch (error) {
      this.sections = [];
      this.errorMessage = error instanceof Error ? error.message : 'Unexpected record detail error.';
    } finally {
      this.isLoading = false;
    }
  }

}
