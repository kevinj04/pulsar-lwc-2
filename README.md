# Pulsar LWC

Initial scaffold for a shared Lightning Web Component architecture that can target both Salesforce and Pulsar runtimes.

## Current Scope

- Shared domain models for records, layouts, lists, and runtime capabilities
- Shared record-detail service and formatter helpers
- Runtime adapter contract plus Salesforce and Pulsar adapter scaffolds
- Initial `pulsarRecordDetail` LWC that renders from shared metadata-driven models

## Layout

- `force-app/main/default/lwc/sharedModels`: shared typedefs and normalization helpers
- `force-app/main/default/lwc/dataAdapter`: runtime adapter contract validation
- `force-app/main/default/lwc/sharedRecordService`: Phase 1 record-detail orchestration
- `force-app/main/default/lwc/pulsarDataAdapter`: Pulsar adapter scaffold with async initialization
- `force-app/main/default/lwc/salesforceDataAdapter`: Salesforce adapter scaffold
- `force-app/main/default/lwc/runtimeRegistry`: adapter registration and lookup
- `force-app/main/default/lwc/pulsarRecordDetail`: initial shared record-detail component

## Notes

- The adapters are intentionally scaffolds. They define the contract and startup flow but do not yet contain runtime-specific API integrations.
- The initial component is designed to work once an adapter has been registered for the target runtime.
