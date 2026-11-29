# HR summary display

The app opens your n8n intake form and reads onboarding summaries from Notion through n8n. Set `N8N_FORM_URL` to the HTTPS production form URL. Set `N8N_WEBHOOK_BASE` to the published n8n webhook prefix ending in `/webhook`. The server reads `tt-dashboard` through that prefix and sends the `N8N_HEADER_NAME` and `N8N_HEADER_VALUE` credential.

Publish the simplified n8n workflow and set these values in the host's server environment. For Google AI Studio, pull this revision into Build mode and use Secrets. Check the form and dashboard before publishing.
