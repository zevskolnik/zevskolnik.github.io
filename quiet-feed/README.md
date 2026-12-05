# Quiet Feed

A personal browser extension (Chrome, Edge, Brave, Arc, Firefox) that:

- **Blocks Reddit from 10 PM to 6 AM.** Any Reddit tab, including one left open from earlier, switches to a "closed for the night" screen. You can't change the Reddit settings while the block is on.
- **Strips Facebook down to friends.**
  - Home opens the **Friends** feed (`facebook.com/?filter=friends&sk=h_chr`), which shows friends' posts in time order.
  - **Reels** links are hidden and Reel pages are blocked.
  - **Sponsored** posts and the ads in the right column are hidden.
  - **Suggested** posts are hidden: "Suggested for you", "People you may know", and posts with Follow or Join buttons (accounts you're not connected to).
  - Optional: hide posts from groups you're in.

Change any of this from the toolbar icon.

## Install

**Chrome / Edge / Brave / Arc**
1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and choose this `quiet-feed` folder.
3. Pin the moon icon if you want quick access to settings.

**Firefox**
1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on** and choose `manifest.json`. Firefox removes temporary add-ons when it restarts. To keep it installed, sign it as an unlisted add-on at addons.mozilla.org.

## Limits

- It only works in a desktop browser. It can't reach the Facebook or Reddit phone apps. On your phone, use Screen Time (iPhone) or Digital Wellbeing (Android) to limit the apps.
- Facebook changes its page code often. If ads or suggestions start getting through, the filters to update are in `facebook.js`.
- You can always turn the extension off at `chrome://extensions`. It adds friction; it can't stop you.
