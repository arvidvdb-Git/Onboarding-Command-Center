# HR app deployment

Import and configure the three Train Today Data Tables workflows. Set the server environment variables listed in .env.example. Set APP_URL to the exact deployed HTTPS origin. N8N_WEBHOOK_BASE ends in /webhook. Use the same header credential on the dashboard, decision and chat workflows. Use fictional employees and demo documents. Allow the form host to frame the intake page from the app origin.

For managed hosting in Google AI Studio, follow [Google AI Studio deployment settings](Google-AI-Studio-deployment.md).

The command center polls n8n every 20 seconds and refreshes after a decision. Directory rows open the matching onboarding. Validate against a test hire before enabling real mail or calendar writes.

The API uses POST tt-task to confirm a waiting or manual task. Submit a short evidence note and verify fulfillment before using this action.
