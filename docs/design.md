# Pulsar LWC Components
A Pulsar LWC Component is a Salesforce Platform compatible LWC component that pulls its data from a service module which is either backed by a Pulsar Data Adapter or a Salesforce Data Adapter depending on which runtime the component has been launched from. The UI should be something that can be written once and appears the same in both runtime environments. 

The architecture should share the UI and the service module across both potential runtimes. A shared set of data models will make those shared resources possible. Our two data adapters should serve those data models and be custom-built to access the data via their specific runtimes.

Context:
No drop in SF Platform components.







Clarification - Is this abstracted well? The UI here appears to be very Salesforce platform specific. I want something that I can also use outside of the Salesforce platform that behaves the same but is not bound by the Salesforce platform. It should get its data through our shared services. 