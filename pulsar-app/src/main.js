import { Pulsar } from './vendor/pulsar.js';

const appRoot = document.getElementById('app');

(async () => {
  renderLoading();

  try {
    const pulsar = new Pulsar();
    await pulsar.init();

    const context = parseLaunchContext(window.location.search);
    const adapter = createPulsarAdapter(pulsar);

    renderShell({ context });

    void adapter;
  } catch (error) {
    renderError(error instanceof Error ? error.message : 'Unexpected Pulsar bootstrap error.');
  }
})();

function parseLaunchContext(search) {
  const params = new URLSearchParams(search);

  return {
    recordId: params.get('id') || '',
    objectApiName: params.get('objectType') || '',
    documentId: params.get('docId') || '',
    parentId: params.get('parentId') || '',
    parentType: params.get('parentType') || '',
    serviceAppointmentId: params.get('saId') || ''
  };
}

function createPulsarAdapter(pulsar) {
  return {
    getRuntime() {
      return 'pulsar';
    },
    async loadRecord(objectApiName, recordId) {
      return pulsar.read(objectApiName, { Id: recordId });
    },
    async getObjectSchema(objectApiName) {
      return pulsar.getSObjectSchema(objectApiName);
    },
    async getLayout(objectApiName, recordTypeId) {
      return recordTypeId ? pulsar.getLayout(objectApiName, recordTypeId) : null;
    }
  };
}

function renderLoading() {
  appRoot.innerHTML = `
    <main class="shell">
      <section class="panel">
        <div class="panel-header">
          <p class="eyebrow">Pulsar App</p>
          <h1 class="title">Pulsar Record Detail</h1>
          <p class="subtitle">Initializing Pulsar bridge and loading launch context.</p>
        </div>
        <div class="state">Loading...</div>
      </section>
    </main>
  `;
}

function renderShell({ context }) {
  appRoot.innerHTML = `
    <main class="shell">
      <section class="panel">
        <div class="panel-header">
          <p class="eyebrow">Pulsar App</p>
          <h1 class="title">Pulsar Record Detail</h1>
          <p class="subtitle">Bridge initialized. Launch context has been captured for the next integration step.</p>
        </div>
        <div class="panel-body">
          <div class="context-grid">
            ${renderContextItem('Object API Name', context.objectApiName)}
            ${renderContextItem('Record Id', context.recordId)}
            ${renderContextItem('Document Id', context.documentId)}
            ${renderContextItem('Parent Type', context.parentType)}
            ${renderContextItem('Parent Id', context.parentId)}
            ${renderContextItem('Service Appointment Id', context.serviceAppointmentId)}
          </div>
          <div class="note">
            The standalone Pulsar shell is active. The next phase is wiring this bootstrap path into the shared record-detail rendering flow.
          </div>
        </div>
      </section>
    </main>
  `;
}

function renderError(message) {
  appRoot.innerHTML = `
    <main class="shell">
      <section class="panel">
        <div class="panel-header">
          <p class="eyebrow">Pulsar App</p>
          <h1 class="title">Pulsar Record Detail</h1>
          <p class="subtitle">Bootstrap failed before the app could render.</p>
        </div>
        <div class="state error">${escapeHtml(message)}</div>
      </section>
    </main>
  `;
}

function renderContextItem(label, value) {
  return `
    <div class="context-item">
      <span class="context-label">${escapeHtml(label)}</span>
      <p class="context-value">${escapeHtml(value || 'Not provided')}</p>
    </div>
  `;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
