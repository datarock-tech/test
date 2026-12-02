/**
 * Web3Forms delivery.
 *
 * The access key is NOT stored in this repository. It is provided at build time through the
 * NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY environment variable (from the WEB3FORMS_ACCESS_KEY GitHub secret
 * in CI, or from an uncommitted .env.local file when developing).
 *
 * On a static site the visitor's browser must send the key to Web3Forms, so it can be seen in the
 * browser's network traffic. Web3Forms keys are designed for this: a key can only deliver messages to
 * the inbox registered with it. The key is added to the request only when an enquiry is sent and is
 * never written into the page HTML, which keeps it away from bots that harvest keys from form markup.
 * See DEPLOYMENT.md for rotating the key and for the optional relay that removes it from the browser.
 */
export const WEB3FORMS_ENDPOINT = process.env.NEXT_PUBLIC_FORM_ENDPOINT || 'https://api.web3forms.com/submit';
export const WEB3FORMS_ACCESS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY ?? '';
/** True when a relay holds the key server-side, so the browser must not send it. */
export const USES_RELAY = Boolean(process.env.NEXT_PUBLIC_FORM_ENDPOINT);
export const FORM_READY = USES_RELAY || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(WEB3FORMS_ACCESS_KEY);
