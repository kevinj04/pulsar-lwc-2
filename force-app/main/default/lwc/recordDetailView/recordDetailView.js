import { LightningElement, api } from 'lwc';

export default class RecordDetailView extends LightningElement {
  @api title = 'Pulsar Record Detail';
  @api variant = 'plain';
  @api sections = [];
  @api errorMessage = '';
  @api isLoading = false;

  get hasError() {
    return Boolean(this.errorMessage);
  }

  get hasSections() {
    return this.sections.length > 0;
  }

  get isCardVariant() {
    return this.variant === 'card';
  }
}
