---
title: 'What Microsoft Entra External ID can tell you about sign-in drop-off'
description: 'Microsoft’s custom JavaScript preview makes hosted sign-in pages step-aware. Here’s what those signals can tell you, what the app still needs to measure, and where to be careful.'
pubDate: 'Dec 8 2026'
topic: 'Analytics'
---

![Orange paths pass through a series of glass doorways, with one stopping partway](/images/entra-external-id-hero.webp)

Someone clicks **Sign in**. A few seconds later, some people are back in your app and some are gone. Your analytics show both ends of that handover, but the useful question is usually in the middle. Did people leave at the first screen, get stuck on a verification code, or give up when asked for more profile details?

Microsoft is opening up that middle stretch in **Microsoft Entra External ID**, its customer identity platform. The public preview, scheduled for 7 December 2026, adds custom HTML and JavaScript to Microsoft-hosted sign-in and sign-up pages in **external tenants**. These pages already had branding options such as colours, logos and CSS. Now the page around the sign-in box can react to the step a customer is on. The older Azure AD B2C offered page scripting and stopped being available to new customers in May 2025. [Microsoft’s preview announcement](https://techcommunity.microsoft.com/blog/microsoft-entra-blog/whats-new-in-microsoft-entra-december-2026/4556459) · [Azure AD B2C FAQ](https://learn.microsoft.com/en-us/azure/active-directory-b2c/faq)

## The screen is a clue. The app has the result.

The event that catches an analytics team’s eye is `sisuBox:scenariochange`. It exposes a read-only `activeAction` that describes the view on screen. `discover` is the point where Microsoft identifies the account, `challenge` and `verify` cover parts of a verification flow, and `enroll`, `collectAttributes` and `consent` describe other views a customer might see. The order depends on the flow, and Microsoft can send another notification while the same view is still on screen. [Microsoft’s event reference](https://learn.microsoft.com/en-us/entra/external-id/custom-html-javascript#respond-to-supported-sign-in-ui-events)

![Illustrative Fieldnote sign-in page with a branded panel and an email sign-in box below a three-step progress indicator](/images/entra-external-id-sign-in-example.webp)

*Illustrative mock-up of a branded page around the hosted sign-in box. [See Microsoft’s Contoso example](https://learn.microsoft.com/en-us/entra/external-id/customization-overview#custom-html-and-javascript).*

Imagine a sign-up funnel where most people reach verification but far fewer reach the profile screen. That would give you a place to investigate. The counts alone couldn’t tell you whether codes arrived late, people switched sign-in methods, or some customers followed a shorter route. The last screen someone saw gives you a place to look for friction.

There’s a catch for tagging teams. Microsoft documents `sisuBox:scenariochange` for guidance, progress and accessibility content on the page. Its guidance limits the event to those uses, so **check with Microsoft before sending it to an analytics platform**. The second event, `sisuBox:actionprocessing`, is a coarse busy signal for things like loading indicators. Its timing and ordering can vary. Keep it out of latency reporting and never treat `actionProcessing=false` as a sign-in result. [Microsoft’s event usage guidance](https://learn.microsoft.com/en-us/entra/external-id/custom-html-javascript#event-dos-and-donts)

You can measure the two ends of the journey today. Record the start in your app before redirecting to Entra. On return, record success only after your app has validated the response and established the session. If the app receives an explicit failure, record that separately. Someone who never returns belongs in the drop-off count, where the outcome remains unknown. Keep credentials, one-time codes, tokens and everything people type out of analytics. Leave Microsoft’s controls alone, including their click handlers and submission behaviour. [Microsoft’s custom HTML boundaries](https://learn.microsoft.com/en-us/entra/external-id/custom-html-javascript)

## How to try the preview

Start with a test external tenant, the preview enabled, and the modern Fluent experience. Enabling the preview affects authentication across the tenant even when a branding theme is assigned to one application. Configure a **custom domain** for the test app, download Microsoft’s HTML template from the branding theme’s **Custom HTML** settings, and keep exactly one empty `<div id="sisuBox"></div>` for the Microsoft-rendered controls. Upload and apply the template. Run the flow on the custom domain before adding any script. [Preview scope](https://learn.microsoft.com/en-us/entra/external-id/customization-overview#availability-and-scope) · [Template and testing instructions](https://learn.microsoft.com/en-us/entra/external-id/custom-html-javascript#configure-custom-html-in-the-admin-center)

For a first experiment, use a small script to show a line of guidance when someone reaches verification. Load it from an organisation-controlled public HTTPS host that the page’s security policy permits. Handle only `schemaVersion === 1` and documented action values, and make repeated notifications harmless. Check that people can still sign in on mobile and with a keyboard, including when the script is blocked. Avoid relying on internal class names or undocumented page structure. Your team is responsible for securing the custom domain and every resource loaded on the page. [Microsoft’s script and event guidance](https://learn.microsoft.com/en-us/entra/external-id/custom-html-javascript)

If you’re evaluating Google Tag Manager or Adobe Tags (Launch), test the exact script and its downstream requests in the preview tenant. Don’t assume a CDN will load, a tag will fire, or loading it means the use is supported. The preview docs don’t spell out a tag-manager compatibility matrix or feature-specific pricing. Review your consent requirements before collecting analytics, and make sure any consent controls leave the sign-in box usable. [Microsoft’s prerequisites](https://learn.microsoft.com/en-us/entra/external-id/custom-html-javascript#prerequisites) · [ICO guidance on storage and access technologies](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/)

For now, the preview gives you a practical way to help customers through the steps where they might get stuck. It also shows what a more detailed funnel could look like if Microsoft confirms support for measurement. Your app already knows when a sign-in has completed. Start by making that number trustworthy.
