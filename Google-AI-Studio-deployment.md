# Onboarding Command Center · Google AI Studio deployment settings

Open the existing Onboarding Coordinator app in AI Studio Build. Under Settings → GitHub, link arvidvdb-Git/Onboarding-Command-Center. Pull the revision containing the HR integration. If Studio tracks main, review and merge the integration PR first. Inspect any sync conflicts before accepting them.

## Server settings

Enter these values in the app's server-side settings or Secrets. This file is a setup reference. Importing it does not populate secret values.

| Name | Value |
|---|---|
| APP_URL | https://onboarding-coordinator.ai.studio if that is the final browser origin. Use the actual origin with no trailing slash or fragment. |
| HR_USER | Username for HR access |
| HR_PASSWORD | Strong private HR login password |
| N8N_WEBHOOK_BASE | Production webhook prefix, e.g. https://YOUR-N8N-HOST/webhook |
| N8N_HEADER_NAME | Header name configured on the three n8n webhook credentials, e.g. X-HR-Key |
| N8N_HEADER_VALUE | Secret value matching those credentials |
| N8N_FORM_URL | Exact HTTPS production URL copied from the published intake Form Trigger |

## Run from AI Studio

Use the full-stack app preview and publish through AI Studio's deployment control. Google hosts the deployed app on Cloud Run. The repository supplies the React build and server.mjs entry point. The managed runtime handles dependencies. No local terminal or separate npm host is required. Keep server.mjs serving both the UI and /api/hr routes. Let the host supply PORT.

Activate the n8n workflows separately. Protect the intake form at its host since the browser opens it directly. Sign in to the deployed app with a test HR account, refresh the directory, open New Employee and ask a test question. If the directory loads but approval or chat returns HTTP 403, check APP_URL against the address-bar origin. A preview URL and a published URL can have different origins.

## Later updates

Use Settings → GitHub to push Studio edits or pull external changes. After pulling, preview the revision and publish the tested version.

[Google AI Studio Build documentation](https://aistudio.google.com/docs/aistudio-build-mode)
