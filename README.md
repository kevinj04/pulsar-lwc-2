# Pulsar LWC

Shared Lightning Web Component scaffold for Salesforce and Pulsar runtimes.

## Current Scope

- Shared domain models for records, layouts, lists, and runtime capabilities
- Shared record-detail service and normalization helpers
- Runtime adapter contract plus Salesforce and Pulsar adapter scaffolds
- Deployable Salesforce record-detail component backed by Apex

## Salesforce Components

- `PulsarSalesforceGateway` Apex class: record, schema, and simple layout gateway for the Salesforce adapter
- `PulsarSalesforceGatewayTest` Apex test: deploy-safe coverage for the gateway
- `salesforceRecordDetail` LWC: record/app/home page component for Salesforce deployment

## Project Layout

- `force-app/main/default/lwc/sharedModels`: shared typedefs and normalization helpers
- `force-app/main/default/lwc/dataAdapter`: runtime adapter contract validation
- `force-app/main/default/lwc/sharedRecordService`: record-detail orchestration
- `force-app/main/default/lwc/pulsarDataAdapter`: Pulsar adapter scaffold with async initialization
- `force-app/main/default/lwc/salesforceDataAdapter`: Salesforce adapter backed by Apex
- `force-app/main/default/lwc/runtimeRegistry`: adapter registration and lookup
- `force-app/main/default/lwc/salesforceRecordDetail`: deployable Salesforce detail component
- `manifest/package.xml`: deployment manifest for the current Salesforce metadata
- `scripts/deploy-org.sh`: wrapper for validating or deploying to an authenticated org

## Prerequisites

1. Salesforce CLI installed: `sf --version`
2. An authenticated org alias or username
3. A shell environment where the CLI can write to `~/.sf`

If you are running in a restricted shell where `sf` cannot write to the default home directory, set a writable home for the command:

```bash
HOME=/tmp sf --version
```

## Authenticate An Org

Authenticate any target org and give it an alias:

```bash
sf org login web --alias my-org
```

You can verify available orgs with:

```bash
sf org list
```

## Validate The Deployment

Validate the metadata against any authenticated org without saving changes:

```bash
npm run deploy:org:validate -- my-org
```

Direct CLI equivalent:

```bash
sf project deploy start \
  --manifest manifest/package.xml \
  --target-org my-org \
  --dry-run \
  --test-level RunLocalTests \
  --wait 30
```

## Deploy To An Org

Deploy the project metadata to any authenticated org by alias or username:

```bash
npm run deploy:org -- my-org
```

Direct CLI equivalent:

```bash
sf project deploy start \
  --manifest manifest/package.xml \
  --target-org my-org \
  --test-level RunLocalTests \
  --wait 30
```

## Add The LWC In Salesforce

After deployment:

1. Open Lightning App Builder for a record page, app page, or home page.
2. Add the `Pulsar Record Detail` component.
3. On a record page, `recordId` and `objectApiName` are provided automatically.
4. On app/home pages, set `recordId` and `objectApiName` manually in the component properties.

## Notes

- The Salesforce adapter is wired for record detail only at this stage.
- The current Salesforce layout is intentionally simple and describe-driven; it is not yet using full native layout metadata parity.
- The Pulsar adapter remains a scaffold and is not yet deployable to a Pulsar host from this repo alone.
