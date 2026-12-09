# MQL handoff to sales

## Routing
New MQLs are routed by round robin among SDRs of the contact's region. Named accounts go straight to the owner of the account, not to round robin.

## SLA
SDRs must accept or reject an MQL within 4 business hours. Demo requests must receive a first contact within 1 business hour. MQLs not worked within the SLA are re-routed automatically and appear in the SLA breach report.

## Rejection reasons
An SDR can reject an MQL with one of these reasons: not ICP, student or job seeker, competitor, duplicate, no response after 3 attempts. Rejected contacts return to Lead and go back to nurturing, except competitors, who are removed from marketing emails.
