# Mechanic Web Toolkit

Unofficial browser tools for [Mechanic](https://mechanic.dev), the Shopify automation platform.

> **Unofficial.** This toolkit is not made by, endorsed by or affiliated with Lightward, the makers of Mechanic. It connects to Mechanic’s undocumented internal API, the same one Mechanic’s own pages use, so a Mechanic update could break it at any time.

## Event Navigator

The Event Navigator shows connected Mechanic events as a tree beside the event page. Every event gets its own event card on the tree, showing a summary of what actions were taken, and allowing you to navigate to that specific event in Mechanic.

The tool also allows you to export the event data as JSON, or as an HTML page with an embedded Event Navigator.

<!-- SCREENSHOT PLACEHOLDER: the panel open on an event page. It must show nothing customer-related. -->

All data stays inside your browser. The navigator talks only to Mechanic, using your own Shopify admin session, and caches event data in Tampermonkey’s storage.

### Install

These steps are for Chrome.

1. Install [Tampermonkey](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo) from the Chrome Web Store.
2. Let Tampermonkey run scripts (required for running userscripts). Paste this address into Chrome’s address bar and turn on **Allow User Scripts**:

   ```
   chrome://extensions/?id=dhdgffkkebhmkfjojejmpbldmpobfkfo
   ```

   Chrome added this switch in version **138**. In older versions of Chrome, turn on **Developer mode** at the top right of **chrome://extensions** instead.
3. Click on this [install link](https://raw.githubusercontent.com/timdmackey/mechanic-web-toolkit/main/event-navigator/mechanic-event-navigator.user.js) to load the script in Tampermonkey, then click **Install**.

### How to Use

Once installed, the script will insert a small compass icon at the top right of individual event pages. Clicking the icon will open the Event Navigator panel to the right side of the page. Configuration options are available in the settings menu at the top of the panel, and various tools are available in the canvas toolbar.

### Updates

Tampermonkey checks for new versions by itself. To check manually, open Tampermonkey’s dashboard and choose **Utilities**, then **Check for userscript updates**.

## Support

Report a problem or suggest something in [Issues](https://github.com/timdmackey/mechanic-web-toolkit/issues).

## License

[MIT with the Commons Clause](LICENSE): free to use, change and share, but not to sell. The script includes icons from Shopify’s [Polaris](https://github.com/Shopify/polaris), under the Polaris license, which is reproduced in the script.
