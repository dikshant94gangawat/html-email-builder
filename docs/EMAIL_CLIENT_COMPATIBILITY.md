# Email Client Compatibility Notes

This document explains the tradeoffs and decisions made so the builder outputs HTML that works across major email clients (Gmail, Outlook desktop, Yahoo, Apple Mail).

## Structure: Tables Only

- **Decision:** Use `<table>`, `<tr>`, `<td>` for layout. No `<div>`-based layout, flexbox, or CSS Grid.
- **Reason:** Outlook (Windows) uses the Word rendering engine; it does not support flexbox or grid. Many clients strip or ignore external CSS and some `<style>` rules.
- **Tradeoff:** Layout is more verbose and less flexible than modern web layout. We prioritize compatibility.

## Styling: Inline Only

- **Decision:** All visual styling is applied via `style=""` on elements. No reliance on `<style>` in `<head>` for layout or colors.
- **Reason:** Gmail and others strip or move `<style>` content. Inline styles are the most reliably preserved.
- **Tradeoff:** Media queries are only used in a minimal way where supported (e.g. some clients); we do not depend on them for core layout.

## No Unsupported CSS

- **Avoided:** `position` (absolute/fixed), `margin` for spacing (collapse issues), `flex`, `grid`, `float` for layout, `max-width`/`min-width` in critical paths for Outlook.
- **Used:** `padding` for spacing, `border-collapse: collapse`, `width` in pixels or `%`, `background-color`, `color`, `font-size`, `line-height`, `text-align`, `vertical-align`.
- **Reason:** Outlook and older clients ignore or break the avoided properties.

## Buttons

- **Decision:** Buttons are implemented as `<a>` with inline styles (padding, background-color, border-radius). No `<button>`.
- **Reason:** `<button>` styling is inconsistent; `<a>` is universally supported. Border-radius is supported in most modern clients; for Outlook we could add VML fallback later (optional).

## Images

- **Decision:** Images are in `<td>`, with `width` and optional `height` attributes (not only CSS). `style="display:block; max-width:100%; height:auto; border:0;"` for fluid behavior where supported.
- **Reason:** Explicit `width`/`height` help prevent layout shift and improve rendering in Outlook. Block display avoids gaps in some clients.

## Responsive / Mobile

- **Current:** Single desktop-width (600px) layout. Column stacking and media queries can be added later using fluid tables and conditional comments / media queries only where supported.
- **Tradeoff:** We do not rely on media queries for core structure so Outlook and similar clients still get a usable email.

## Conditional Comments (Outlook)

- **Decision:** Optional `<!--[if mso]>` block in `<head>` for Office-specific settings (e.g. PixelsPerInch). Used in generated full HTML.
- **Reason:** Improves Outlook desktop rendering when present; ignored by other clients.

## Summary

When in doubt, **email client compatibility is preferred over modern web practices**. The output is intentionally table-based and inline-styled so it works in Gmail, Outlook (desktop), Yahoo, and Apple Mail.
