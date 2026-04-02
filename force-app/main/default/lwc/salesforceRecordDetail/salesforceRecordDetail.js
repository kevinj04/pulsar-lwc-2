import { LightningElement, api } from 'lwc';
import { SalesforceDataAdapter } from 'c/salesforceDataAdapter';

export default class SalesforceRecordDetail extends LightningElement {
  @api recordId;
  @api objectApiName;
  @api title = 'Pulsar Record Detail';

  adapter = new SalesforceDataAdapter();
}
