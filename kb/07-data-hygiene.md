# Data hygiene

## Duplicates
HubSpot de-duplicates contacts by email. Company records are de-duplicated by company domain. If you find a duplicate, merge it; never delete one of the records, because deleting loses the activity history.

## Required properties
Every contact created by an import must have email, first name, lifecycle stage and original source. Imports without original source are rejected by Marketing Ops because they break attribution.

## Imports
Imports larger than 1,000 rows must be reviewed by Marketing Ops before running. Purchased lists are not allowed.

## Personal data
Do not paste personal data from contacts into Slack or into AI tools. Share the HubSpot record link instead.
