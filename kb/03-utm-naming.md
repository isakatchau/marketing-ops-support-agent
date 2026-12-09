# UTM naming convention

## Required parameters
Every paid or partner link must have utm_source, utm_medium and utm_campaign. utm_content is required for paid social and paid search ads so creatives can be compared. utm_term is optional and only used for paid search keywords.

## Format rules
All values are lowercase, with words separated by hyphens and no spaces or accents. utm_medium must be one of: cpc, paid-social, email, organic-social, partner, referral, display. utm_campaign follows the pattern yyyy-mm_initiative-name, for example 2026-03_spring-webinar.

## Link builder
Use the shared UTM builder sheet, which validates the medium list and the campaign pattern and logs every generated link. Links built by hand are not accepted in campaign reports, because a single typo creates a new campaign row in attribution.

## Common mistakes
Using utm_source=facebook on Instagram ads (use instagram). Putting the ad name in utm_campaign instead of utm_content. Adding UTMs to internal links on the website, which overwrites the original source of the session.
