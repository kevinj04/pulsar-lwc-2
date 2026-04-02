import { PulsarDataAdapter } from 'c/pulsarDataAdapter';
import { loadRecordDetail } from 'c/sharedRecordService';
import { Pulsar } from './vendor/pulsar.js';
import { installHostSizing, notifyHostSize } from './hostSizing.js';
import { parseLaunchContext } from './queryContext.js';

const appRoot = document.getElementById('app');
const cleanupHostSizing = installHostSizing(appRoot);
let pulsar = null;
let adapter = null;
let launchContext = null;

async function refreshRecordDetail() {
  if (!adapter || !launchContext?.objectApiName || !launchContext?.recordId) {
    return;
  }

  try {
    const detail = await loadRecordDetail(adapter, launchContext.objectApiName, launchContext.recordId);
    renderRecordDetail(detail);
  } catch (error) {
    renderError(error instanceof Error ? error.message : 'Unexpected record detail error.');
  }

  notifyHostSize('*');
}

(async () => {
  renderBootstrapLoading();
  notifyHostSize('*');

  try {
    pulsar = new Pulsar();
    await pulsar.init();

    launchContext = parseLaunchContext(window.location.search);
    adapter = new PulsarDataAdapter({ sdk: pulsar });

    if (!launchContext.objectApiName || !launchContext.recordId) {
      renderMissingContext();
      notifyHostSize('*');
      return;
    }

    await refreshRecordDetail();

    if (typeof pulsar.registerHandler === 'function') {
      pulsar.registerHandler('invalidateLayout', refreshRecordDetail);
      pulsar.registerHandler('syncDataFinished', refreshRecordDetail);
    }

  } catch (error) {
    renderError(error instanceof Error ? error.message : 'Unexpected Pulsar bootstrap error.');
    notifyHostSize('*');
  }
})();

function renderBootstrapLoading() {
  appRoot.innerHTML = `
    <main class="shell">
      <section class="panel">
        <div class="panel-header">
          <p class="eyebrow">Pulsar App</p>
          <h1 class="title">Pulsar Record Detail</h1>
          <p class="subtitle">Initializing Pulsar bridge.</p>
        </div>
        <div class="state">Loading...</div>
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

function renderMissingContext() {
  appRoot.innerHTML = `
    <main class="shell">
      <section class="panel">
        <div class="panel-header">
          <p class="eyebrow">Pulsar App</p>
          <h1 class="title">Pulsar Record Detail</h1>
          <p class="subtitle">Launch context is incomplete.</p>
        </div>
        <div class="state error">This app requires both objectType and id query parameters.</div>
      </section>
    </main>
  `;
}

function renderRecordDetail(detail) {
  const sectionsMarkup = detail.sections.length
    ? detail.sections.map(renderSection).join('')
    : '<div class="state">No fields available.</div>';

  appRoot.innerHTML = `
    <main class="shell">
      <section class="record-detail">
        ${sectionsMarkup}
      </section>
    </main>
  `;
}

function renderSection(section) {
  const rowsMarkup = section.rows.map(renderRow).join('');

  return `
    <article class="detail-section">
      <h2>${escapeHtml(section.heading)}</h2>
      ${rowsMarkup}
    </article>
  `;
}

function renderRow(row) {
  const fieldsMarkup = row.fields.map(renderField).join('');
  return `<div class="detail-row">${fieldsMarkup}</div>`;
}

function renderField(field) {
  const requiredMarker = field.required ? '<span class="required">*</span>' : '';
  const valueMarkup = field.isEmpty
    ? '<span class="empty">--</span>'
    : escapeHtml(field.value);

  return `
    <div class="detail-field">
      <div class="field-label">${escapeHtml(field.label)}${requiredMarker}</div>
      <div class="field-value">${valueMarkup}</div>
    </div>
  `;
}

window.addEventListener('beforeunload', () => {
  if (typeof pulsar?.deregisterHandler === 'function') {
    pulsar.deregisterHandler('invalidateLayout');
    pulsar.deregisterHandler('syncDataFinished');
  }

  cleanupHostSizing();
});

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
