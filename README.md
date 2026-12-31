# ID Card

A single-page digital ID card: photo and contact details on the front, a QR code and a quote on the back. Plain HTML/CSS/JS with no build step.

- **Edit the details:** change the `CONFIG` block at the top of `script.js`.
- **Change the photo:** replace `assets/photo.jpg` (portrait works best). A PNG with a transparent background is detected and shown in front of a grey arch; a normal photo fills the top of the card.
- **QR code:** opens this page's own URL by default, so scanning the printed or on-screen card opens the live version. Set `CONFIG.qrUrl` to point it somewhere else.
- **Save contact:** downloads a `.vcf` file that phones can import.
- Open with `#back` at the end of the URL to start on the back side.

## Run locally

Double-clicking `index.html` works. Over a local server the QR points at the page itself instead of the website fallback:

```
npx http-server .
```

## Deploy

GitHub Pages: Settings → Pages → Deploy from branch → `main` / root.
