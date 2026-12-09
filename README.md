# Mechanic Web Toolkit

Unofficial browser tools for [Mechanic.dev](https://mechanic.dev) for Shopify.

_**This toolkit is not made by, endorsed by or affiliated with Lightward, the makers of Mechanic.** The toolkit connects to Mechanic’s undocumented internal API, the same one Mechanic’s own pages use, so a Mechanic update could potentially break it at any time._

[Demo Video](https://www.loom.com/share/7d5191f3cf054706899fbdff585e41e7)

[How to Install ↓](#how-to-install)

## 🧭 Event Navigator

The Event Navigator shows your Mechanic events as a tree beside the event page, allowing you to visualize and navigate between connected events. Every event gets its own event card on the tree, showing a summary of what actions were taken and allowing you to navigate to that specific event in Mechanic.

![The Event Navigator panel open beside a Mechanic event page, showing an order’s chain of events as a tree of cards](images/event-navigator.png)

The Event Navigator also allows you to export your event data as JSON, redacted or unredacted, or as an HTML page with an embedded copy of the Event Navigator.

### Privacy

All data stays inside your browser. The script talks only to Mechanic, using your own Shopify admin session, and caches event data in Tampermonkey’s local storage.

### Using the Event Navigator

Once installed, the script will insert a small compass (🧭) icon at the top right of individual event pages. Clicking the icon will open the Event Navigator panel to the right side of the page. Configuration options are available in the settings menu at the top of the panel, and various tools are available in the canvas toolbar.

## How to Install

The Mechanic Web Toolkit runs as a “userscript” in [Tampermonkey](https://www.tampermonkey.net), a popular browser extension that allows users to customize and enhance the functionality of web pages. Using the toolkit requires installing Tampermonkey first.

**Select your browser below for complete installation instructions:**

<details>
  <summary>Installing in <b>Google Chrome</b></summary>

  1. Install Tampermonkey from the [Chrome Web Store page](https://chromewebstore.google.com/detail/dhdgffkkebhmkfjojejmpbldmpobfkfo).
  2. Allow Tampermonkey to run scripts. Paste this URL into the address bar to open Tampermonkey’s settings page, and turn on **Allow User Scripts**:
      ```
      chrome://extensions/?id=dhdgffkkebhmkfjojejmpbldmpobfkfo
      ```
      ![Screenshot: Allow user scripts switch turned on in Tampermonkey’s Chrome settings](images/chrome-settings-allow-user-scripts.png)

  3. _**Note:**_ If you choose to restrict Tampermonkey access to specific websites, make sure to include `https://ui.mechanic.dev/*` in the list of allowed sites, otherwise the script won’t run:

      ![Screenshot: Site access in Tampermonkey’s Chrome settings set to “On specific sites,” with Mechanic’s URL included](images/chrome-settings-site-access.png)


  4. Click the install button below to load the script in Tampermonkey, then click **Install**:

     [![Install Event Navigator](https://img.shields.io/badge/Install_Event_Navigator-brightgreen?logo=tampermonkey&logoColor=white&labelColor=555)](https://github.com/timdmackey/mechanic-web-toolkit/releases/latest/download/mechanic-event-navigator-install.user.js)

</details>

<details>
  <summary>Installing in <b>Microsoft Edge</b></summary>

  1. Install Tampermonkey from the [Microsoft Edge Add-ons store page](https://microsoftedge.microsoft.com/addons/detail/iikmkjmpaadaobahmlepeloendndfphd).
  2. Allow Tampermonkey to run scripts. Paste this URL into the address bar to open Tampermonkey’s settings page, and turn on **Allow User Scripts**:
      ```
      edge://extensions/?id=iikmkjmpaadaobahmlepeloendndfphd
      ```
      ![Screenshot: Allow user scripts switch turned on in Tampermonkey’s Edge settings](images/edge-settings-allow-user-scripts.png)

  3. _**Note:**_ If you choose to restrict Tampermonkey access to specific websites, make sure to include `https://ui.mechanic.dev/*` in the list of allowed sites, otherwise the script won’t run:

      ![Screenshot: Site access in Tampermonkey’s Edge settings set to “On specific sites,” with Mechanic’s URL included](images/edge-settings-site-access.png)


  4. Click the install button below to load the script in Tampermonkey, then click **Install**:

     [![Install Event Navigator](https://img.shields.io/badge/Install_Event_Navigator-brightgreen?logo=tampermonkey&logoColor=white&labelColor=555)](https://github.com/timdmackey/mechanic-web-toolkit/releases/latest/download/mechanic-event-navigator-install.user.js)

</details>

<details>
  <summary>Installing in <b>Firefox</b></summary>

  1. Install Tampermonkey from the [Firefox Add-ons page](https://addons.mozilla.org/en-US/firefox/addon/tampermonkey/).
  2. Click the install button below to load the script in Tampermonkey, then click **Install**:

     [![Install Event Navigator](https://img.shields.io/badge/Install_Event_Navigator-brightgreen?logo=tampermonkey&logoColor=white&labelColor=555)](https://github.com/timdmackey/mechanic-web-toolkit/releases/latest/download/mechanic-event-navigator-install.user.js)

</details>

<details>
  <summary>Installing in <b>Safari</b></summary>

  1. Install Tampermonkey from the [Apple App Store page](https://apps.apple.com/app/tampermonkey/id6738342400).
  2. Allow Tampermonkey to run scripts:
     1. Open Safari’s settings, choose **Extensions**, and turn on Tampermonkey.
     2. Click the Tampermonkey icon in Safari’s toolbar and choose **Always Allow on Every Website**.
  3. Click the install button below to load the script in Tampermonkey, then click **Install**:

     [![Install Event Navigator](https://img.shields.io/badge/Install_Event_Navigator-brightgreen?logo=tampermonkey&logoColor=white&labelColor=555)](https://github.com/timdmackey/mechanic-web-toolkit/releases/latest/download/mechanic-event-navigator-install.user.js)

</details>

### Updates

Tampermonkey automatically checks for script updates once a day and installs them. To check manually, click the Tampermonkey icon in your browser’s toolbar, click **Utilities**, then click **Check for userscript updates**.

### Uninstalling

**To turn the toolkit script off without deleting it,** click the Tampermonkey icon in your browser’s toolbar and choose **Dashboard** from the menu. In the **Installed Userscripts** tab, turn off the switch in the **Enabled** column for the Event Navigator. Turn the switch back on to re-enable the script.

**To delete the script,** open the **Installed Userscripts** tab in Tampermonkey and click the trash can icon in the Event Navigator’s row, then confirm.

**To remove Tampermonkey itself,** simply uninstall the extension.

## Support

Report problems on the [Issues](https://github.com/timdmackey/mechanic-web-toolkit/issues) page.

## License

[MIT with the Commons Clause](LICENSE): free to use, change and share, but not to sell. The script includes icons from Shopify’s [Polaris](https://github.com/Shopify/polaris), under the Polaris license, which is reproduced in the script.
