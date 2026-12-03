# Shopify OS 2.0 Liquid, Google Merchant Center Schema & Mobile CWV

## Theme & Layout Safety
- Never lock mobile pinch-to-zoom (`user-scalable=no` or `maximum-scale=1`) — violates WCAG 2.2 AA & EU EAA.
- Prevent horizontal overflow on `360px`–`390px` viewports with `overflow-x: clip` (never `overflow: hidden` on ancestors of `position: sticky` elements).
- Above-the-fold hero product/banner `<img>` MUST use `loading="eager"` and `fetchpriority="high"`; never lazy-load the LCP element.
- Always render valid `<html lang="{{ request.locale.iso_code }}">`, visible `:focus-visible` outlines, and descriptive `alt` text on product imagery.

## Google Merchant Center JSON-LD Integrity
- Emit ONE authoritative `Product` / `ProductGroup` JSON-LD block per PDP; eliminate duplicate app-injected Product blocks that cause `price_mismatch` disapprovals.
- Format prices from `variant.price | money_without_currency` carefully for decimal locales (ensure `.` decimal separator, no currency symbols inside `price`).
- Always include `priceCurrency`, `availability`, `OfferShippingDetails`, and `MerchantReturnPolicy` matching the store's live Shipping & Refund policies.
- Gate inventory writes with `inventoryPolicy: DENY` and safe stock ceilings on dropshipped SKUs to prevent overselling.
