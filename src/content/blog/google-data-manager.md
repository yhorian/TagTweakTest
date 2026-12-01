---
title: 'Google Data Manager: one pipe for Ads, Floodlight and GA4 conversions'
description: 'Notes from moving a set of server-side Floodlight pixels onto the Data Manager API: linking products into Google Ads, every way to import, the minimum each import needs, and why sending the same conversion from several sources with one transaction ID is a good idea.'
pubDate: 'Dec 1 2026'
topic: 'Analytics'
---

## Why this article exists

Google Data Manager is now the front door for getting first-party data into Google's ad products. There is a point-and-click area in Google Ads and an API behind it. We moved a set of server-side Floodlight conversions from the old pixel GET onto the Data Manager API. This article records what we learned: how the pieces fit, the minimum each import needs, and the gotchas the guides skip.

Where Google documents a behaviour we link to it. Where we only saw it in testing we mark it as observed. Every account ID, activity ID and token below is a placeholder.

## Official instructions

| Guide | Use it for |
| --- | --- |
| [About Google Ads Data Manager](https://support.google.com/google-ads-data-manager/answer/13761872) | What the UI does, data sources and destinations |
| [Data manager under Tools](https://support.google.com/google-ads/answer/11320486) | Where linked products and accounts now live |
| [Supported connections](https://support.google.com/google-ads-data-manager/table/13860693) | Which connectors feed offline conversions and Customer Match |
| [Boost your tag with additional data sources](https://support.google.com/google-ads/answer/16542291) | Multi-source conversions for Google Ads |
| [Multi-source conversions in CM360](https://support.google.com/campaignmanager/answer/17156206) | The same idea for Floodlight |
| [Data Manager API developer guide](https://developers.google.com/data-manager/api/devguides) | The API: auth, events, audiences |
| [events:ingest reference](https://developers.google.com/data-manager/api/reference/rest/v1/events/ingest) | Every field of an event |
| [Release notes](https://developers.google.com/data-manager/api/reference) | What changed and when |

## What Data Manager is

Data Manager is "a data import and management tool with a point-and-click UI experience" that "lets you bring your customer data from outside of Google and activate it in Google Ads" ([Google](https://support.google.com/google-ads-data-manager/answer/13761872)). It lives under **Tools > Data manager** in Google Ads. It replaced the old Linked accounts page.

Two words matter. A **data source** is where data comes from: a connected product, an uploaded file, a warehouse or a CRM. A **destination** is where it gets used: conversions, Customer Match, product data. One connection can feed more than one destination, so the BigQuery table you set up for enhanced conversions can also build a Customer Match list.

![Google Ads Data manager, showing linked products and the Featured products grid](/images/data-manager-featured-products.png)

The Featured products grid is the menu. It covers Google products (GA4, Merchant Center, YouTube, Search Console, Google Play, Business Profile, Campaign Manager 360, Ads Data Hub), CRMs and marketing tools (Salesforce, HubSpot, Zoho, Klaviyo, ActiveCampaign, Shopify), and raw data (file upload, Sheets, Drive, SFTP, HTTPS, BigQuery, Cloud Storage, S3, Redshift, Snowflake, MySQL, PostgreSQL, Oracle). The filters split them by use case: conversions, apps, Customer Match and lead ads.

## Merging Google products into Google Ads

Linking a Google product into Google Ads is the quickest win: the product's data turns up in Ads with no code at all. The steps are the same for each: **Tools > Data manager > + Connect product**, pick the product, choose the account or property, then **Link**. The counts at the top of the page (channels, accounts, properties) show what is already linked.

| Product | What linking gives you in Google Ads | Access needed |
| --- | --- | --- |
| [GA4](https://support.google.com/google-ads/answer/7519537) | Import GA4 key events as Ads conversions, and share GA4 audiences | Admin on the Ads account, Edit on the GA4 property, auto-tagging on |
| [YouTube](https://support.google.com/google-ads/answer/3063482) | Organic video metrics, and audiences from viewers of your channels | Admin on Ads; the channel owner approves unless it's the same login |
| [Merchant Center](https://support.google.com/google-ads/answer/12499498) | Product data for Shopping and Performance Max | Merchant Center admin sends the request, Ads admin approves it |
| [Search Console](https://support.google.com/google-ads/answer/7529561) | The paid and organic report | Admin on Ads, and owner of the site in Search Console |
| [Campaign Manager 360](https://support.google.com/campaignmanager/answer/15428364) | CM360 tags on Ads entities, and CM360 impression and click metrics beside Ads metrics | Ads admin requests, the CM360 advertiser owner approves. Manager accounts can't link |

Two things caught us out:
- **A CM360 link doesn't import Floodlight conversions into Ads.** The documented purpose is tagging and metrics. Floodlight conversions reach Google Ads through Search Ads 360.
- **A GA4 event must be a key event before Ads can import it.** Mark it in GA4 under Admin > Events first.

## Every way to get conversions in

There are five routes, and they can run side by side. The table runs from least to most engineering.

| Route | How it works | Notes |
| --- | --- | --- |
| Google tag | gtag.js or Tag Manager in the browser | The baseline. Everything else is meant to augment it |
| Data manager file upload | CSV upload in the UI | Manual, good for a one-off or a test |
| Data manager connectors | Sheets, Drive, SFTP, HTTPS, Cloud Storage, S3, BigQuery, Snowflake, Redshift, databases, CRMs | Runs manually, daily or weekly ([schedule](https://support.google.com/google-ads-data-manager/answer/13944739)). Daily is the fastest. Each run imports the last 90 days. Databases, HTTPS, SFTP, Snowflake and Redshift need Google's IP ranges allowlisted |
| Data Manager API | `POST` events to `datamanager.googleapis.com` from your server | Real time, and one request can reach Google Ads, Floodlight and GA4 |
| Partners | Connectors from tag management and CDP vendors | Google names partners such as Tealium, Hightouch and Zapier. They call the same API for you |

The legacy routes are closing. Since 15 June 2026, offline conversion imports and enhanced conversions for leads have been moving from the Google Ads API to the Data Manager API ([Google](https://support.google.com/google-ads/answer/2998031)). Google also advises against the Google Ads API for new Customer Match work ([Google](https://support.google.com/google-ads/answer/6379332)). For new builds, use Data manager or the Data Manager API.

## The minimum each import needs

Every import needs three things: something that identifies the click or the person, a time, and where the conversion goes. The table lists the bare minimum per route.

| Import | Minimum fields | Watch out for |
| --- | --- | --- |
| Ads click conversions (file) | `Google Click ID`, `Conversion Name`, `Conversion Time` with a time zone. Value and currency are optional | Auto-tagging must be on. The name must match the Ads conversion action exactly. Clicks older than 90 days are dropped ([Google](https://support.google.com/google-ads/answer/7014069)) |
| Ads enhanced conversions for leads | SHA-256 hashed email or phone, plus the conversion name and time | Normalise before hashing. Lowercase, trim, E.164 phone |
| Customer Match list | Email, phone, or name plus country and postcode | At least 100 records per file, and 100 members before a list can target ([Google](https://support.google.com/google-ads/answer/7474166)) |
| API: Google Ads online (multi-source) | `eventTimestamp`, `transactionId`, one identifier (`gclid`, `gbraid`, `wbraid`, session attributes, hashed user data or IP), conversion action ID | The conversion action must be a website (`WEBPAGE`) type |
| API: Google Ads offline | `eventTimestamp`, `eventSource`, one identifier, conversion action ID | The conversion action must be an import-from-clicks (`UPLOAD_CLICKS`) type |
| API: Floodlight | `eventTimestamp`, an ad identifier (`gclid`, `dclid`, `matchId`, `impressionId`, mobile ID), `transactionId`, Floodlight configuration ID and activity ID | Hashed user data alone isn't enough. No ad identifier means the request is rejected |
| API: GA4 | `eventName`, `eventTimestamp` within 72 hours, `clientId` (the `_ga` value), property ID and measurement ID | Multi-source GA4 events are allowlist only |

## Send the same conversion from every source you have

You can send the same conversion from the Google tag and from a server, as long as both carry the same transaction ID. Google not only allows it but recommends it. Google calls the feature multi-source conversions. It went generally available to all Google Ads accounts on 10 February 2026 as a way "to boost performance and data strength" ([release notes](https://developers.google.com/data-manager/api/reference)).

Each product dedupes on the transaction ID. Google Ads "uses transactionId to deduplicate conversion events sent from different sources" ([Google](https://developers.google.com/data-manager/api/devguides/events/google-ads/online)). Floodlight dedupes on the activity ID plus the transaction ID. GA4 keeps the first event with a given transaction ID.

The point is recovery. The browser tag misses conversions to ad blockers, browser restrictions, closed tabs and slow pages. A server-side copy of the same conversion fills those gaps, and Google says it helps "recover conversions that may be missed by the Google tag". In practice, the more routes that carry the conversion with the same ID, the more likely one of them lands. Duplicates cost nothing because they collapse into one.

Five rules keep it clean:

1. **One transaction ID per real conversion, the same in every source.** An order number, lead ID or application ID works. A constant like `1` merges unrelated conversions into one.
2. **Dedupe is per conversion action.** Google Ads only removes duplicates within one conversion action, and Floodlight within one activity. Send all your copies to the same action or activity.
3. **The extra source wins on value.** In Google Ads, a later event with the same ID only updates `conversionValue` and `currency`. Keep values in the same units everywhere, or totals inflate.
4. **Send within 24 hours.** Google recommends uploading the extra source within 24 hours of the tag event.
5. **Expect a 14-day trial.** A newly connected source is reported straight away but doesn't feed bidding for its first 14 days.

Our one dedupe surprise was internal. Two rules sent to the same Floodlight activity with the same session-based transaction ID, so Google kept only the first of each pair. If two different events share an activity, give each its own transaction ID.

## The API in one request

The API is a single endpoint for every product. A request lists destinations, then events. Each event is routed to the destinations named in its `destinationReferences`, or to all of them if that's empty.

```json
{
  "destinations": [{
    "operatingAccount": { "accountType": "FLOODLIGHT_CONFIG", "accountId": "1234567" },
    "productDestinationId": "987654321"
  }],
  "events": [{
    "eventTimestamp": "2026-12-01T10:15:00Z",
    "transactionId": "order-10045",
    "eventSource": "WEB",
    "adIdentifiers": { "gclid": "Cj0KCQiA...", "dclid": "CJ..." },
    "consent": { "adUserData": "CONSENT_GRANTED", "adPersonalization": "CONSENT_GRANTED" }
  }]
}
```

Swap the destination to change product. Use `GOOGLE_ADS` with a customer ID and conversion action ID, or `GOOGLE_ANALYTICS_PROPERTY` with a property ID and `G-` measurement ID. GA4 also needs `eventName` and `clientId`. One request can carry all three destinations, but we send each product in its own request. The reason is in the gotchas below.

Auth is a Google Cloud service account with the `https://www.googleapis.com/auth/datamanager` scope. The account needs the Service Usage Consumer role on its project, plus a role in each product it sends to:
- **Floodlight:** a CM360 user profile with Insert offline conversions.
- **Google Ads:** Standard or Admin access.
- **GA4:** Editor on the property.

There's no developer token and no Measurement Protocol API secret.

## Plugging it into server-side tagging

Any server-side tool that can make an HTTPS call with a bearer token can send to Data Manager. In Adobe Event Forwarding, the whole integration is:
- **A secret:** an OAuth 2 JWT secret made from the service account key.
- **A data element:** it builds the event from the XDM.
- **One custom code action per conversion:** the action makes the `fetch`.

```js
return utils.fetch('https://datamanager.googleapis.com/v1/events:ingest', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${getDataElementValue('Data Manager Token')}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    destinations: [{
      operatingAccount: { accountType: 'FLOODLIGHT_CONFIG', accountId: '1234567' },
      productDestinationId: '987654321'
    }],
    events: [getDataElementValue('Data Manager Event')]
  })
}).then(async r => utils.logger.info(`Data Manager ${r.status} ${await r.text()}`));
```

Logging the response matters, because it carries the `requestId` you need later. Server-side GTM can make the same call. Tealium has native Data Manager connectors for Google Ads conversions and Customer Match. Moving an existing server-side pixel across is mostly a copy of the action, with a new destination ID per rule. Most of the effort goes on testing, not code.

## Gotchas from our migration

| Gotcha | What happened | Fix |
| --- | --- | --- |
| The JWT secret needs a grant type (O) | Event Forwarding's OAuth 2 JWT secret returned `unsupported_grant_type` | Add `grant_type: urn:ietf:params:oauth:grant-type:jwt-bearer` to the secret's options and the scope as a custom claim |
| `200` is not success | The ingest call returns `{requestId}` straight away. Processing happens later | Check `GET /v1/requestStatus:retrieve?requestId=…` from 30 minutes on. It can take up to 24 hours |
| Fake click IDs prove the pipe (O) | Test hits with made-up gclids came back `FAILED` with `USER_ID_NOT_FOUND` | That's the good outcome: auth, account, activity and ingestion all worked. Only attribution needs a real click |
| One bad event fails the request | The API is fast-fail: any invalid field rejects the whole request | Send one product per request, and test with `validateOnly: true`. No status is stored for validate-only calls |
| No click ID, no Floodlight hit (O) | An event with no ad identifier got a `400` | Only send when a gclid or dclid exists. Raw counts drop compared with the old pixel, which also counted unattributed conversions |
| No `ordinal` | The old Floodlight ordinal has no equivalent | `transactionId` must be unique per conversion, and it is the dedupe key |
| Both click IDs are fine (O) | We weren't sure gclid and dclid could share an event | They can. Send the raw IDs, and omit empty strings rather than sending `""` |
| Floodlight audience lists | Conversions sent through the API can't populate Floodlight remarketing lists | Keep the browser tag for any activity used for remarketing |
| Key files with raw newlines (O) | A service account key that had passed through another tool had literal newlines inside `private_key`, so `JSON.parse` failed | Read the fields with a regex, or re-download the key |

## Consent: what you can and can't send

The API has only two consent fields. `adUserData` and `adPersonalization` each take `CONSENT_GRANTED`, `CONSENT_DENIED` or `CONSENT_STATUS_UNSPECIFIED` ([reference](https://developers.google.com/data-manager/api/reference/rest/v1/Consent)). There is no `analytics_storage` or `ad_storage`. The GA4 Measurement Protocol has the same two fields.

- **Granted with personalisation denied** is useful. It covers users who allow measurement but not remarketing.
- **Denied ad user data** passes validation, but Google drops the event during processing with `DENIED_CONSENT`.
- **No anonymous route.** An event with no identifier is rejected, whatever its consent. Consent-mode modelling comes from the Google tag's cookieless pings, not from server uploads. Nothing in the release notes up to v1.9 (November 2026) announces a change.

If a user refuses, don't send the server-side hit. If you want modelled conversions for refusers, run the browser tag in advanced consent mode alongside your server source.

## Checking status from a script

A short Node script reads the status of a batch of request IDs. It mints a token from the service account key and calls `requestStatus:retrieve` for each ID. We kept it next to the key and ran it the morning after each test.

```js
import { readFileSync } from 'node:fs';
import { sign } from 'node:crypto';

const key = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({
  iss: key.client_email, scope: 'https://www.googleapis.com/auth/datamanager',
  aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 600
})}`;
const assertion = `${unsigned}.${sign('RSA-SHA256', Buffer.from(unsigned), key.private_key).toString('base64url')}`;
const { access_token } = await (await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion })
})).json();

for (const id of process.argv.slice(3)) {
  const r = await fetch(`https://datamanager.googleapis.com/v1/requestStatus:retrieve?requestId=${id}`,
    { headers: { Authorization: `Bearer ${access_token}` } });
  console.log(id, r.status, await r.text());
}
```

Run it as `node dm-status.mjs key.json <requestId> <requestId>`. Only a `404` means Google has no record of an ID. Don't filter on the text "not found", because `USER_ID_NOT_FOUND` is a normal processing result.

## Feedback for Google

Data Manager is a real improvement on the patchwork it replaces. A few things would make it easier:

- **A combined sample.** The docs describe one request reaching Ads, Floodlight and GA4, but no official sample shows it.
- **Explain the counting change.** Moving Floodlight from the pixel to the API drops unattributed conversions, and nothing warns you.
- **Say whether click IDs can be combined.** gclid plus dclid works, but no page says so.
- **Settle beta versus GA.** Help pages still call multi-source conversions beta, while the release notes say they've been generally available since February 2026.
- **An analytics-refused path, or a clear no.** Say plainly that server uploads never feed consent-mode modelling.
