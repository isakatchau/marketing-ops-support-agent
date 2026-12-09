# HubSpot workflows

## Who can build workflows
Only the Marketing Ops team publishes workflows in production. Anyone can draft a workflow, but it must be reviewed by Marketing Ops before it is turned on.

## Naming
Workflow names follow the pattern [Team] Object - Purpose, for example [MKT] Contact - Webinar follow-up. Every workflow must have a description with the owner and the date it was created.

## Testing before publishing
Test the workflow with the test contact list first, check the enrollment triggers with the "view enrolled" preview, and turn off re-enrollment unless it is explicitly needed. Workflows that send email must use a suppression list that excludes customers and unsubscribed contacts.

## Webhooks
Workflows that call external systems use the webhook action with a signed secret. Failed webhook calls are retried by HubSpot; the receiving endpoint must be idempotent, using the contact ID and event timestamp as the key, so a retry never creates a duplicate record.
