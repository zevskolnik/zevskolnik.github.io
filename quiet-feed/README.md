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

## iPhone

The iPhone version runs in Safari through **Userscripts**, a free, open-source Safari extension. No Mac needed. No app can filter what the Facebook *app* shows, so Facebook moves to Safari, where the filters can run. That's also how apps like Socialite work.

1. **Install Userscripts** from the App Store. Open it once, tap **Set Userscripts Directory**, and pick any folder (for example "Userscripts" in iCloud Drive).
2. **Turn it on in Safari:** Settings → Apps → Safari → Extensions → Userscripts. Turn it on and set **facebook.com** and **reddit.com** to **Allow**.
3. **Add the two scripts.** Open each link in Safari, tap the **aA** (or puzzle) button in the address bar, choose **Userscripts**, then **Install**:
   - Reddit: https://raw.githubusercontent.com/zevskolnik/zevskolnik.github.io/claude/festive-thompson-r9jnlf/quiet-feed/iphone/quiet-feed-reddit.user.js
   - Facebook: https://raw.githubusercontent.com/zevskolnik/zevskolnik.github.io/claude/festive-thompson-r9jnlf/quiet-feed/iphone/quiet-feed-facebook.user.js
4. **Delete the Facebook app** so Facebook links open in Safari instead.
5. **Put Facebook back on your Home Screen:** go to facebook.com in Safari, tap Share → **Add to Home Screen**, and turn **Open as Web App** *off*. Extensions don't run in web apps, so the filters only work if it opens in Safari.

On the iPhone, **Facebook closes at night too** (10 PM to 6 AM), the same as Reddit.

To change settings (hours, which filters are on), open the Userscripts app, tap the script, and edit the lines under "Settings" at the top.

**The strongest fix: Screen Time Downtime.** Scripts are easy to switch off at 11:30 PM. Downtime isn't, if someone else holds the passcode:
1. Settings → Screen Time → **Lock Screen Time Settings**, and have a friend or partner type the passcode so you don't know it.
2. Screen Time → **Downtime** → Scheduled, 10:00 PM to 6:00 AM, with **Block at Downtime** on.
3. Screen Time → **Always Allowed**: keep Phone, Messages, Clock, and anything else you need at night. Leave Safari, Facebook and Reddit off the list.

**Close the gaps (optional):** the scripts only run in Safari. To stop yourself reaching Reddit through another browser or the Reddit app, set Screen Time → **App Limits** on those, or block them under Content & Privacy Restrictions.

## Limits

- On the iPhone, the scripts only run in Safari, not in the Facebook or Reddit apps or in Home Screen web apps.
- Facebook changes its page code often. If ads or suggestions start getting through, the filters to update are in `facebook.js`.
- You can always turn the extension off at `chrome://extensions`. It adds friction; it can't stop you.
