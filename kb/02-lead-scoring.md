# Lead scoring

## Model overview
The HubSpot lead score combines fit and engagement. Fit points come from firmographics; engagement points come from activity in the last 90 days. Engagement points decay: any activity older than 90 days stops counting.

## Fit points
Job title contains Director, VP, Head or C-level: +20. Company size between 50 and 1000 employees: +15. Industry in the ICP list (SaaS, e-commerce, fintech): +10. Country in the served regions (US, Canada, UK): +10. Student or job seeker in job title: -30.

## Engagement points
Pricing page visit: +15. Webinar attended (not just registered): +10. Content download: +5 each, capped at +15. Email click: +2 each, capped at +10. Unsubscribe from all emails: -20.

## Changing the model
Changes to scoring rules are requested through the RevOps intake form and reviewed every two weeks. Never edit the score property directly on a contact; it is recalculated by HubSpot and manual edits are overwritten.
