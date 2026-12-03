// ==UserScript==
// @name         Mechanic Event Navigator
// @namespace    https://github.com/timdmackey
// @version      0.24.0
// @description  Shows a Mechanic event's whole chain as a tree beside the event page, with caching and export.
// @match        https://ui.mechanic.dev/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=mechanic.dev
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        unsafeWindow
// @run-at       document-idle
// @author       Tim Mackey @timdmackey
// @license      MIT with Commons Clause
// @homepageURL  https://github.com/timdmackey/mechanic-web-toolkit
// @supportURL   https://github.com/timdmackey/mechanic-web-toolkit/issues
// @updateURL    https://raw.githubusercontent.com/timdmackey/mechanic-web-toolkit/main/event-navigator/mechanic-event-navigator.user.js
// @downloadURL  https://raw.githubusercontent.com/timdmackey/mechanic-web-toolkit/main/event-navigator/mechanic-event-navigator.user.js
// ==/UserScript==

// ---------- drawing code, shared with the HTML export and the designer ----------
// The export embeds these functions with toString(), so each uses only its arguments, ICONS and the others here.
// Everything this script adds to a page is named with the Mechanic Toolkit's prefix: mtk- for classes,
// data-mtk- for attributes and --mtk- for custom properties.

// Polaris icons, and others drawn to match: centered, straight, focus, result, log, move, zoomIn, data and alert,
// the last four stored as the outlines of strokes 1.5 units wide. Fit is made from Polaris shapes
// Polaris's license:
//
// Copyright (c) 2017-present Shopify Inc.
//
// Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
//
// The rights granted above may only be exercised to develop and distribute applications that integrate or interoperate with Shopify software or services, and in the case of external, stand-alone applications that do not embed directly inside Shopify, the rights granted above may only be exercised to develop and distribute applications that are dissimilar and visually distinct from Shopify products and services (including the internal administration page of a Shopify merchant store), as determined by Shopify in its sole discretion.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
// each path: its outline, and its fill rule where it has one
const ICONS = {
  pin: [['M6.5 14.5h2.35l.408 2.856a.75.75 0 0 0 1.485 0l.407-2.856h2.35a2 2 0 0 0 2-2v-.5a2 2 0 0 0-1.944-2l-.609-2.738a2 2 0 0 0 1.053-1.762v-.5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v.5a2 2 0 0 0 1.053 1.762l-.609 2.739a2 2 0 0 0-1.944 1.999v.5a2 2 0 0 0 2 2Zm1.481-4.5h1.269a.75.75 0 0 1 0 1.5h-2.5v-.007l-.265.007a.5.5 0 0 0-.485.5v.5a.5.5 0 0 0 .5.5h7a.5.5 0 0 0 .5-.5v-.5a.5.5 0 0 0-.485-.5l-1.17-.032-1.108-4.988.999-.539a.5.5 0 0 0 .264-.441v-.5a.5.5 0 0 0-.5-.5h-4a.5.5 0 0 0-.5.5v.5a.5.5 0 0 0 .264.441l1 .539-.783 3.52Z', 'evenodd']],
  swap: [['M13.324 3.5h.852c.258 0 .494 0 .692.016.213.018.446.057.676.175.33.168.598.435.765.765.118.23.157.463.175.676.016.198.016.434.016.692v.852c0 .258 0 .494-.016.692a1.775 1.775 0 0 1-.175.676 1.75 1.75 0 0 1-.765.765 1.77 1.77 0 0 1-.676.175c-.198.016-.434.016-.692.016h-.852c-.258 0-.494 0-.692-.016a1.774 1.774 0 0 1-.676-.175 1.75 1.75 0 0 1-.765-.765 1.775 1.775 0 0 1-.175-.676c-.016-.198-.016-.434-.016-.692v-.852c0-.258 0-.494.016-.692a1.77 1.77 0 0 1 .175-.676 1.75 1.75 0 0 1 .764-.765c.23-.118.464-.157.677-.175.198-.016.434-.016.692-.016Zm-.693 1.53h.001Zm.002-.001a.626.626 0 0 1 .121-.018c.13-.01.304-.011.596-.011h.8c.292 0 .467 0 .596.011a.626.626 0 0 1 .12.018.25.25 0 0 1 .105.104.638.638 0 0 1 .018.121c.01.13.011.304.011.596v.8c0 .292 0 .467-.011.596a.638.638 0 0 1-.018.12.25.25 0 0 1-.104.105.626.626 0 0 1-.121.018c-.13.01-.304.011-.596.011h-.8c-.292 0-.467 0-.596-.011a.626.626 0 0 1-.12-.018.25.25 0 0 1-.105-.104.638.638 0 0 1-.018-.121 8.374 8.374 0 0 1-.011-.596v-.8c0-.292 0-.467.011-.596a.638.638 0 0 1 .018-.12.25.25 0 0 1 .104-.105Zm-.103.102v.001Zm0 2.238v-.001Zm.1.101h.002Zm2.24 0h-.002Zm.1-.1v-.002Zm0-2.24v.002Zm-.102-.1h.001Z', 'evenodd'], ['M6.676 16.5h-.852c-.258 0-.494 0-.692-.016a1.775 1.775 0 0 1-.676-.175 1.75 1.75 0 0 1-.765-.765 1.774 1.774 0 0 1-.175-.676c-.016-.198-.016-.434-.016-.692v-.852c0-.258 0-.494.016-.692a1.77 1.77 0 0 1 .175-.676 1.75 1.75 0 0 1 .765-.765c.23-.118.463-.158.676-.175.198-.016.434-.016.692-.016h.852c.258 0 .494 0 .692.016.213.018.446.057.676.175.33.167.597.435.765.764.118.23.157.464.175.677.016.198.016.434.016.692v.852c0 .258 0 .494-.016.692a1.774 1.774 0 0 1-.175.676 1.75 1.75 0 0 1-.765.765 1.77 1.77 0 0 1-.676.175c-.198.016-.434.016-.692.016Zm.693-1.53h-.001Zm-.002.001a.638.638 0 0 1-.121.018c-.13.01-.304.011-.596.011h-.8c-.292 0-.467 0-.596-.011a.638.638 0 0 1-.12-.018.25.25 0 0 1-.105-.104.626.626 0 0 1-.018-.121 8.337 8.337 0 0 1-.011-.596v-.8c0-.292 0-.467.011-.596a.626.626 0 0 1 .018-.12.25.25 0 0 1 .104-.105.638.638 0 0 1 .121-.018c.13-.01.304-.011.596-.011h.8c.292 0 .467 0 .596.011a.638.638 0 0 1 .12.018.25.25 0 0 1 .105.104.626.626 0 0 1 .018.121c.01.13.011.304.011.596v.8c0 .292 0 .467-.011.596a.626.626 0 0 1-.018.12.25.25 0 0 1-.104.105Zm.103-.102v-.001Zm0-2.238v.001Zm-.1-.101h-.002Zm-2.24 0h.002Zm-.1.1v.002Zm0 2.24v-.002Zm.102.1h-.001Z', 'evenodd'], ['M6.97 4.53a.75.75 0 1 1 1.06-1.06l1.995 1.994a.758.758 0 0 1 .225.536v.007a.75.75 0 0 1-.22.523l-2 2a.75.75 0 0 1-1.06-1.06l.72-.72h-.24c-.572 0-.957 0-1.253.025-.287.023-.424.065-.514.111a1.25 1.25 0 0 0-.547.547c-.046.09-.088.227-.111.514-.024.296-.025.68-.025 1.253v.3a.75.75 0 0 1-1.5 0v-.33c0-.535 0-.98.03-1.345.03-.38.098-.736.27-1.073a2.75 2.75 0 0 1 1.202-1.202c.337-.172.693-.24 1.073-.27.365-.03.81-.03 1.345-.03h.27l-.72-.72Z'], ['M13.803 13.225c-.296.024-.68.025-1.253.025h-.24l.72-.72a.75.75 0 0 0-1.06-1.06l-2 2a.748.748 0 0 0 .005 1.066l1.995 1.994a.75.75 0 1 0 1.06-1.06l-.72-.72h.27c.535 0 .98 0 1.345-.03.38-.03.736-.098 1.073-.27a2.751 2.751 0 0 0 1.202-1.201c.172-.338.24-.694.27-1.074.03-.365.03-.81.03-1.345v-.33a.75.75 0 0 0-1.5 0v.3c0 .572 0 .957-.025 1.252-.023.288-.065.425-.111.516a1.25 1.25 0 0 1-.546.546c-.091.046-.228.088-.515.111Z']],
  action: [['M12.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm-1.5 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z', 'evenodd'], ['M9.377 2.5c-.926 0-1.676.75-1.676 1.676v.688c0 .056-.043.17-.198.251-.153.08-.303.168-.448.262-.147.097-.268.076-.318.048l-.6-.346a1.676 1.676 0 0 0-2.29.613l-.622 1.08a1.676 1.676 0 0 0 .613 2.289l.648.374c.048.028.124.12.119.29a5.484 5.484 0 0 0 .005.465c.009.175-.07.27-.119.299l-.653.377a1.676 1.676 0 0 0-.613 2.29l.623 1.08a1.676 1.676 0 0 0 2.29.613l.7-.405c.048-.028.166-.048.312.043.115.071.233.139.353.202.155.08.198.195.198.251v.811c0 .926.75 1.676 1.676 1.676h1.246c.926 0 1.676-.75 1.676-1.676v-.81c0-.057.042-.171.197-.252.121-.063.239-.13.354-.202.146-.091.264-.07.312-.043l.7.405a1.676 1.676 0 0 0 2.29-.614l.623-1.08a1.676 1.676 0 0 0-.613-2.289l-.653-.377c-.05-.029-.128-.123-.119-.3a5.494 5.494 0 0 0 .005-.463c-.005-.171.07-.263.12-.291l.647-.374a1.676 1.676 0 0 0 .613-2.29l-.623-1.079a1.676 1.676 0 0 0-2.29-.613l-.6.346c-.049.028-.17.048-.318-.048a5.4 5.4 0 0 0-.448-.262c-.155-.081-.197-.195-.197-.251v-.688c0-.926-.75-1.676-1.676-1.676h-1.246Zm-.176 1.676c0-.097.078-.176.176-.176h1.246c.097 0 .176.079.176.176v.688c0 .728.462 1.298 1.003 1.58.11.058.219.122.323.19.517.337 1.25.458 1.888.09l.6-.346a.176.176 0 0 1 .24.064l.623 1.08a.176.176 0 0 1-.064.24l-.648.374c-.623.36-.888 1.034-.868 1.638a4.184 4.184 0 0 1-.004.337c-.032.615.23 1.31.867 1.677l.653.377a.176.176 0 0 1 .064.24l-.623 1.08a.176.176 0 0 1-.24.065l-.701-.405c-.624-.36-1.341-.251-1.855.069a3.91 3.91 0 0 1-.255.145c-.54.283-1.003.853-1.003 1.581v.811a.176.176 0 0 1-.176.176h-1.246a.176.176 0 0 1-.176-.176v-.81c0-.73-.462-1.3-1.003-1.582a3.873 3.873 0 0 1-.255-.146c-.514-.32-1.23-.428-1.855-.068l-.7.405a.176.176 0 0 1-.241-.065l-.623-1.08a.176.176 0 0 1 .064-.24l.653-.377c.637-.368.899-1.062.867-1.677a3.97 3.97 0 0 1-.004-.337c.02-.604-.245-1.278-.868-1.638l-.648-.374a.176.176 0 0 1-.064-.24l.623-1.08a.176.176 0 0 1 .24-.064l.6.346c.638.368 1.37.247 1.888-.09a3.85 3.85 0 0 1 .323-.19c.54-.282 1.003-.852 1.003-1.58v-.688Z', 'evenodd']],
  result: [['M12.28 8.72l3.25 3.25a.75.75 0 0 1 0 1.06l-3.25 3.25a.75.75 0 0 1-1.06-1.06l1.97-1.97h-5.19a3.75 3.75 0 0 1-3.75-3.75v-5.25a.75.75 0 0 1 1.5 0v5.25a2.25 2.25 0 0 0 2.25 2.25h5.19l-1.97-1.97a.75.75 0 0 1 1.06-1.06Z', 'evenodd']],
  clock: [['M10.75 6a.75.75 0 0 0-1.5 0v4c0 .199.079.39.22.53l2 2a.75.75 0 1 0 1.06-1.06l-1.78-1.78v-3.69Z'], ['M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-1.5 0a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0Z', 'evenodd']],
  log: [['M6.75 3h6.5a2.75 2.75 0 0 1 2.75 2.75v8.5a2.75 2.75 0 0 1-2.75 2.75h-6.5a2.75 2.75 0 0 1-2.75-2.75v-8.5a2.75 2.75 0 0 1 2.75-2.75Zm0 1.5c-.69 0-1.25.56-1.25 1.25v8.5c0 .69.56 1.25 1.25 1.25h6.5c.69 0 1.25-.56 1.25-1.25v-8.5c0-.69-.56-1.25-1.25-1.25h-6.5Z', 'evenodd'], ['M7 7.75a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1-.75-.75Z'], ['M7 10.75a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1-.75-.75Z']],
  replay: [['M11.53 3.47a.75.75 0 1 0-1.06 1.06l1.72 1.72h-2.69a5 5 0 0 0 0 10h.5a4.75 4.75 0 0 0 4.75-4.75.75.75 0 0 0-1.5 0 3.25 3.25 0 0 1-3.25 3.25h-.5a3.5 3.5 0 1 1 0-7h2.69l-1.72 1.72a.75.75 0 1 0 1.06 1.06l3-3a.75.75 0 0 0 0-1.06l-3-3Z']],
  shown: [['M13 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm-1.5 0a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z', 'evenodd'], ['M10 4c-2.476 0-4.348 1.23-5.577 2.532a9.266 9.266 0 0 0-1.4 1.922 5.98 5.98 0 0 0-.37.818c-.082.227-.153.488-.153.728s.071.501.152.728c.088.246.213.524.371.818.317.587.784 1.27 1.4 1.922 1.229 1.302 3.1 2.532 5.577 2.532 2.476 0 4.348-1.23 5.577-2.532a9.265 9.265 0 0 0 1.4-1.922 5.98 5.98 0 0 0 .37-.818c.082-.227.153-.488.153-.728s-.071-.501-.152-.728a5.984 5.984 0 0 0-.371-.818 9.269 9.269 0 0 0-1.4-1.922c-1.229-1.302-3.1-2.532-5.577-2.532Zm-5.999 6.002v-.004c.004-.02.017-.09.064-.223a4.5 4.5 0 0 1 .278-.608 7.768 7.768 0 0 1 1.17-1.605c1.042-1.104 2.545-2.062 4.487-2.062 1.942 0 3.445.958 4.486 2.062a7.77 7.77 0 0 1 1.17 1.605c.13.24.221.447.279.608.047.132.06.203.064.223v.004c-.004.02-.017.09-.064.223a4.503 4.503 0 0 1-.278.608 7.768 7.768 0 0 1-1.17 1.605c-1.042 1.104-2.545 2.062-4.487 2.062-1.942 0-3.445-.958-4.486-2.062a7.766 7.766 0 0 1-1.17-1.605 4.5 4.5 0 0 1-.279-.608c-.047-.132-.06-.203-.064-.223Z', 'evenodd']],
  hidden: [['M11.977 4.751a7.598 7.598 0 0 0-1.977-.251c-2.444 0-4.196 1.045-5.325 2.233a7.188 7.188 0 0 0-1.243 1.773c-.26.532-.432 1.076-.432 1.494 0 .418.171.962.432 1.493.172.354.4.734.687 1.116l1.074-1.074a5.388 5.388 0 0 1-.414-.7c-.221-.453-.279-.753-.279-.835 0-.082.058-.382.279-.835a5.71 5.71 0 0 1 .983-1.398c.89-.937 2.264-1.767 4.238-1.767.24 0 .471.012.693.036l1.284-1.285Z'], ['M4.25 14.6a.75.75 0 0 0 1.067 1.053l1.062-1.061c.975.543 2.177.908 3.621.908 2.45 0 4.142-1.05 5.24-2.242 1.078-1.17 1.588-2.476 1.738-3.076a.749.749 0 0 0 0-.364c-.15-.6-.66-1.906-1.738-3.076a7.245 7.245 0 0 0-.51-.502l.923-.923a.75.75 0 0 0-1.053-1.068l-.008.008-10.335 10.336-.008.007Zm5.75-.6c-.978 0-1.809-.204-2.506-.523l1.108-1.109a2.75 2.75 0 0 0 3.766-3.766l1.3-1.299c.169.147.325.3.469.455a6.387 6.387 0 0 1 1.332 2.242 6.387 6.387 0 0 1-1.332 2.242c-.86.933-2.17 1.758-4.137 1.758Zm0-2.75c-.087 0-.172-.01-.254-.026l1.478-1.478a1.25 1.25 0 0 1-1.224 1.504Z', 'evenodd']],
  centered: [['M8.45 3h3.1a1.2 1.2 0 0 1 1.2 1.2v1.6a1.2 1.2 0 0 1 -1.2 1.2h-3.1a1.2 1.2 0 0 1 -1.2 -1.2v-1.6a1.2 1.2 0 0 1 1.2 -1.2ZM9 4.5h2a0.25 0.25 0 0 1 0.25 0.25v0.5a0.25 0.25 0 0 1 -0.25 0.25h-2a0.25 0.25 0 0 1 -0.25 -0.25v-0.5a0.25 0.25 0 0 1 0.25 -0.25Z', 'evenodd'], ['M8.45 8h3.1a1.2 1.2 0 0 1 1.2 1.2v1.6a1.2 1.2 0 0 1 -1.2 1.2h-3.1a1.2 1.2 0 0 1 -1.2 -1.2v-1.6a1.2 1.2 0 0 1 1.2 -1.2ZM9 9.5h2a0.25 0.25 0 0 1 0.25 0.25v0.5a0.25 0.25 0 0 1 -0.25 0.25h-2a0.25 0.25 0 0 1 -0.25 -0.25v-0.5a0.25 0.25 0 0 1 0.25 -0.25Z', 'evenodd'], ['M4.2 13h3.1a1.2 1.2 0 0 1 1.2 1.2v1.6a1.2 1.2 0 0 1 -1.2 1.2h-3.1a1.2 1.2 0 0 1 -1.2 -1.2v-1.6a1.2 1.2 0 0 1 1.2 -1.2ZM4.75 14.5h2a0.25 0.25 0 0 1 0.25 0.25v0.5a0.25 0.25 0 0 1 -0.25 0.25h-2a0.25 0.25 0 0 1 -0.25 -0.25v-0.5a0.25 0.25 0 0 1 0.25 -0.25Z', 'evenodd'], ['M12.7 13h3.1a1.2 1.2 0 0 1 1.2 1.2v1.6a1.2 1.2 0 0 1 -1.2 1.2h-3.1a1.2 1.2 0 0 1 -1.2 -1.2v-1.6a1.2 1.2 0 0 1 1.2 -1.2ZM13.25 14.5h2a0.25 0.25 0 0 1 0.25 0.25v0.5a0.25 0.25 0 0 1 -0.25 0.25h-2a0.25 0.25 0 0 1 -0.25 -0.25v-0.5a0.25 0.25 0 0 1 0.25 -0.25Z', 'evenodd'], ['M9.25 7h1.5v1h-1.5ZM7.25 9.25H7a2 2 0 0 0-2 2V13h1.5v-1.75a.5.5 0 0 1 .5-.5h.25ZM12.75 9.25H13a2 2 0 0 1 2 2V13h-1.5v-1.75a.5.5 0 0 0-.5-.5h-.25Z']],
  straight: [['M4.2 3h3.1a1.2 1.2 0 0 1 1.2 1.2v1.6a1.2 1.2 0 0 1 -1.2 1.2h-3.1a1.2 1.2 0 0 1 -1.2 -1.2v-1.6a1.2 1.2 0 0 1 1.2 -1.2ZM4.75 4.5h2a0.25 0.25 0 0 1 0.25 0.25v0.5a0.25 0.25 0 0 1 -0.25 0.25h-2a0.25 0.25 0 0 1 -0.25 -0.25v-0.5a0.25 0.25 0 0 1 0.25 -0.25Z', 'evenodd'], ['M4.2 8h3.1a1.2 1.2 0 0 1 1.2 1.2v1.6a1.2 1.2 0 0 1 -1.2 1.2h-3.1a1.2 1.2 0 0 1 -1.2 -1.2v-1.6a1.2 1.2 0 0 1 1.2 -1.2ZM4.75 9.5h2a0.25 0.25 0 0 1 0.25 0.25v0.5a0.25 0.25 0 0 1 -0.25 0.25h-2a0.25 0.25 0 0 1 -0.25 -0.25v-0.5a0.25 0.25 0 0 1 0.25 -0.25Z', 'evenodd'], ['M4.2 13h3.1a1.2 1.2 0 0 1 1.2 1.2v1.6a1.2 1.2 0 0 1 -1.2 1.2h-3.1a1.2 1.2 0 0 1 -1.2 -1.2v-1.6a1.2 1.2 0 0 1 1.2 -1.2ZM4.75 14.5h2a0.25 0.25 0 0 1 0.25 0.25v0.5a0.25 0.25 0 0 1 -0.25 0.25h-2a0.25 0.25 0 0 1 -0.25 -0.25v-0.5a0.25 0.25 0 0 1 0.25 -0.25Z', 'evenodd'], ['M12.7 13h3.1a1.2 1.2 0 0 1 1.2 1.2v1.6a1.2 1.2 0 0 1 -1.2 1.2h-3.1a1.2 1.2 0 0 1 -1.2 -1.2v-1.6a1.2 1.2 0 0 1 1.2 -1.2ZM13.25 14.5h2a0.25 0.25 0 0 1 0.25 0.25v0.5a0.25 0.25 0 0 1 -0.25 0.25h-2a0.25 0.25 0 0 1 -0.25 -0.25v-0.5a0.25 0.25 0 0 1 0.25 -0.25Z', 'evenodd'], ['M5 7h1.5v1h-1.5ZM5 12h1.5v1h-1.5ZM8.5 9.25H13a2 2 0 0 1 2 2V13h-1.5v-1.75a.5.5 0 0 0-.5-.5H8.5Z']],
  adjust: [['M9.095 6.25a3.001 3.001 0 0 1 5.81 0h1.345a.75.75 0 0 1 0 1.5h-1.345a3.001 3.001 0 0 1-5.81 0h-5.345a.75.75 0 0 1 0-1.5h5.345Zm1.405.75a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0Z', 'evenodd'], ['M8 16a3.001 3.001 0 0 0 2.905-2.25h5.345a.75.75 0 0 0 0-1.5h-5.345a3.001 3.001 0 0 0-5.81 0h-1.345a.75.75 0 0 0 0 1.5h1.345a3.001 3.001 0 0 0 2.905 2.25Zm1.5-3a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z', 'evenodd']],
  export: [['M5.5 5.75c0-.69.56-1.25 1.25-1.25h2.75v3.25c0 .966.784 1.75 1.75 1.75h3.25v.75a.75.75 0 0 0 1.5 0v-1.5a.75.75 0 0 0-.22-.53l-5-5a.75.75 0 0 0-.53-.22h-3.5a2.75 2.75 0 0 0-2.75 2.75v8.5a2.75 2.75 0 0 0 2.75 2.75h3.25a.75.75 0 0 0 0-1.5h-3.25c-.69 0-1.25-.56-1.25-1.25v-8.5Zm7.94 2.25-2.44-2.44v2.19c0 .138.112.25.25.25h2.19Z', 'evenodd'], ['M15 12.5a.75.75 0 0 0-1.5 0v2.94l-.72-.72a.75.75 0 1 0-1.06 1.06l2 2a.75.75 0 0 0 1.06 0l2-2a.75.75 0 1 0-1.06-1.06l-.72.72v-2.94Z']],
  close: [['M13.97 15.03a.75.75 0 1 0 1.06-1.06l-3.97-3.97 3.97-3.97a.75.75 0 0 0-1.06-1.06l-3.97 3.97-3.97-3.97a.75.75 0 0 0-1.06 1.06l3.97 3.97-3.97 3.97a.75.75 0 1 0 1.06 1.06l3.97-3.97 3.97 3.97Z']],
  expand: [['M12.75 3.5a.75.75 0 0 0 0 1.5h1.19l-3.22 3.22a.75.75 0 0 0 1.06 1.06l3.22-3.22v1.19a.75.75 0 0 0 1.5 0v-3a.75.75 0 0 0-.75-.75h-3Z'], ['M7.25 16.5a.75.75 0 0 0 0-1.5h-1.19l3.22-3.22a.75.75 0 1 0-1.06-1.06l-3.22 3.22v-1.19a.75.75 0 0 0-1.5 0v3c0 .414.336.75.75.75h3Z']],
  collapse: [['M13.75 9.5a.75.75 0 0 0 0-1.5h-.69l3.22-3.22a.75.75 0 0 0-1.06-1.06l-3.22 3.22v-.69a.75.75 0 0 0-1.5 0v2.5c0 .414.336.75.75.75h2.5Z'], ['M6.25 10.5a.75.75 0 0 0 0 1.5h.69l-3.22 3.22a.75.75 0 1 0 1.06 1.06l3.22-3.22v.69a.75.75 0 0 0 1.5 0v-2.5a.75.75 0 0 0-.75-.75h-2.5Z']],
  focus: [['M10 4.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Zm0 1.5a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z', 'evenodd'], ['M10 8.25a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5Z'], ['M9.25 2.75a.75.75 0 0 1 1.5 0v2.25h-1.5Z'], ['M9.25 15h1.5v2.25a.75.75 0 0 1-1.5 0Z'], ['M2.75 9.25h2.25v1.5h-2.25a.75.75 0 0 1 0-1.5Z'], ['M15 9.25h2.25a.75.75 0 0 1 0 1.5h-2.25Z']],
  fit: [['M4.5 5.25a.75.75 0 0 1 .75-.75h1a.75.75 0 1 0 0-1.5h-1a2.25 2.25 0 0 0-2.25 2.25v1a.75.75 0 0 0 1.5 0v-1Z'], ['M4.5 14.76c0 .414.336.75.75.75h1a.75.75 0 0 1 0 1.5h-1a2.25 2.25 0 0 1-2.25-2.25v-1a.75.75 0 0 1 1.5 0v1Z'], ['M14.75 4.5a.75.75 0 0 1 .75.75v1a.75.75 0 0 0 1.5 0v-1a2.25 2.25 0 0 0-2.25-2.25h-1a.75.75 0 0 0 0 1.5h1Z'], ['M15.5 14.76a.75.75 0 0 1-.75.75h-1a.75.75 0 0 0 0 1.5h1a2.25 2.25 0 0 0 2.25-2.25v-1a.75.75 0 0 0-1.5 0v1Z'], ['M8.25 6.25h3.5a2 2 0 0 1 2 2v3.5a2 2 0 0 1-2 2h-3.5a2 2 0 0 1-2-2v-3.5a2 2 0 0 1 2-2ZM8.25 7.75a.5.5 0 0 0-.5.5v3.5a.5.5 0 0 0 .5.5h3.5a.5.5 0 0 0 .5-.5v-3.5a.5.5 0 0 0-.5-.5h-3.5Z', 'evenodd']],
  tick: [['M15.78 5.97a.75.75 0 0 1 0 1.06l-6.5 6.5a.75.75 0 0 1-1.06 0l-3.25-3.25a.75.75 0 1 1 1.06-1.06l2.72 2.72 5.97-5.97a.75.75 0 0 1 1.06 0Z']],
  checkCircle: [['M13.28 9.03a.75.75 0 0 0-1.06-1.06l-2.97 2.97-1.22-1.22a.75.75 0 0 0-1.06 1.06l1.75 1.75a.75.75 0 0 0 1.06 0l3.5-3.5Z'], ['M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-1.5 0a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0Z', 'evenodd']],
  move: [['M10.75 3.5L10.75 16.5A0.75 0.75 0 0 1 9.25 16.5L9.25 3.5A0.75 0.75 0 0 1 10.75 3.5Z'], ['M3.5 9.25L16.5 9.25A0.75 0.75 0 0 1 16.5 10.75L3.5 10.75A0.75 0.75 0 0 1 3.5 9.25Z'], ['M7.47 4.97L9.47 2.97A0.75 0.75 0 0 1 10.53 4.03L8.53 6.03A0.75 0.75 0 0 1 7.47 4.97Z'], ['M10.53 2.97L12.53 4.97A0.75 0.75 0 0 1 11.47 6.03L9.47 4.03A0.75 0.75 0 0 1 10.53 2.97Z'], ['M8.53 13.97L10.53 15.97A0.75 0.75 0 0 1 9.47 17.03L7.47 15.03A0.75 0.75 0 0 1 8.53 13.97Z'], ['M9.47 15.97L11.47 13.97A0.75 0.75 0 0 1 12.53 15.03L10.53 17.03A0.75 0.75 0 0 1 9.47 15.97Z'], ['M6.03 8.53L4.03 10.53A0.75 0.75 0 0 1 2.97 9.47L4.97 7.47A0.75 0.75 0 0 1 6.03 8.53Z'], ['M4.03 9.47L6.03 11.47A0.75 0.75 0 0 1 4.97 12.53L2.97 10.53A0.75 0.75 0 0 1 4.03 9.47Z'], ['M15.03 7.47L17.03 9.47A0.75 0.75 0 0 1 15.97 10.53L13.97 8.53A0.75 0.75 0 0 1 15.03 7.47Z'], ['M17.03 10.53L15.03 12.53A0.75 0.75 0 0 1 13.97 11.47L15.97 9.47A0.75 0.75 0 0 1 17.03 10.53Z']],
  zoomIn: [['M3.25 8.75A5.5 5.5 0 1 0 14.25 8.75A5.5 5.5 0 1 0 3.25 8.75ZM4.75 8.75A4 4 0 1 1 12.75 8.75A4 4 0 1 1 4.75 8.75Z', 'evenodd'], ['M12.78 11.72L16.78 15.72A0.75 0.75 0 0 1 15.72 16.78L11.72 12.78A0.75 0.75 0 0 1 12.78 11.72Z'], ['M9.5 6.75L9.5 10.75A0.75 0.75 0 0 1 8 10.75L8 6.75A0.75 0.75 0 0 1 9.5 6.75Z'], ['M6.75 8L10.75 8A0.75 0.75 0 0 1 10.75 9.5L6.75 9.5A0.75 0.75 0 0 1 6.75 8Z']],
  plus: [['M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5Z']],
  minus: [['M4 10a.75.75 0 0 1 .75-.75h10.5a.75.75 0 0 1 0 1.5H4.75A.75.75 0 0 1 4 10Z']],
  data: [['M7.5 5.25C7.181 5.25 6.993 5.278 6.801 5.345C6.63 5.405 6.584 5.435 6.492 5.536C6.402 5.635 6.372 5.692 6.323 5.866C6.27 6.052 6.25 6.229 6.25 6.5L6.25 7.75C6.25 8.071 6.206 8.429 6.124 8.72C6.041 9.016 5.881 9.353 5.697 9.601C5.515 9.848 5.234 10.11 4.953 10.289C4.681 10.461 4.314 10.621 3.952 10.722A0.75 0.75 0 0 1 3.548 9.278C3.811 9.204 3.975 9.132 4.149 9.022C4.313 8.918 4.391 8.845 4.49 8.711C4.588 8.579 4.631 8.487 4.681 8.313C4.731 8.133 4.75 7.979 4.75 7.75L4.75 6.5C4.75 6.146 4.793 5.761 4.88 5.454C4.971 5.136 5.16 4.771 5.383 4.527C5.603 4.284 5.963 4.049 6.308 3.928C6.632 3.816 7.069 3.75 7.5 3.75A0.75 0.75 0 0 1 7.5 5.25Z'], ['M3.952 9.278C4.314 9.379 4.681 9.539 4.953 9.711C5.234 9.89 5.515 10.152 5.697 10.399C5.881 10.647 6.041 10.984 6.124 11.28C6.206 11.571 6.25 11.929 6.25 12.25L6.25 13.5C6.25 13.771 6.27 13.948 6.323 14.134C6.372 14.308 6.402 14.365 6.492 14.464C6.584 14.565 6.63 14.595 6.801 14.655C6.993 14.722 7.181 14.75 7.5 14.75A0.75 0.75 0 0 1 7.5 16.25C7.069 16.25 6.632 16.184 6.308 16.072C5.963 15.951 5.603 15.716 5.383 15.473C5.16 15.229 4.971 14.864 4.88 14.546C4.793 14.239 4.75 13.854 4.75 13.5L4.75 12.25C4.75 12.021 4.731 11.867 4.681 11.687C4.631 11.513 4.588 11.421 4.49 11.289C4.391 11.155 4.313 11.082 4.149 10.978C3.975 10.868 3.811 10.796 3.548 10.722A0.75 0.75 0 0 1 3.952 9.278Z'], ['M12.5 3.75C12.931 3.75 13.368 3.816 13.692 3.928C14.037 4.049 14.397 4.284 14.617 4.527C14.84 4.771 15.029 5.136 15.12 5.454C15.207 5.761 15.25 6.146 15.25 6.5L15.25 7.75C15.25 7.979 15.269 8.133 15.319 8.313C15.369 8.487 15.412 8.579 15.51 8.711C15.609 8.845 15.687 8.918 15.851 9.022C16.025 9.132 16.189 9.204 16.452 9.278A0.75 0.75 0 0 1 16.048 10.722C15.686 10.621 15.319 10.461 15.047 10.289C14.766 10.11 14.485 9.848 14.303 9.601C14.119 9.353 13.959 9.016 13.876 8.72C13.794 8.429 13.75 8.071 13.75 7.75L13.75 6.5C13.75 6.229 13.73 6.052 13.677 5.866C13.628 5.692 13.598 5.635 13.508 5.536C13.416 5.435 13.37 5.405 13.199 5.345C13.007 5.278 12.819 5.25 12.5 5.25A0.75 0.75 0 0 1 12.5 3.75Z'], ['M16.452 10.722C16.189 10.796 16.025 10.868 15.851 10.978C15.687 11.082 15.609 11.155 15.51 11.289C15.412 11.421 15.369 11.513 15.319 11.687C15.269 11.867 15.25 12.021 15.25 12.25L15.25 13.5C15.25 13.854 15.207 14.239 15.12 14.546C15.029 14.864 14.84 15.229 14.617 15.473C14.397 15.716 14.037 15.951 13.692 16.072C13.368 16.184 12.931 16.25 12.5 16.25A0.75 0.75 0 0 1 12.5 14.75C12.819 14.75 13.007 14.722 13.199 14.655C13.37 14.595 13.416 14.565 13.508 14.464C13.598 14.365 13.628 14.308 13.677 14.134C13.73 13.948 13.75 13.771 13.75 13.5L13.75 12.25C13.75 11.929 13.794 11.571 13.876 11.28C13.959 10.984 14.119 10.647 14.303 10.399C14.485 10.152 14.766 9.89 15.047 9.711C15.319 9.539 15.686 9.379 16.048 9.278A0.75 0.75 0 0 1 16.452 10.722Z']],
  alert: [['M2.5 10A7.5 7.5 0 1 0 17.5 10A7.5 7.5 0 1 0 2.5 10ZM4 10A6 6 0 1 1 16 10A6 6 0 1 1 4 10Z', 'evenodd'], ['M10.75 6.5L10.75 10.75A0.75 0.75 0 0 1 9.25 10.75L9.25 6.5A0.75 0.75 0 0 1 10.75 6.5Z'], ['M9.1 13.4A0.9 0.9 0 1 0 10.9 13.4A0.9 0.9 0 1 0 9.1 13.4Z']],
};

function htmlElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}
function svgElement(tag, attributes) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const name in attributes) node.setAttribute(name, attributes[name]);
  return node;
}
function icon(name, className = 'mtk-icon') {
  const svg = svgElement('svg', {class: className, viewBox: '0 0 20 20', 'aria-hidden': 'true'});
  for (const [d, rule] of ICONS[name]) svg.append(svgElement('path', rule ? {d, 'fill-rule': rule} : {d}));
  return svg;
}
function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
// a time Mechanic gave, in milliseconds; NaN when there is none
function timeOf(iso) {
  return iso ? Date.parse(iso) : NaN;
}
// a count and its word, such as 1 run or 2 runs
function plural(n, one, many = one + 's') {
  return n + ' ' + (n === 1 ? one : many);
}
// a button with words
function textButton(className, label, onClick) {
  const button = htmlElement('button', className, label);
  button.type = 'button';
  if (onClick) button.addEventListener('click', onClick);
  return button;
}

// ---------- tree ----------

function createTreeRenderer() {
  // card widths, and the chart's margin
  const FULL_WIDTH = 200, SMALL_WIDTH = 128, MARGIN = 8;
  // the gap under a card; the extra drop for a child 100 px sideways, growing more slowly the farther it sits (with
  // its distance to the power 0.85)
  const WITHIN_GAP = 24, EXTRA_DROP = 20, DROP_GROWTH = 0.85;
  // a task area's band thickens where it runs sideways, by up to BAND_MOST px, reaching half of that for a child
  // BAND_HALF_AT px sideways
  const BAND_MOST = 80, BAND_HALF_AT = 470;
  // a task area's reach past its cards, and the visible gap between areas side by side
  const AREA_PADDING = 9, AREA_GAP = 16;
  // room between branches
  const BRANCH_GAP = AREA_GAP + AREA_PADDING * 2;
  // above a title; between a title and its first card; under the last card; added to a title's text height
  const TITLE_SPACE = 36, TITLE_ROOM = 18, TITLE_GAP = 12, TITLE_PADDING = 6;
  // the share of its extra height a row gives back where cards sit beside a starting task
  const ALIGN_TAKE = 0.25;
  // height of the bands used to pack branches
  const BAND = 4;
  // the selected card's outline width, and how far its tab sticks out past the outline
  const RING = 4, TAB = 24;
  // the quarter circles where a line meets the selected card
  const FLARE = 6;
  // the rounding of a flare's tip: half a line wide
  const TIP_ROUND = 1.25;
  // how far each line runs straight at a card before it bends
  const STRAIGHT_END = 4;
  // how much of the depth below a task area's top a small card's curve beside it takes
  const BESIDE_AREA_DEPTH = 2 / 3;
  // curve easing, from EASE_LOW (hardly sideways) to EASE_FULL (EASE_SPAN px sideways) along a cubic-bezier ramp
  const EASE_LOW = 0.2, EASE_FULL = 0.89, EASE_SPAN = 240, EASE_RAMP = [0, 0.54, 0.35, 1];
  // how strongly lines on one side of a card nest; a child closer than CENTERED px to its parent counts as straight below
  const NEST = 0.05, CENTERED = 8;
  // seconds between creation and running before an event counts as having waited
  const WAITED_SECONDS = 5;
  // task areas take the tokens --mtk-task-hue-1 to this one in turn
  const TASK_HUES = 8;

  // action types as Mechanic's docs name them
  const TYPE_NAMES = {cache: 'Cache', echo: 'Echo', email: 'Email', event: 'Event', files: 'Files', ftp: 'FTP', http: 'HTTP', shopify: 'Shopify', airtable: 'Airtable', flow: 'Flow', google: 'Google', google_drive: 'Google Drive', google_sheets: 'Google Sheets', report_toaster: 'Report Toaster', slack: 'Slack'};
  const APP_SOURCES = {appstle_subscriptions: 'Appstle', judgeme: 'Judge.me', locksmith: 'Locksmith', report_toaster: 'Report Toaster'};

  // ---------- facts about events ----------

  const isResult = e => e.topic === 'mechanic/actions/perform';
  const runFailed = r => r.ok === false || !!r.error;
  const taskFailed = run => runFailed(run) || run.actions.some(runFailed);
  const failed = e => e.task_runs.some(taskFailed);
  // actions that failed in runs that themselves worked; a failed run performs none of its actions
  const failedActions = runs => runs.reduce((n, r) => n + (runFailed(r) ? 0 : r.actions.filter(runFailed).length), 0);
  // an event's own work still going: a run or action unfinished, or no run yet and not finished by Mechanic. Events below
  // it don't count, though Mechanic keeps an event unfinished until they're done
  // a run's own work is done once Mechanic has stopped it and its actions are done: Mechanic sets stopped_at as the code
  // finishes, after recording the run's actions, and completed_at seconds later in a background audit
  const runDone = r => !!(r.completed_at || r.stopped_at) && r.actions.every(a => a.completed_at);
  // an event no task responded to is done once its own event run has stopped, which Mechanic records before it audits the
  // event finished
  const pending = e => (e.task_runs.length ? e.task_runs.some(r => !runDone(r)) : !(e.completed_at || e.run_stopped_at));
  // own work not done and no task run started yet; once one has started, it's running
  // a retried run keeps its last start until it's performed again, so a start before its run time doesn't count
  const runStarted = r => !!r.completed_at || (!!r.started_at && !(timeOf(r.started_at) < timeOf(r.run_at)));
  const notStarted = e => pending(e) && !e.task_runs.some(runStarted);
  const isEmpty = e => isResult(e) && e.task_runs.length > 0 && e.task_runs.every(r => r.actions.length === 0) && !failed(e) && !pending(e);
  const logCount = e => e.task_runs.reduce((n, r) => n + (r.logs || 0), 0);
  // what Toggle Empty Results removes
  const hideable = e => isEmpty(e) && !logCount(e);
  // a user event that a task sent
  const sentByTask = e => e.topic.startsWith('user/') && ['task:', 'action_run:'].some(p => (e.source || '').startsWith(p));
  // a run Mechanic has performed more than once has the run time of its last retry, which says nothing about waiting
  const startOf = runs => {
    const starts = runs.filter(r => !(r.attempts > 1)).map(r => timeOf(r.first_run_at || r.run_at)).filter(n => !isNaN(n));
    return starts.length ? Math.min(...starts) : NaN;
  };
  // seconds from creation to running; NaN when nothing ran
  const delayOf = e => (startOf(e.task_runs) - timeOf(e.created_at)) / 1000;

  // where an event came from: the origin, which colors its pill, and the pill's words
  function originOf(e) {
    if (e.topic.startsWith('shopify/') || (e.source || '').startsWith('custom_shopify_webhook')) return ['shopify', 'Shopify'];
    if (isResult(e)) return ['result', e.of ? (TYPE_NAMES[e.of] || e.of) + ' Action' : 'Action'];
    if (sentByTask(e)) return ['user', 'User Event'];
    if (e.topic.startsWith('mechanic/scheduler/')) return ['schedule', 'Schedule'];
    if (e.topic.startsWith('mechanic/user/')) return ['manual', 'Manual Trigger'];
    if (e.topic.startsWith('mechanic/errors/')) return ['error', 'Error'];
    // a Mechanic webhook's event has source webhook_token: and the webhook's ID; Shopify Flow's has source flow
    if ((e.source || '').startsWith('webhook_token:')) return ['webhook', 'Webhook'];
    if (e.source === 'flow') return ['app', 'Shopify Flow'];
    const app = APP_SOURCES[e.topic.split('/')[0]];
    return app ? ['app', app] : ['event', 'Event'];
  }

  // ---------- card contents ----------

  // long topics break after a slash or underscore
  const ZERO_WIDTH_SPACE = String.fromCharCode(0x200b);
  const breakable = s => String(s).replace(/[\/_]/g, '$&' + ZERO_WIDTH_SPACE);

  // a duration in its two largest units: 10s, 5m, 2h 30m, 18d 4h
  function durationText(seconds) {
    let left = Math.max(0, Math.round(seconds));
    const parts = [];
    for (const [unit, size] of [['d', 86400], ['h', 3600], ['m', 60], ['s', 1]]) {
      if (left >= size) parts.push(Math.floor(left / size) + unit);
      else if (parts.length) break;
      if (parts.length === 2) break;
      left %= size;
    }
    return parts.join(' ') || '0s';
  }
  // the time since the first event
  function sinceText(seconds) {
    const size = Math.abs(seconds);
    return (seconds >= 0 ? '+' : '-') + (size < 59.95 ? size.toFixed(1) + 's' : durationText(size));
  }

  function actionName(a) {
    switch (a.type) {
      case 'event': return 'Event · ' + breakable(a.topic || 'event');
      case 'http': return 'HTTP' + (a.host ? ' · ' + a.host : '');
      case 'shopify': return 'Shopify' + (a.op ? ' · ' + a.op : '');
      default: return TYPE_NAMES[a.type] || a.type;
    }
  }

  function nothingNote(text) {
    return htmlElement('span', 'mtk-nothing-note', text);
  }
  function chip(kind, iconName, label) {
    const node = htmlElement('span', 'mtk-chip');
    node.dataset.mtkKind = kind;
    node.append(icon(iconName), htmlElement('span', 'mtk-chip-label', label));
    return node;
  }
  function logChip(count) {
    return chip('log', 'log', plural(count, 'Log'));
  }
  // the most action chips a card shows; any more share one chip after them
  const MAX_CHIPS = 8;
  // a task run's actions, then its log count. Repeated actions share a chip with their count
  function runContents(run) {
    if (!run.actions.length && !run.logs) return nothingNote('no actions');
    const list = htmlElement('div', 'mtk-run-contents');
    if (!run.actions.length) list.append(nothingNote('no actions'));
    const groups = new Map();
    for (const a of run.actions) {
      // from the second the task started, which is when it chose the time; a time already past runs at once
      const wait = a.scheduled ? timeOf(a.scheduled) / 1000 - Math.floor(timeOf(run.started_at || run.run_at) / 1000) : 0;
      const name = actionName(a), waited = wait >= 1 ? durationText(wait) : '', isFailed = runFailed(a);
      const key = [name, waited, isFailed].join('\n');
      if (!groups.has(key)) groups.set(key, {name, waited, isFailed, count: 0, errors: new Set()});
      const group = groups.get(key);
      group.count++;
      if (a.error) group.errors.add(a.error);
    }
    const all = [...groups.values()];
    const label = g => g.name + (g.count > 1 ? ' ×' + g.count : '');
    const shown = all.slice(0, MAX_CHIPS);
    for (const g of shown) {
      const action = chip('action', 'action', g.name);
      // the multiplier in bold
      if (g.count > 1) action.lastChild.append(' ', htmlElement('strong', 'mtk-chip-count', '×' + g.count));
      if (g.isFailed) action.dataset.mtkOutcome = 'failed';
      if (g.waited) {
        const scheduled = htmlElement('span', 'mtk-scheduled-wait');
        scheduled.append(icon('clock'), g.waited);
        action.lastChild.append(scheduled);
      }
      if (g.errors.size) action.title = [...g.errors].join('\n');
      list.append(action);
    }
    // the rest are listed in its hover text; it is red when one of them failed
    const rest = all.slice(shown.length);
    if (rest.length) {
      const more = chip('action', 'action', '+' + rest.length + ' more');
      if (rest.some(g => g.isFailed)) more.dataset.mtkOutcome = 'failed';
      more.dataset.mtkTip = rest.map(g => label(g).replaceAll(ZERO_WIDTH_SPACE, '') +(g.waited ? ' (in ' + g.waited + ')' : '') + (g.errors.size ? ': ' + [...g.errors].join('; ') : '')).join('\n');
      list.append(more);
    }
    if (run.logs) list.append(logChip(run.logs));
    return list;
  }

  function badge(tone, text) {
    const node = htmlElement('span', 'mtk-badge', text);
    node.dataset.mtkTone = tone;
    return node;
  }
  // actions that failed in runs that worked
  function failedBadge(runs) {
    const broken = failedActions(runs);
    return broken ? badge('critical-soft', plural(broken, 'action') + ' failed') : null;
  }
  // a run Mechanic has performed again: how many retries, and when the last one ran, in the card's own time. Outlined in
  // the failed chips' dark red when it still failed, in the text color when it worked
  function retryBadge(run, t0) {
    const retries = (run.attempts || 1) - 1;
    if (retries < 1) return null;
    const at = timeOf(run.started_at || run.run_at);
    const node = badge(runFailed(run) ? 'retried-failed' : 'retried', plural(retries, 'retry', 'retries') + (isNaN(at) ? '' : ' · last at ' + sinceText((at - t0) / 1000)));
    node.prepend(icon('replay'));
    return node;
  }
  function badgesFor(e, t0) {
    const badges = htmlElement('div', 'mtk-badges');
    badges.append(...[failedBadge(e.task_runs), e.task_runs.length === 1 && retryBadge(e.task_runs[0], t0)].filter(Boolean));
    if (pending(e)) badges.append(notStarted(e) ? badge('caution', 'Pending') : badge('info', 'Running'));
    if (delayOf(e) >= WAITED_SECONDS) {
      const waited = badge('caution', 'Waited ' + durationText(delayOf(e)));
      waited.prepend(icon('clock'));
      badges.append(waited);
    }
    return badges;
  }

  // a failed task run: it says so, with Mechanic's error, cut to two lines; the whole error is in the card's hover text
  function failureNote(run) {
    const note = htmlElement('div', 'mtk-failure-note');
    note.append(htmlElement('strong', null, 'Task failed:'));
    if (run.error) note.append(' ' + String(run.error).replace(/\s+/g, ' ').trim());
    return note;
  }
  const runBody = run => (runFailed(run) ? failureNote(run) : runContents(run));
  function errorText(runs) {
    const out = [];
    for (const r of runs) {
      if (r.error) out.push('Task run: ' + r.error);
      for (const a of r.actions) if (a.error) out.push(a.type + ' action: ' + a.error);
    }
    return out.join('\n');
  }

  // ---------- nodes and cards ----------

  // which task run on the parent created this child
  function runThatMade(parent, child) {
    const [kind, id] = (child.source || '').split(':');
    if (kind === 'action_run') return parent.task_runs.findIndex(r => r.actions.some(a => a.id === id));
    if (kind === 'task') return parent.task_runs.findIndex(r => r.task_id === id);
    return -1;
  }

  // a node per card. An event with several task runs, and the trigger, get a node of their own with one under it per run
  function build(chain, id, hideEmpty, currentId) {
    const e = chain.events[id];
    const found = e.children.map(c => chain.events[c]).filter(Boolean);
    // the current event is never hidden
    const kids = found.filter(k => !(hideEmpty && hideable(k) && k.id !== currentId)).sort((a, b) => timeOf(a.created_at) - timeOf(b.created_at));
    const sub = k => build(chain, k.id, hideEmpty, currentId);
    // a chain cut short by Mechanic's retention starts at an event that isn't the trigger
    const trigger = id === chain.root && !e.parent;
    const multi = e.task_runs.length > 1 || (trigger && e.task_runs.length > 0);
    const small = !multi && isEmpty(e);
    const node = {e, trigger, multi, small, missing: e.children.length - found.length, width: small ? SMALL_WIDTH : FULL_WIDTH};
    if (!multi) return Object.assign(node, {children: kids.map(sub)});
    const groups = e.task_runs.map(() => []);
    const loose = [];
    for (const k of kids) {
      const i = runThatMade(e, k);
      (i >= 0 ? groups[i] : loose).push(k);
    }
    const runs = e.task_runs.map((run, i) => ({e, run, width: FULL_WIDTH, children: groups[i].map(sub)}));
    return Object.assign(node, {children: runs.concat(loose.map(sub))});
  }

  // the trigger and the card of the one task it ran open the same page, so they're selected together
  const isPair = (e, root) => e.id === root && !e.parent && e.task_runs.length === 1;

  // a node with a run is one task's card under its event
  function buildCard(d, {currentId, currentRun, t0, root}) {
    const {e, run} = d;
    const runs = run ? [run] : e.task_runs;
    const [origin, words] = originOf(e);
    // on an event that ran several tasks, an open run marks its own card
    const onRunCard = d.multi && e.task_runs.some(r => r.id === currentRun);
    const pair = isPair(e, root);

    const card = htmlElement('div', 'mtk-card');
    card.dataset.mtkEvent = e.id;
    if (run) card.dataset.mtkRun = run.id;
    card.dataset.mtkOrigin = origin;
    // only a failed task run marks the whole card; a failed action marks its own chip
    if (runs.some(runFailed)) card.dataset.mtkOutcome = 'failed';
    if (d.small) card.dataset.mtkSize = 'small';
    if (!run && d.trigger) card.dataset.mtkTrigger = '';
    if (pair) card.dataset.mtkPair = '';
    if (hideable(e)) card.dataset.mtkHideable = '';
    if (e.id === currentId && (pair || (run ? run.id === currentRun : !onRunCard))) card.setAttribute('aria-current', 'true');

    // an event that waited shows when it ran, not when it was created
    const ran = delayOf(e) >= WAITED_SECONDS ? startOf(runs) : NaN;
    const pill = htmlElement('span', 'mtk-origin-pill', words);
    if (origin === 'result') pill.prepend(icon('result'));
    const header = htmlElement('div', 'mtk-card-header');
    header.append(pill, htmlElement('span', 'mtk-card-time', sinceText(((isNaN(ran) ? timeOf(e.created_at) : ran) - t0) / 1000)));
    card.append(header);

    if (d.small) {
      card.append(nothingNote('no actions'));
      if (logCount(e)) {
        const list = htmlElement('div', 'mtk-run-contents');
        list.append(logChip(logCount(e)));
        card.append(list);
      }
      return card;
    }

    card.append(htmlElement('div', 'mtk-card-topic', breakable(e.topic)));
    if (run) {
      // a task's card counts its failed actions, as its event's card does
      const badges = htmlElement('div', 'mtk-badges');
      badges.append(...[failedBadge([run]), retryBadge(run, t0)].filter(Boolean));
      if (badges.childElementCount) card.append(badges);
      card.append(runBody(run));
    } else {
      if (d.trigger && e.ref) card.append(htmlElement('div', 'mtk-order-number', e.ref));
      const badges = badgesFor(e, t0);
      if (badges.childElementCount) card.append(badges);
      // with several runs, the task names are in the area titles
      if (d.multi) card.append(htmlElement('div', 'mtk-task-count', plural(e.task_runs.length, 'task') + ' ran'));
      else card.append(e.task_runs.length ? runBody(e.task_runs[0]) : nothingNote('no tasks ran'));
      if (d.missing) card.append(htmlElement('div', 'mtk-missing-note', d.missing + ' not loaded'));
    }
    const errors = errorText(runs);
    if (errors) card.title = errors;
    return card;
  }

  // ---------- layout ----------

  // the task whose area a card sits in; small cards and cards with several runs have none
  function areaTask(d) {
    if (d.run) return d.run.task_id;
    return !d.small && !d.multi && d.e.task_runs.length === 1 ? d.e.task_runs[0].task_id : null;
  }
  // whether a task's area stops at this card, so lines leave through its bottom edge
  const endsArea = d => !!d.task && !d.children.some(c => c.task === d.task);

  function taskTitle(names, task, cardWidth) {
    const title = htmlElement('div', 'mtk-task-title', String(names[task] || 'Unknown task').trim());
    title.style.width = (cardWidth + AREA_PADDING * 2) + 'px';
    return title;
  }

  // places the cards and returns the chart's size. Each branch sets its own heights, and cards are
  // packed by the height they occupy, so branches can't overlap. Children stay in time order
  function arrange(treeElement, nodes, names, layout) {
    const root = nodes[0];

    // each node's height and task, and a title to measure where a task starts
    const probes = [];
    const measure = (d, parentTask) => {
      d.height = d.card.offsetHeight;
      d.task = areaTask(d);
      d.starts = !!d.task && d.task !== parentTask;
      d.head = 0;
      if (d.starts) probes.push([d, taskTitle(names, d.task, d.width)]);
      d.children.forEach(c => measure(c, d.task));
    };
    measure(root, null);
    // every title in one layout: reading a size after each addition lays the tree out again each time
    treeElement.append(...probes.map(([, probe]) => probe));
    for (const [d, probe] of probes) d.head = probe.offsetHeight + TITLE_PADDING + TITLE_ROOM - AREA_PADDING;
    for (const [, probe] of probes) probe.remove();
    // titles that start side by side share the tallest height; the size and depth of each branch
    const sizeUp = d => {
      d.children.forEach(sizeUp);
      const tallest = Math.max(0, ...d.children.map(c => c.head));
      d.children.forEach(c => { if (c.head) c.head = tallest; });
      d.size = 1 + d.children.reduce((a, c) => a + c.size, 0);
      d.depth = d.children.length ? 1 + Math.max(...d.children.map(c => c.depth)) : 0;
    };
    sizeUp(root);

    // the gap under a card that continues its task, which grows with the sideways step
    const withinGap = (d, c) => (c.task && c.task === d.task ? WITHIN_GAP + EXTRA_DROP * (Math.abs(c.x - d.x) / 100) ** DROP_GROWTH : WITHIN_GAP);
    const gapBelow = d => d.children.reduce((gap, c) => Math.max(gap, c.starts ? TITLE_SPACE + AREA_PADDING * 2 + c.head : withinGap(d, c)), WITHIN_GAP);
    const assignY = (d, y) => {
      d.y = y;
      const ends = endsArea(d);
      const exits = ends && d.children.length ? TITLE_GAP + TITLE_SPACE : 0;
      const lower = ends ? TITLE_GAP - AREA_PADDING : 0;
      const next = d.y + d.height + Math.max(gapBelow(d) + lower, exits);
      if (d.children.some(c => c.starts) && d.children.some(c => !c.starts && !c.small)) {
        // full cards beside a starting task line up with its top; small cards alone don't. highest is the most every child allows
        const highest = d.y + d.height + Math.max(exits, ...d.children.map(c => lower + (c.starts ? TITLE_SPACE + AREA_PADDING : withinGap(d, c))));
        const top = next - (next - highest) * ALIGN_TAKE;
        d.children.forEach(c => assignY(c, c.starts ? top + AREA_PADDING + c.head : top));
      } else d.children.forEach(c => assignY(c, next));
    };

    // packs each branch's children side by side and sets where they sit under their parent.
    // Returns the branch's left and right edge in every horizontal band it occupies
    let layoutsDiffer = false;
    const merge = (into, from, dx) => {
      for (const [band, [left, right]] of from) {
        const known = into.get(band);
        into.set(band, known ? [Math.min(known[0], left + dx), Math.max(known[1], right + dx)] : [left + dx, right + dx]);
      }
    };
    const pack = d => {
      const own = new Map();
      for (let band = Math.floor((d.y - d.head) / BAND); band <= Math.floor((d.y + d.height) / BAND); band++) own.set(band, [-d.width / 2, d.width / 2]);
      if (!d.children.length) return own;
      const placed = new Map(), offsets = [];
      d.children.forEach((c, i) => {
        const branch = pack(c);
        let shift = i ? offsets[i - 1] + (d.children[i - 1].width + c.width) / 2 + BRANCH_GAP : 0;
        for (const [band, [left]] of branch) if (placed.has(band)) shift = Math.max(shift, placed.get(band)[1] + BRANCH_GAP - left);
        offsets.push(shift);
        merge(placed, branch, shift);
      });
      // balanced: between the first and last child, or straight over the only child that isn't a small card
      const full = d.children.map((c, i) => i).filter(i => !d.children[i].small);
      const balanced = full.length === 1 ? offsets[full[0]] : (offsets[0] + offsets[offsets.length - 1]) / 2;
      // straight: over the child with the deepest, then largest, branch
      let longest = -1;
      d.children.forEach((c, i) => {
        const best = d.children[longest];
        if (c.children.length && (!best || c.depth > best.depth || (c.depth === best.depth && c.size > best.size))) longest = i;
      });
      const straight = longest >= 0 ? offsets[longest] : balanced;
      if (Math.abs(straight - balanced) > 0.5) layoutsDiffer = true;
      const at = layout === 'straight' ? straight : balanced;
      d.offsets = offsets.map(o => o - at);
      merge(own, placed, -at);
      return own;
    };
    const place = (d, x) => { d.x = x; d.children.forEach((c, i) => place(c, x + d.offsets[i])); };

    // heights depend on how far sideways cards land, and the other way round, so settle over a few passes
    for (let pass = 0; pass < 5; pass++) {
      layoutsDiffer = false;
      assignY(root, MARGIN + root.head);
      pack(root);
      place(root, 0);
    }
    assignY(root, MARGIN + root.head);

    // the selected card's tab needs room at the left edge
    const shift = MARGIN - Math.min(...nodes.map(d => d.x - d.width / 2 - (d.card.hasAttribute('aria-current') ? TAB + RING : 0)));
    for (const d of nodes) {
      d.x += shift;
      d.card.style.left = (d.x - d.width / 2) + 'px';
      d.card.style.top = d.y + 'px';
    }
    const width = Math.max(...nodes.map(d => d.x + d.width / 2)) + MARGIN;
    const height = Math.max(...nodes.map(d => d.y + d.height + (d.task ? TITLE_GAP - AREA_PADDING : 0))) + MARGIN;
    treeElement.style.width = width + 'px';
    treeElement.style.height = height + 'px';
    return {width, height, layoutsDiffer};
  }

  // ---------- lines ----------

  // a vertical S-curve's control points
  const bend = (y1, y2, ease) => [y1 + (y2 - y1) * ease, y2 - (y2 - y1) * ease];
  // a cubic bezier's value at u, and its slope
  const bezier = (p0, p1, p2, p3, u) => (1 - u) ** 3 * p0 + 3 * (1 - u) ** 2 * u * p1 + 3 * (1 - u) * u * u * p2 + u ** 3 * p3;
  const bezierSlope = (p0, p1, p2, p3, u) => 3 * (1 - u) ** 2 * (p1 - p0) + 6 * (1 - u) * u * (p2 - p1) + 3 * u * u * (p3 - p2);
  // the u at which a rising curve reaches a value, by halving
  function solve(curve, value) {
    let low = 0, high = 1;
    for (let i = 0; i < 30; i++) {
      const middle = (low + high) / 2;
      if (curve(middle) < value) low = middle; else high = middle;
    }
    return (low + high) / 2;
  }
  // the height of the ramp above t: find the bezier's point at t along the bottom
  function rampAt(t) {
    const [x1, y1, x2, y2] = EASE_RAMP;
    return bezier(0, y1, y2, 1, solve(u => bezier(0, x1, x2, 1, u), t));
  }
  const easeFor = dx => EASE_LOW + (EASE_FULL - EASE_LOW) * rampAt(Math.min(1, Math.abs(dx) / EASE_SPAN));
  // lines on one side of a parent nest: the farthest turns soonest and runs highest. The value
  // goes from -NEST for the nearest child to NEST for the farthest
  function nestFor(parent, child) {
    const offset = c => c.x - parent.x;
    if (Math.abs(offset(child)) < CENTERED) return 0;
    const side = parent.children.filter(c => Math.abs(offset(c)) >= CENTERED && Math.sign(offset(c)) === Math.sign(offset(child)));
    side.sort((a, b) => Math.abs(offset(a)) - Math.abs(offset(b)));
    return side.length < 2 ? 0 : (side.indexOf(child) / (side.length - 1) - 0.5) * 2 * NEST;
  }
  const clamp01 = v => Math.min(1, Math.max(0, v));

  // the curve from a card to its child: where it starts and ends bending, and its two control heights. A task area's
  // band between the two cards uses the same curve, so the line runs down the band's middle
  function lineCurve(d, c) {
    const foot = d.y + d.height;
    let y1 = endsArea(d) ? foot + TITLE_GAP : foot, y2 = c.starts ? c.y - AREA_PADDING - c.head : c.y;
    const ease = easeFor(c.x - d.x), nest = nestFor(d, c), early = clamp01(ease - nest), late = clamp01(ease + nest);
    // a small card beside a starting task: the curve passes the area's side at its top, and the line runs straight down
    // beside it
    if (c.small) for (const s of d.children) {
      if (!s.starts) continue;
      const top = s.y - AREA_PADDING - s.head, side = s.x + Math.sign(c.x - s.x) * (s.width / 2 + AREA_PADDING);
      const share = (side - d.x) / (c.x - d.x), down = share > 0 && share < 1 ? heightAt(share, early, late) : 1;
      y2 = Math.min(y2, Math.max(y1, top + (y1 + (top - y1) / down - top) * BESIDE_AREA_DEPTH));
    }
    // a short straight run at each card, where the gap allows, so a line meets a card's flare less sharply
    const y1s = Math.max(y1, foot + STRAIGHT_END), y2s = Math.min(y2, c.y - STRAIGHT_END);
    if (y2s - y1s >= STRAIGHT_END * 2) [y1, y2] = [y1s, y2s];
    const [c1] = bend(y1, y2, early), [, c2] = bend(y1, y2, late);
    return {foot, y1, y2, c1, c2};
  }
  // the share of an S-curve's height reached where it has gone a share of the way sideways
  function heightAt(share, early, late) {
    // sideways, the line's control points sit level with its two ends
    return bezier(0, early, 1 - late, 1, solve(t => bezier(0, 0, 1, 1, t), share));
  }
  function drawLines(nodes, width, height) {
    const svg = svgElement('svg', {class: 'mtk-lines', width, height, 'aria-hidden': 'true'});
    for (const d of nodes) {
      for (const c of d.children) {
        const {foot, y1, y2, c1, c2} = lineCurve(d, c);
        const path = svgElement('path', {d: `M${d.x},${foot}V${y1}C${d.x},${c1} ${c.x},${c2} ${c.x},${y2}V${c.y}`});
        // a small card's gray line goes underneath, where it can't speckle a line it shares a start with
        if (c.small) {
          path.dataset.mtkToSmallCard = '';
          svg.prepend(path);
        } else svg.append(path);
      }
    }
    return svg;
  }

  // a dot where each line leaves one card and lands on the next, centred on that card's outline. On
  // the selected card it becomes a flare of the outline, with quarter circle sides, reaching out to the
  // line. A small card keeps its gray dot instead
  function drawLineEnds(nodes, width, height) {
    const svg = svgElement('svg', {class: 'mtk-line-ends', width, height, 'aria-hidden': 'true'});
    // an end on a card's top (way -1) or bottom (way 1) edge
    const end = (d, edge, way, toSmallCard) => {
      const card = d.card, isFailed = card.dataset.mtkOutcome === 'failed';
      // how far outside the card's box the middle of its own outline is
      const out = d.small ? -0.75 : isFailed ? 0 : 'mtkInTaskArea' in card.dataset ? 0.5 : -0.5;
      const dot = svgElement('circle', {cx: d.x, cy: edge + way * out, r: 4});
      if (toSmallCard) dot.dataset.mtkToSmallCard = '';
      const ends = [dot];
      // an end whose lines all go to small cards has no flare, and when selected no dot either
      if (!d.small && !toSmallCard) {
        // a quarter pixel inside the outline's edge, and three quarters further in, or a hairline shows
        const y = edge + way * ((isFailed ? 1 : 0) + RING - 0.25), foot = y - way * 0.75;
        // two quarter circles that would meet in a point on the line's centre, the point rounded off by a circle half a
        // line wide that touches both, so on a curve no sharp point shows beside the line
        const left = [d.x - FLARE, y + way * FLARE], right = [d.x + FLARE, y + way * FLARE];
        const round = [d.x, y + way * FLARE - way * Math.sqrt(2 * FLARE * TIP_ROUND + TIP_ROUND ** 2)];
        const touch = c => [c[0] + (round[0] - c[0]) * FLARE / (FLARE + TIP_ROUND), c[1] + (round[1] - c[1]) * FLARE / (FLARE + TIP_ROUND)];
        const [l, r] = [touch(left), touch(right)];
        const arc = `A${FLARE},${FLARE} 0 0 ${way > 0 ? 1 : 0} `, cap = `A${TIP_ROUND},${TIP_ROUND} 0 0 ${way > 0 ? 0 : 1} `;
        ends.push(svgElement('path', {class: 'mtk-line-flare', d: `M${d.x - FLARE},${foot}V${y}${arc}${l[0]},${l[1]}${cap}${r[0]},${r[1]}${arc}${d.x + FLARE},${y}V${foot}Z`}));
      }
      const [, flare] = ends;
      const show = selected => {
        dot.style.display = selected && !d.small ? 'none' : '';
        if (flare) flare.style.display = selected ? '' : 'none';
      };
      show(card.hasAttribute('aria-current'));
      // kept on the card, for select
      (card.mtkLineEnds || (card.mtkLineEnds = [])).push(show);
      // a line that does something goes over a gray one
      if (toSmallCard) svg.prepend(...ends); else svg.append(...ends);
    };
    for (const d of nodes) {
      if (!d.children.length) continue;
      // lines leaving one card share its end
      end(d, d.y + d.height, 1, d.children.every(c => c.small));
      for (const c of d.children) end(c, c.y, -1, c.small);
    }
    return svg;
  }

  // ---------- task areas ----------

  // a tinted shape behind each connected run of cards for one task, titled with the task's name
  function drawTaskAreas(treeElement, nodes, names, gray) {
    const areas = [];
    const walk = (d, parent, parentArea) => {
      let area = null;
      if (d.task) {
        d.card.dataset.mtkInTaskArea = '';
        if (parentArea && parentArea.task === d.task) {
          area = parentArea;
          area.links.push([parent, d]);
        } else {
          area = {task: d.task, top: d, members: [], links: []};
          areas.push(area);
        }
        area.members.push(d);
      }
      d.children.forEach(c => walk(c, d, area));
    };
    walk(nodes[0], null, null);

    const hueByTask = new Map(), titles = [];
    const shapes = svgElement('svg', {class: 'mtk-task-areas', 'aria-hidden': 'true'});
    const strengths = gray ? ['var(--mtk-gray-task-fill-strength)', 'var(--mtk-gray-task-title-strength)'] : ['var(--mtk-task-fill-strength)', 'var(--mtk-task-title-strength)'];
    for (const area of areas) {
      if (!hueByTask.has(area.task)) hueByTask.set(area.task, `var(--mtk-task-hue-${hueByTask.size % TASK_HUES + 1})`);
      const hue = gray ? 'var(--mtk-gray-task-hue)' : hueByTask.get(area.task);
      // solid, mixed with white, so the canvas dots don't show through
      const tint = strength => `color-mix(in srgb, ${hue} ${strength}, var(--mtk-color-white))`;
      // the title's color also borders the area and its cards
      const edge = tint(strengths[1]);
      const corner = card => parseFloat(getComputedStyle(card).borderTopLeftRadius) + AREA_PADDING;

      const first = area.top.card, head = area.top.head;
      const title = taskTitle(names, area.task, first.offsetWidth);
      Object.assign(title.style, {
        background: edge,
        // the band reaches into the border at the top and sides, or the lighter fill shows between them
        boxShadow: `0 0 0 var(--mtk-task-area-border-width) ${edge}`,
        borderRadius: `${corner(first)}px ${corner(first)}px 0 0`,
        left: (first.offsetLeft + first.offsetWidth / 2) + 'px',
        top: (first.offsetTop - AREA_PADDING - head) + 'px',
        height: (head + AREA_PADDING - TITLE_ROOM) + 'px',
      });
      titles.push(title);

      const fill = svgElement('g', {});
      fill.style.fill = tint(strengths[0]);
      // corners stay square on the side where the area carries on into another card
      const joinedBelow = new Set(area.links.map(([a]) => a)), joinedAbove = new Set(area.links.map(([, b]) => b));
      for (const m of area.members) {
        const box = m.card, extra = m === area.top ? head : 0;
        const x = box.offsetLeft - AREA_PADDING, y = box.offsetTop - (joinedAbove.has(m) ? 0 : AREA_PADDING + extra);
        const w = box.offsetWidth + AREA_PADDING * 2, h = box.offsetTop + box.offsetHeight + (joinedBelow.has(m) ? 0 : TITLE_GAP) - y;
        // concentric with the card inside
        const r = Math.min(corner(box), w / 2, h / 2);
        const t = joinedAbove.has(m) ? 0 : r, b = joinedBelow.has(m) ? 0 : r;
        fill.append(svgElement('path', {d: `M${x + t},${y}H${x + w - t}A${t},${t} 0 0 1 ${x + w},${y + t}V${y + h - b}A${b},${b} 0 0 1 ${x + w - b},${y + h}`
          + `H${x + b}A${b},${b} 0 0 1 ${x},${y + h - b}V${y + t}A${t},${t} 0 0 1 ${x + t},${y}Z`}));
      }
      // join parent to child at the full width, with sides on the same curve as the line between them
      for (const [a, c] of area.links) {
        const p = a.card, q = c.card;
        const top = p.offsetTop + p.offsetHeight - 0.5, bottom = q.offsetTop + 0.5, {y1, y2, c1, c2} = lineCurve(a, c);
        const pl = p.offsetLeft - AREA_PADDING, pr = p.offsetLeft + p.offsetWidth + AREA_PADDING;
        const ql = q.offsetLeft - AREA_PADDING, qr = q.offsetLeft + q.offsetWidth + AREA_PADDING;
        // the two edges, traced along the curve, each moved straight up or down where the curve runs sideways: the upper
        // edge up and the lower down, so the line stays in the middle. The movement grows with the square of how
        // sideways the curve runs and tapers to nothing at both cards; the thickening rises with how far sideways the
        // child sits, levelling off at BAND_MOST
        const aside = Math.abs(c.x - a.x), lift = BAND_MOST * aside / (aside + BAND_HALF_AT) / 2, half = (pr - pl) / 2;
        const left = [[pl, top]], right = [[pr, top]];
        for (let i = 0; i <= 64; i++) {
          const u = i / 64, x = bezier(a.x, a.x, c.x, c.x, u), y = bezier(y1, c1, c2, y2, u);
          const dx = bezierSlope(a.x, a.x, c.x, c.x, u), dy = bezierSlope(y1, c1, c2, y2, u), len = Math.hypot(dx, dy) || 1;
          // going left, the left edge is the upper one
          const move = lift * dx / len * Math.abs(dx / len) * Math.sin(Math.PI * u);
          left.push([x - half, y + move]);
          right.push([x + half, y - move]);
        }
        const points = [...left, [ql, bottom], [qr, bottom], ...right.reverse()];
        fill.append(svgElement('path', {d: 'M' + points.map(([x, y]) => x.toFixed(2) + ',' + y.toFixed(2)).join('L') + 'Z'}));
      }
      // the area's border: the same shapes stroked underneath, so the fills cover every inner edge
      const border = fill.cloneNode(true);
      border.setAttribute('class', 'mtk-task-area-border');
      Object.assign(border.style, {fill: edge, stroke: edge});
      shapes.append(border, fill);
      // 1px around each card in the area, drawn here so that the selection outline covers it
      for (const m of area.members) {
        const box = m.card, look = getComputedStyle(box);
        const rect = svgElement('rect', {class: 'mtk-card-border', x: parseFloat(box.style.left), y: parseFloat(box.style.top), width: box.offsetWidth, height: parseFloat(look.height), rx: parseFloat(look.borderTopRightRadius)});
        rect.style.stroke = edge;
        shapes.append(rect);
      }
    }
    // added once every card has been measured
    treeElement.append(...titles);
    return shapes;
  }

  // a small card's dotted outline, for the caller to add
  function dottedOutline(card) {
    const style = getComputedStyle(card), width = parseFloat(style.width), height = parseFloat(style.height);
    const inset = 0.75, r = parseFloat(style.borderTopLeftRadius) - inset, w = width - inset * 2, h = height - inset * 2;
    // a whole number of 4 px dot spaces, so the outline closes evenly
    const length = Math.round((2 * (w + h - 4 * r) + 2 * Math.PI * r) / 4) * 4;
    const svg = svgElement('svg', {class: 'mtk-dotted-outline', width, height, 'aria-hidden': 'true'});
    svg.append(svgElement('rect', {x: inset, y: inset, width: w, height: h, rx: r, pathLength: length}));
    return svg;
  }

  // ---------- selection ----------

  // one shape behind each card, for the caller to add: it grows into the outline and icon tab when the
  // card is selected or hovered
  function selectionOutline(card) {
    const outline = htmlElement('div', 'mtk-selection-outline');
    const tab = htmlElement('span', 'mtk-selection-tab');
    tab.append(icon('pin', 'mtk-pin-icon'), icon('swap', 'mtk-swap-icon'));
    outline.append(tab);
    const look = getComputedStyle(card);
    const box = {x: card.style.left, y: card.style.top, width: card.style.width, height: look.height, corner: look.borderTopRightRadius, tab: TAB + 'px', ring: RING + 'px', edge: card.dataset.mtkOutcome === 'failed' ? 'var(--mtk-color-critical)' : look.borderTopColor};
    for (const name in box) outline.style.setProperty('--mtk-outline-' + name, box[name]);
    return outline;
  }

  // a run has a card of its own only on an event with several
  function findCard(treeElement, id, run) {
    return (run && treeElement.querySelector(`.mtk-card[data-mtk-event="${id}"][data-mtk-run="${run}"]`)) || treeElement.querySelector(`.mtk-card[data-mtk-event="${id}"]:not([data-mtk-run])`);
  }
  // the cards a selection outlines: one, or both of a pair
  function findCards(treeElement, id, run) {
    const card = findCard(treeElement, id, run);
    if (!card) return [];
    return 'mtkPair' in card.dataset ? [...treeElement.querySelectorAll(`.mtk-card[data-mtk-event="${id}"]`)] : [card];
  }

  // an outline that was selected stays black while it slides away, the way a hovered card's does
  function markLeaving(outline) {
    if (prefersReducedMotion()) return;
    outline.dataset.mtkLeaving = '';
    const done = e => {
      if (e.propertyName !== '--mtk-outline-slide') return;
      delete outline.dataset.mtkLeaving;
      outline.removeEventListener('transitionend', done);
    };
    outline.addEventListener('transitionend', done);
  }

  // after a redraw: the cards selected before are selected again for an instant, so their outlines leave
  function animateOut(treeElement, {id, run}) {
    if (prefersReducedMotion()) return;
    for (const card of findCards(treeElement, id, run)) {
      if (card.hasAttribute('aria-current')) continue;
      const outline = card.previousElementSibling;
      outline.style.transition = card.style.transition = 'none';
      card.setAttribute('aria-current', 'true');
      // reading a style applies it
      getComputedStyle(outline).opacity;
      getComputedStyle(card).zIndex;
      outline.style.transition = card.style.transition = '';
      markLeaving(outline);
      card.removeAttribute('aria-current');
    }
  }

  function setSelected(card, selected) {
    if (selected) card.setAttribute('aria-current', 'true'); else card.removeAttribute('aria-current');
    (card.mtkLineEnds || []).forEach(show => show(selected));
  }

  // moves the outline to another card, leaving the drawing alone. Returns false when the tree has to
  // be drawn again: the card is hidden, or the one left behind is an empty result to hide again
  function select(treeElement, {currentId, currentRun, hideEmpty}) {
    const next = findCards(treeElement, currentId, currentRun);
    if (!next.length) return false;
    const last = [...treeElement.querySelectorAll('.mtk-card[aria-current]')];
    if (last.length === next.length && last.every(card => next.includes(card))) return true;
    if (hideEmpty && last.some(card => 'mtkHideable' in card.dataset)) return false;
    for (const card of last) {
      if (next.includes(card)) continue;
      markLeaving(card.previousElementSibling);
      setSelected(card, false);
    }
    for (const card of next) {
      delete card.previousElementSibling.dataset.mtkLeaving;
      setSelected(card, true);
    }
    return true;
  }

  // where the selection is: its card's centre and size, or the box around both cards of a pair
  function spot(rendered, id, run) {
    return rendered.pairs[id] || rendered.positions[run] || rendered.positions[id] || null;
  }
  // the key of the selected card among positions: its run's, or its event's; undefined when it isn't drawn
  const selectedKey = (positions, id, run) => [run, id].find(key => key && positions[key]);

  // ---------- drawing ----------

  // the tree's own tooltip: a chip with data-mtk-tip shows its words in a box like the toolbar's tooltips, under the chip,
  // at the page's size whatever the zoom, and kept on screen
  let tip = null;
  function installTreeTips() {
    if (tip) return;
    tip = htmlElement('div', 'mtk-tree-tip');
    tip.hidden = true;
    const hide = () => { tip.hidden = true; };
    document.addEventListener('pointerover', e => {
      const chip = e.target.closest && e.target.closest('[data-mtk-tip]');
      if (!chip) { hide(); return; }
      if (!tip.isConnected) document.body.append(tip);
      tip.textContent = chip.dataset.mtkTip;
      tip.hidden = false;
      const at = chip.getBoundingClientRect(), width = tip.offsetWidth, height = tip.offsetHeight, margin = 4;
      const below = at.bottom + 6 + height <= innerHeight - margin;
      tip.style.left = Math.max(margin, Math.min(innerWidth - margin - width, at.left + (at.width - width) / 2)) + 'px';
      tip.style.top = (below ? at.bottom + 6 : at.top - 6 - height) + 'px';
    });
    document.documentElement.addEventListener('pointerleave', hide);
    for (const type of ['pointerdown', 'wheel', 'scroll']) document.addEventListener(type, hide, true);
  }

  // draws the chain into treeElement. Returns the unscaled size, each card's centre, by event or run ID,
  // the current card's centre, and whether the two layouts would differ
  // options: hideEmpty, layout ('centered' or 'straight'), areaColor ('single' draws every area gray),
  // currentId, currentRun, previous ({id, run} to animate out), onSelect(id, click event, run)
  function render(treeElement, chain, options) {
    installTreeTips();
    treeElement.replaceChildren();
    const names = chain.names || {};
    const nodes = [];
    const collect = d => { nodes.push(d); d.children.forEach(collect); };
    collect(build(chain, chain.root, options.hideEmpty, options.currentId));

    const context = {currentId: options.currentId, currentRun: options.currentRun, t0: timeOf(chain.events[chain.root].created_at), root: chain.root};
    for (const d of nodes) {
      d.card = buildCard(d, context);
      d.card.style.width = d.width + 'px';
      treeElement.append(d.card);
    }
    // the order matters: each step reads what the ones before it set. Each step measures every card
    // before adding anything, as reading a size after an addition lays the whole tree out again
    const {width, height, layoutsDiffer} = arrange(treeElement, nodes, names, options.layout);
    const small = nodes.filter(d => d.small), dotted = small.map(d => dottedOutline(d.card));
    small.forEach((d, i) => d.card.append(dotted[i]));
    treeElement.prepend(drawLines(nodes, width, height));
    treeElement.prepend(drawTaskAreas(treeElement, nodes, names, options.areaColor === 'single'));
    const outlines = nodes.map(d => selectionOutline(d.card));
    nodes.forEach((d, i) => d.card.before(outlines[i]));
    if (options.previous) animateOut(treeElement, options.previous);
    treeElement.append(drawLineEnds(nodes, width, height));

    treeElement.onclick = ev => {
      const card = ev.target.closest('.mtk-card');
      // the current card does nothing
      if (card && options.onSelect && !card.hasAttribute('aria-current')) options.onSelect(card.dataset.mtkEvent, ev, card.dataset.mtkRun || null);
    };
    const positions = {};
    for (const d of nodes) positions[d.run ? d.run.id : d.e.id] = {x: d.x, y: d.y + d.height / 2, width: d.width, height: d.height};
    // a pair's box reaches from the top of the trigger to the bottom of its task's card
    const pairs = {};
    const root = nodes[0], under = root.run ? null : root.children.find(c => c.run);
    if (isPair(root.e, chain.root) && under) {
      const top = root.y, bottom = under.y + under.height;
      pairs[root.e.id] = {x: root.x, y: (top + bottom) / 2, width: Math.max(root.width, under.width), height: bottom - top};
    }
    const rendered = {width, height, positions, pairs, layoutsDiffer};
    rendered.current = spot(rendered, options.currentId, options.currentRun);
    return rendered;
  }

  // each failure's card, in time order: a failed task's own card on an event that ran several, and
  // otherwise its event's card. A trigger that ran one task stands for its pair
  function failures(chain) {
    const stops = [];
    for (const e of Object.values(chain.events)) {
      if (e.task_runs.length > 1) {
        for (const r of e.task_runs) if (taskFailed(r)) stops.push({id: e.id, run: r.id, at: timeOf(r.run_at) || timeOf(e.created_at)});
      } else if (failed(e)) stops.push({id: e.id, run: null, at: timeOf(e.created_at)});
    }
    return stops.sort((a, b) => a.at - b.at);
  }

  function stats(chain) {
    const events = Object.values(chain.events);
    return {
      empty: events.filter(hideable).length,
      failed: events.filter(failed).length,
      pending: events.filter(pending).length,
      missing: events.reduce((n, e) => n + e.children.filter(c => !chain.events[c]).length, 0),
    };
  }

  // how far the selected card's outline and tab reach past its left and right edges
  return {render, select, spot, selectedKey, stats, failures, pending, taskFailed, isResult, reach: {left: TAB + RING, right: RING}};
}

// ---------- styles ----------
// Containers set the text settings their contents inherit, and inner elements change only what differs.
// A variant or state is an attribute, so its rule outranks the element's own rule wherever it sits.
// Where several of them can change the same property of one element, they set variables instead, and
// the element's own rule reads those variables, strongest first. No rule wins by coming later.

// Design tokens. Where the look follows Polaris, a token has Polaris's name with mtk in place of p,
// and falls back to Polaris 13.9.5's value for the exported file. The rest are this toolkit's own
const TOKENS_CSS = `
:root {
  --mtk-font-family-sans: var(--p-font-family-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
  --mtk-font-family-mono: var(--p-font-family-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
  --mtk-font-size-275: var(--p-font-size-275, 0.6875rem);
  --mtk-font-size-300: var(--p-font-size-300, 0.75rem);
  --mtk-font-size-325: var(--p-font-size-325, 0.8125rem);
  --mtk-font-size-350: var(--p-font-size-350, 0.875rem);
  --mtk-font-weight-regular: var(--p-font-weight-regular, 450);
  --mtk-font-weight-medium: var(--p-font-weight-medium, 550);
  --mtk-font-weight-semibold: var(--p-font-weight-semibold, 650);
  --mtk-space-100: var(--p-space-100, 0.25rem);
  --mtk-space-200: var(--p-space-200, 0.5rem);
  --mtk-space-300: var(--p-space-300, 0.75rem);
  --mtk-space-400: var(--p-space-400, 1rem);
  --mtk-border-radius-100: var(--p-border-radius-100, 0.25rem);
  --mtk-border-radius-150: var(--p-border-radius-150, 0.375rem);
  --mtk-border-radius-200: var(--p-border-radius-200, 0.5rem);
  --mtk-border-radius-300: var(--p-border-radius-300, 0.75rem);
  --mtk-shadow-100: var(--p-shadow-100, 0 1px 0 0 rgba(26, 26, 26, 0.07));
  --mtk-color-text: var(--p-color-text, #303030);
  --mtk-color-text-secondary: var(--p-color-text-secondary, #616161);
  --mtk-color-text-caution: var(--p-color-text-caution, #4f4700);
  --mtk-color-text-critical: var(--p-color-text-critical, #8e0b21);
  --mtk-color-bg: var(--p-color-bg, #f1f1f1);
  --mtk-color-bg-surface: var(--p-color-bg-surface, #fff);
  --mtk-color-bg-surface-hover: var(--p-color-bg-surface-hover, #f7f7f7);
  --mtk-color-bg-surface-secondary: var(--p-color-bg-surface-secondary, #f7f7f7);
  --mtk-color-bg-surface-caution: var(--p-color-bg-surface-caution, #fff8db);
  --mtk-color-bg-surface-critical: var(--p-color-bg-surface-critical, #fee8eb);
  --mtk-color-border: var(--p-color-border, #e3e3e3);
  --mtk-color-border-secondary: var(--p-color-border-secondary, #ebebeb);
  --mtk-color-border-focus: var(--p-color-border-focus, #005bd3);
  --mtk-color-bg-fill-brand: var(--p-color-bg-fill-brand, #303030);
  --mtk-color-bg-fill-critical: var(--p-color-bg-fill-critical, #c70a24);
  --mtk-color-text-critical-on-bg-fill: var(--p-color-text-critical-on-bg-fill, #fffafb);
  --mtk-color-text-disabled: var(--p-color-text-disabled, #b5b5b5);
  --mtk-color-input-border: var(--p-color-input-border, #8a8a8a);

  /* the toolkit's own */
  --mtk-color-white: #fff;
  --mtk-color-text-inverse: #fff;
  --mtk-color-active: #005bd3;
  --mtk-color-critical: #dc2626;
  --mtk-color-critical-tint: #fef2f2;
  --mtk-color-critical-tint-border: #fecaca;
  --mtk-color-critical-deep: #991b1b;
  --mtk-color-critical-soft: #fee2e2;
  --mtk-color-caution-tint: #fef3c7;
  --mtk-color-caution-deep: #92400e;
  --mtk-color-info-tint: #d5ebff;
  --mtk-color-info-deep: #003a5a;
  --mtk-color-log: #0f766e;
  --mtk-shadow-popover: 0 4px 16px rgba(26, 26, 26, 0.18);
  /* the veil behind a dialog, and the dark action button hovered */
  --mtk-color-backdrop: rgba(26, 26, 26, 0.25);
  --mtk-color-primary-hover: #1a1a1a;
  /* the lift of the loading card's round X */
  --mtk-shadow-close: 0 1px 3px rgba(26, 26, 26, 0.2);
  /* the dot on a button with something new: halfway between Tailwind's teal 500 and cyan 500 */
  --mtk-color-attention: #0db7bd;
  /* a chosen option in a menu: slate, so a choice reads apart from an action's black */
  --mtk-color-chosen: #475569;
  --mtk-color-checkbox-disabled-border: #d4d4d4;
  /* a segmented control's track, and the lift of its chosen part */
  --mtk-color-segment-track: #ebebeb;
  --mtk-shadow-segment: 0 1px 2px rgba(0, 0, 0, 0.12);
  --mtk-color-canvas: #fffcf0;
  --mtk-color-canvas-dot: #ffeda4;
  --mtk-color-line: #000;
  --mtk-color-line-to-small-card: #999;
  --mtk-line-width: 2.5px;
  --mtk-color-selected: #000;
  --mtk-color-hovered: #3f4455;
  --mtk-color-task-title: #000;
  --mtk-task-area-border-width: 1.5px;
  --mtk-color-shopify-event: #e6fcd6;
  --mtk-color-shopify-event-border: #47b71b;
  /* title pills, by where the event came from */
  --mtk-color-origin-shopify: #95bf47;
  --mtk-color-origin-user: #004c94;
  --mtk-color-origin-webhook: #a333ff;
  --mtk-color-origin-schedule: #ffbb00;
  --mtk-color-origin-manual: #7a4700;
  --mtk-color-origin-app: #7a7981;
  --mtk-color-origin-error: var(--mtk-color-critical);
  --mtk-color-origin-event: #000;
  --mtk-color-origin-result: #455687;
  /* task areas: hues handed out in turn, and how strongly the fill and title show them */
  --mtk-task-hue-1: #2563eb;
  --mtk-task-hue-2: #7c3aed;
  --mtk-task-hue-3: #007a70;
  --mtk-task-hue-4: #c026d3;
  --mtk-task-hue-5: #47b71b;
  --mtk-task-hue-6: #f2a000;
  --mtk-task-hue-7: #db2777;
  --mtk-task-hue-8: #06b6d4;
  --mtk-task-fill-strength: 20%;
  --mtk-task-title-strength: 40%;
  /* all areas gray: kept, though nothing offers it */
  --mtk-gray-task-hue: #616161;
  --mtk-gray-task-fill-strength: 10%;
  --mtk-gray-task-title-strength: 20%;
  /* the panel's edge: the groove's two lines, and the shadow inside it */
  --mtk-color-groove-highlight: #fff;
  --mtk-color-groove-line: #cccac0;
  --mtk-shadow-edge: inset 10px 0 3px -10px rgba(0, 0, 0, 0.5);
}
`;

const TREE_CSS = `
/* the tree's own tooltip, as the toolbar's, on a line for each item */
.mtk-tree-tip { position: fixed; z-index: 2000; max-width: 280px; padding: 4px 8px; border-radius: var(--mtk-border-radius-200); background: var(--mtk-color-bg-surface); color: var(--mtk-color-text); box-shadow: var(--mtk-shadow-popover), 0 0 0 1px var(--mtk-color-border); font-family: var(--mtk-font-family-sans); font-size: var(--mtk-font-size-300); font-weight: 400; line-height: 1.35; white-space: pre-line; pointer-events: none; }
.mtk-tree-tip[hidden] { display: none; }
/* the tree: the text settings every card and title inherits */
.mtk-tree { position: relative; transform-origin: 0 0; font-family: var(--mtk-font-family-sans); font-size: var(--mtk-font-size-300); line-height: 1.35; color: var(--mtk-color-text); }

/* lines, their ends and task areas */
.mtk-lines, .mtk-task-areas { position: absolute; inset: 0; overflow: visible; }
.mtk-task-areas { pointer-events: none; }
.mtk-lines path { fill: none; stroke: var(--mtk-color-line); stroke-width: var(--mtk-line-width); }
.mtk-lines path[data-mtk-to-small-card] { stroke: var(--mtk-color-line-to-small-card); stroke-dasharray: calc(var(--mtk-line-width) * 2 / 3) calc(var(--mtk-line-width) * 2); stroke-linecap: round; }
/* the ends are drawn over the cards and their outlines */
.mtk-line-ends { position: absolute; left: 0; top: 0; overflow: visible; pointer-events: none; z-index: 4; fill: var(--mtk-color-line); }
.mtk-line-ends [data-mtk-to-small-card] { fill: var(--mtk-color-line-to-small-card); }
/* a flare belongs to the selection outline, so it takes the outline's color */
.mtk-line-flare { fill: var(--mtk-color-selected); }
.mtk-task-area-border { stroke-width: calc(var(--mtk-task-area-border-width) * 2); stroke-linejoin: round; }
.mtk-card-border { fill: none; stroke-width: 2px; }
/* a task's title is a band across the top of its area */
.mtk-task-title { position: absolute; display: flex; align-items: center; justify-content: center; box-sizing: border-box; width: max-content; transform: translateX(-50%); padding: 2px 10px; color: var(--mtk-color-task-title); clip-path: inset(-2px -2px 0); font-weight: var(--mtk-font-weight-semibold); line-height: 1.3; text-align: center; text-wrap: balance; pointer-events: none; }

/* a card. Its background and border come from the first of its states that sets one:
   in a task area, failed, the first card, then where its event came from */
.mtk-card { position: absolute; z-index: 1; box-sizing: border-box; display: grid; gap: var(--mtk-space-100); padding: var(--mtk-space-200);
  background: var(--mtk-card-failed-background, var(--mtk-card-origin-background, var(--mtk-color-bg-surface)));
  border: 1px solid var(--mtk-card-area-border, var(--mtk-card-failed-border, var(--mtk-card-trigger-border, var(--mtk-card-origin-border, var(--mtk-color-border)))));
  border-radius: 9px; cursor: pointer; transition: z-index 0s linear 200ms; }
.mtk-card[data-mtk-origin="shopify"] { --mtk-pill-color: var(--mtk-color-origin-shopify); }
.mtk-card[data-mtk-origin="user"] { --mtk-pill-color: var(--mtk-color-origin-user); --mtk-card-origin-border: var(--mtk-pill-color); }
.mtk-card[data-mtk-origin="webhook"] { --mtk-pill-color: var(--mtk-color-origin-webhook); }
.mtk-card[data-mtk-origin="schedule"] { --mtk-pill-color: var(--mtk-color-origin-schedule); }
.mtk-card[data-mtk-origin="manual"] { --mtk-pill-color: var(--mtk-color-origin-manual); }
.mtk-card[data-mtk-origin="app"] { --mtk-pill-color: var(--mtk-color-origin-app); }
.mtk-card[data-mtk-origin="error"] { --mtk-pill-color: var(--mtk-color-origin-error); }
.mtk-card[data-mtk-origin="event"] { --mtk-pill-color: var(--mtk-color-origin-event); }
/* an action's result: its pill is outlined in its color, with a pale tint of it behind */
.mtk-card[data-mtk-origin="result"] { --mtk-pill-color: var(--mtk-color-origin-result); --mtk-pill-result-background: color-mix(in srgb, var(--mtk-pill-color) 10%, var(--mtk-color-white)); --mtk-pill-result-text: var(--mtk-pill-color); --mtk-pill-result-outline: var(--mtk-pill-color); }
/* a Shopify event's own card is green; its tasks' cards are not */
.mtk-card[data-mtk-origin="shopify"]:not([data-mtk-run]) { --mtk-card-origin-background: var(--mtk-color-shopify-event); --mtk-card-origin-border: var(--mtk-color-shopify-event-border); }
.mtk-card[data-mtk-outcome="failed"] { box-shadow: 0 0 0 1px var(--mtk-color-critical); --mtk-card-failed-background: var(--mtk-color-critical-tint); --mtk-card-failed-border: var(--mtk-color-critical); --mtk-pill-failed-background: var(--mtk-color-critical); --mtk-pill-failed-text: var(--mtk-color-text-inverse); --mtk-pill-failed-outline: transparent; }
/* the first card's border is a light shade of its own border color, or of its pill's */
.mtk-card[data-mtk-trigger] { --mtk-card-trigger-border: color-mix(in srgb, var(--mtk-card-origin-border, var(--mtk-pill-color)) 35%, var(--mtk-card-origin-background, var(--mtk-color-white))); }
/* where a task area is behind the card, the area draws its border */
.mtk-card[data-mtk-in-task-area] { --mtk-card-area-border: transparent; }
/* a small no-actions card: a dotted outline instead of a border, with the padding making up for it; only the text is faded */
.mtk-card[data-mtk-size="small"] { gap: 0; border: 0; background: transparent; padding: calc(var(--mtk-space-100) + 1.5px) calc(var(--mtk-space-200) + 1.5px); }
.mtk-card[data-mtk-size="small"] > :not(.mtk-dotted-outline) { opacity: 0.7; }
/* the white stops inside the dotted line, so the canvas shows through its gaps */
.mtk-card[data-mtk-size="small"]::before { content: ""; position: absolute; inset: 1.5px; z-index: -1; border-radius: 7.5px; background: var(--mtk-color-bg-surface); }
.mtk-dotted-outline { position: absolute; left: 0; top: 0; pointer-events: none; fill: none; stroke: var(--mtk-color-line-to-small-card); stroke-width: 1.5; stroke-dasharray: 1 3; stroke-linecap: round; }
/* the selected card, and a hovered one, rise over their neighbors' outlines at once and sink after them */
.mtk-card[aria-current], .mtk-card:hover { z-index: 3; transition: none; }

/* the selection outline: one shape behind each card makes the outline and the icon tab, black for the
   selected card and slate for a hovered one. --mtk-outline-slide is how far the tab side is out, and
   --mtk-outline-rim the outline's width */
@property --mtk-outline-slide { syntax: '<length>'; inherits: false; initial-value: 0px; }
@property --mtk-outline-rim { syntax: '<length>'; inherits: false; initial-value: 0px; }
.mtk-selection-outline { --mtk-outline-slide: 0px; --mtk-outline-rim: 0px; position: absolute; z-index: 2;
  left: calc(var(--mtk-outline-x) - var(--mtk-outline-edge-width, 0px) - var(--mtk-outline-slide) - var(--mtk-outline-rim));
  top: calc(var(--mtk-outline-y) - var(--mtk-outline-edge-width, 0px) - var(--mtk-outline-rim));
  width: calc(var(--mtk-outline-width) + var(--mtk-outline-edge-width, 0px) * 2 + var(--mtk-outline-slide) + var(--mtk-outline-rim) * 2);
  height: calc(var(--mtk-outline-height) + var(--mtk-outline-edge-width, 0px) * 2 + var(--mtk-outline-rim) * 2);
  border-radius: calc(var(--mtk-outline-corner) + var(--mtk-outline-edge-width, 0px) + var(--mtk-outline-rim));
  background: var(--mtk-color-hovered); color: var(--mtk-color-text-inverse); opacity: 0; pointer-events: none; cursor: pointer;
  transition: --mtk-outline-slide 200ms cubic-bezier(0.22, 1, 0.36, 1), --mtk-outline-rim 0s linear 200ms, opacity 60ms ease-out; }
.mtk-selection-outline:has(+ .mtk-card:hover) { --mtk-outline-slide: var(--mtk-outline-tab); --mtk-outline-rim: var(--mtk-outline-ring); opacity: 1; transition: --mtk-outline-slide 200ms cubic-bezier(0.22, 1, 0.36, 1), --mtk-outline-rim 0s, opacity 60ms ease-out; }
/* the selected card's outline is black, and takes the mouse so that it shows the card's pointer; it stays black as it leaves */
.mtk-selection-outline:has(+ .mtk-card[aria-current]) { --mtk-outline-slide: var(--mtk-outline-tab); --mtk-outline-rim: var(--mtk-outline-ring); opacity: 1; background: var(--mtk-color-selected); pointer-events: auto; }
.mtk-selection-outline[data-mtk-leaving] { background: var(--mtk-color-selected); }
/* a failed card's border reaches outside the card, so the shape starts outside it and draws it again */
.mtk-selection-outline:has(+ .mtk-card[data-mtk-outcome="failed"]) { --mtk-outline-edge-width: 1px; }
/* the white between the card and the outline, over the border a task area draws, and inside a dotted line */
.mtk-selection-outline::after { content: ""; --mtk-outline-slide: inherit; --mtk-outline-rim: inherit; position: absolute; box-sizing: border-box; left: calc(var(--mtk-outline-slide) + var(--mtk-outline-rim)); top: var(--mtk-outline-rim); width: calc(var(--mtk-outline-width) + var(--mtk-outline-edge-width, 0px) * 2); height: calc(var(--mtk-outline-height) + var(--mtk-outline-edge-width, 0px) * 2); border: var(--mtk-outline-edge-width, 0px) solid var(--mtk-outline-edge); border-radius: calc(var(--mtk-outline-corner) + var(--mtk-outline-edge-width, 0px)); background: var(--mtk-color-bg-surface); }
/* the tab's icon centres in the whole strip, the outline included: a pin on the selected card, a swap on a hovered one */
.mtk-selection-tab { position: absolute; left: calc(var(--mtk-outline-ring) / 2); top: 50%; width: var(--mtk-outline-tab); height: 24.62px; transform: translateY(-50%); }
.mtk-selection-tab svg { position: absolute; left: calc(50% - 12.31px); top: 0; width: 24.62px; height: 24.62px; fill: currentColor; }
.mtk-pin-icon { display: none; }
.mtk-selection-outline:is(:has(+ .mtk-card[aria-current]), [data-mtk-leaving]) .mtk-pin-icon { display: block; }
.mtk-selection-outline:is(:has(+ .mtk-card[aria-current]), [data-mtk-leaving]) .mtk-swap-icon { display: none; }
@media (prefers-reduced-motion: reduce) { .mtk-card, .mtk-selection-outline { transition: none !important; } }

/* inside a card */
.mtk-card-header { display: flex; justify-content: space-between; align-items: center; gap: var(--mtk-space-100); }
/* where the event came from, in a pill of its color: outlined on an action's result, red on a failed card,
   and plain text on a small card, which has no room for a pill */
.mtk-origin-pill { display: inline-flex; align-items: center; gap: 4px; padding: 1px 8px; border-radius: 999px; font-size: var(--mtk-font-size-275); font-weight: var(--mtk-font-weight-semibold); line-height: 14px; white-space: nowrap;
  background: var(--mtk-pill-failed-background, var(--mtk-pill-result-background, var(--mtk-pill-color)));
  color: var(--mtk-pill-failed-text, var(--mtk-pill-result-text, var(--mtk-color-text-inverse)));
  box-shadow: inset 0 0 0 1px var(--mtk-pill-failed-outline, var(--mtk-pill-result-outline, transparent)); }
.mtk-origin-pill:has(> .mtk-icon) { padding-left: 4px; gap: 1px; }
.mtk-origin-pill .mtk-icon { width: 12px; height: 12px; }
.mtk-card[data-mtk-size="small"] .mtk-origin-pill { display: inline; padding: 0; background: none; box-shadow: none; color: var(--mtk-color-text-secondary); white-space: normal; }
.mtk-card[data-mtk-size="small"] .mtk-origin-pill .mtk-icon { display: none; }
.mtk-card-time { color: var(--mtk-color-text-secondary); font-variant-numeric: tabular-nums; white-space: nowrap; }
.mtk-card-topic, .mtk-order-number { font-size: var(--mtk-font-size-325); font-weight: var(--mtk-font-weight-semibold); }
.mtk-card-topic { overflow-wrap: anywhere; }
.mtk-task-count, .mtk-missing-note, .mtk-nothing-note { color: var(--mtk-color-text-secondary); }
.mtk-nothing-note { font-style: italic; }
/* a failed task run's error, in the failed chips' dark red, at most two lines */
.mtk-failure-note { color: var(--mtk-color-critical-deep); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; }
.mtk-icon { flex: none; width: 15.6px; height: 15.6px; fill: currentColor; }

/* a run's actions and log count, as chips */
.mtk-run-contents, .mtk-badges { display: flex; flex-wrap: wrap; gap: 3px; }
.mtk-run-contents > .mtk-nothing-note { width: 100%; }
/* 2 px before the icon, and the gap's 1 px after it; an icon takes the chip's text color unless a chip says otherwise */
.mtk-chip { display: inline-flex; align-items: flex-start; gap: 1px; max-width: 100%; box-sizing: border-box; padding: 1px 6px 1px 2px; border-radius: var(--mtk-border-radius-150); background: var(--mtk-color-bg-surface-secondary); border: 1px solid var(--mtk-color-border-secondary); line-height: 1.25; }
/* a long name never widens its card */
.mtk-chip-label { min-width: 0; overflow-wrap: anywhere; }
.mtk-chip[data-mtk-kind="action"]:not([data-mtk-outcome="failed"]) > .mtk-icon { color: var(--mtk-color-text-secondary); }
.mtk-chip[data-mtk-outcome="failed"] { background: var(--mtk-color-critical-tint); border-color: var(--mtk-color-critical-tint-border); color: var(--mtk-color-critical-deep); }
/* a task run's logs, tinted so they read apart from actions */
.mtk-chip[data-mtk-kind="log"] { background: color-mix(in srgb, var(--mtk-color-log) 10%, var(--mtk-color-white)); border-color: color-mix(in srgb, var(--mtk-color-log) 25%, var(--mtk-color-white)); color: var(--mtk-color-log); }
/* how many times an action ran, after its name */
.mtk-chip-count { font-weight: var(--mtk-font-weight-semibold); }
/* the wait an Event action asked for, after a clock. The action then fills the card's width, so the wait sits at its right edge, on the last line when there is room */
.mtk-scheduled-wait { float: right; display: inline-flex; align-items: center; gap: 1px; margin: 0 0 1px 4px; padding: 0 3px; border-radius: 6px; background: var(--mtk-color-caution-tint); color: var(--mtk-color-caution-deep); white-space: nowrap; }
.mtk-chip:has(.mtk-scheduled-wait) { width: 100%; padding-right: 2px; }
.mtk-chip:has(.mtk-scheduled-wait) > .mtk-chip-label { flex: 1; display: flow-root; }

/* badges for a failed, pending or waiting event; a badge with a clock has less room before it */
.mtk-badge { display: inline-flex; align-items: center; gap: 1px; padding: 1px var(--mtk-space-200); border-radius: var(--mtk-border-radius-150); font-weight: var(--mtk-font-weight-medium); line-height: 1.25; }
.mtk-badge:has(> .mtk-icon) { padding-left: 3px; }
/* a retried run: outlined, bold, one line */
.mtk-badge:is([data-mtk-tone="retried-failed"], [data-mtk-tone="retried"]) { font-weight: var(--mtk-font-weight-semibold); white-space: nowrap; }
.mtk-badge[data-mtk-tone="retried-failed"] { background: var(--mtk-color-critical-tint); color: var(--mtk-color-critical-deep); box-shadow: inset 0 0 0 1px var(--mtk-color-critical-deep); }
.mtk-badge[data-mtk-tone="retried"] { color: var(--mtk-color-text); box-shadow: inset 0 0 0 1px var(--mtk-color-text); }
/* failed actions on a card whose run worked */
.mtk-badge[data-mtk-tone="critical-soft"] { background: var(--mtk-color-critical-soft); color: var(--mtk-color-critical-deep); }
.mtk-badge[data-mtk-tone="caution"] { background: var(--mtk-color-caution-tint); color: var(--mtk-color-caution-deep); }
/* a task run under way: the pale Polaris info blue */
.mtk-badge[data-mtk-tone="info"] { background: var(--mtk-color-info-tint); color: var(--mtk-color-info-deep); }
`;

// ---------- canvas ----------

// a cream canvas with a fine dot grid, no scrollbars
const CANVAS_CSS = `
.mtk-canvas { position: relative; overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; cursor: grab; background-color: var(--mtk-color-canvas); background-image: radial-gradient(circle, var(--mtk-color-canvas-dot) 0.1px, transparent 0.6px); background-size: 3px 3px; outline: none; }
.mtk-canvas[data-mtk-dragging], .mtk-canvas[data-mtk-dragging] :is(.mtk-card, .mtk-selection-outline) { cursor: grabbing; }
.mtk-canvas .mtk-tree { position: absolute; left: 0; top: 0; }
`;

// pan and zoom for the tree, modelled on Make's scenario canvas. scrolling returns 'move' or 'zoom'; reading returns the
// size the tree opens at
function createCanvasView(canvas, content, {onZoom, scrolling = () => 'zoom', reading = () => 1} = {}) {
  const MIN_SCALE = 0.15, MAX_SCALE = 2, DRAG_PX = 4, GLIDE_MS = 250, MARGIN = 16;
  // the room the view keeps past the chain's edges when it moves by itself: a share of its size, within px limits
  const EDGE_SHARE = 0.1, EDGE_MIN = 24, EDGE_MAX = 96;
  // the view's offset and scale, and the content's unscaled size
  let x = 0, y = 0, scale = 1, contentWidth = 0, contentHeight = 0;
  // where a glide under way ends
  let glide = null, glideTo = null, pointerInside = false;

  const clampScale = v => Math.min(MAX_SCALE, Math.max(MIN_SCALE, v));
  const viewWidth = () => canvas.clientWidth;
  const viewHeight = () => canvas.clientHeight;
  // the dots keep their size on screen; the grid moves with whatever is mid-view, by a drag or a zoom
  const grid = {x: 0, y: 0};
  let seen = null;
  function apply() {
    content.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    if (seen) {
      const middleX = viewWidth() / 2, middleY = viewHeight() / 2;
      grid.x += x + (middleX - seen.x) / seen.scale * scale - middleX;
      grid.y += y + (middleY - seen.y) / seen.scale * scale - middleY;
    }
    seen = {x, y, scale};
    canvas.style.backgroundPosition = grid.x + 'px ' + grid.y + 'px';
    if (onZoom) onZoom(scale);
  }
  function stopGlide() {
    if (glide) cancelAnimationFrame(glide);
    glide = glideTo = null;
  }

  function zoomAt(factor, px, py) {
    stopGlide();
    const next = clampScale(scale * factor);
    x = px - (px - x) * (next / scale);
    y = py - (py - y) * (next / scale);
    scale = next;
    apply();
  }
  // the zoom changes along with the position, so every point travels in a straight line
  function moveTo(toX, toY, animate, toScale = scale) {
    stopGlide();
    if (!animate || prefersReducedMotion()) { x = toX; y = toY; scale = toScale; apply(); return; }
    const fromX = x, fromY = y, fromScale = scale, started = performance.now();
    const step = now => {
      const t = Math.min(1, Math.max(0, (now - started) / GLIDE_MS));
      const eased = 1 - Math.pow(1 - t, 3);
      x = fromX + (toX - fromX) * eased;
      y = fromY + (toY - fromY) * eased;
      scale = fromScale + (toScale - fromScale) * eased;
      apply();
      glide = t < 1 ? requestAnimationFrame(step) : null;
      if (!glide) glideTo = null;
    };
    glideTo = {x: toX, y: toY, scale: toScale};
    glide = requestAnimationFrame(step);
  }

  // plain scrolling moves or zooms, as Navigation says; Cmd or Ctrl with it, and a pinch, always zoom
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? viewHeight() : 1;
    const dx = e.deltaX * unit, dy = e.deltaY * unit;
    const box = canvas.getBoundingClientRect();
    const px = e.clientX - box.left, py = e.clientY - box.top;
    if (e.ctrlKey || e.metaKey) {
      zoomAt(Math.min(1.5, Math.max(0.66, Math.exp(-dy * 0.01))), px, py);
    } else if (scrolling() === 'zoom') {
      // one notch is one zoom step, however small its pixel delta
      const notches = e.wheelDeltaY ? e.wheelDeltaY / 120 : -dy / 100;
      zoomAt(Math.pow(1.15, Math.min(3, Math.max(-3, notches))), px, py);
    } else {
      stopGlide();
      x -= dx;
      y -= dy;
      apply();
    }
  }, {passive: false});

  // drag anywhere to pan, left or middle button; a click without a drag still reaches the cards
  let drag = null, suppressClick = false;
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0 && e.button !== 1) return;
    if (e.button === 1) e.preventDefault();
    suppressClick = false;
    drag = {id: e.pointerId, startX: e.clientX, startY: e.clientY, fromX: x, fromY: y, moved: false};
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.startX, dy = e.clientY - drag.startY;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < DRAG_PX) return;
      drag.moved = true;
      stopGlide();
      canvas.setPointerCapture(e.pointerId);
      canvas.dataset.mtkDragging = '';
    }
    x = drag.fromX + dx;
    y = drag.fromY + dy;
    apply();
  });
  const endDrag = e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.moved) suppressClick = true;
    delete canvas.dataset.mtkDragging;
    drag = null;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('click', e => {
    if (suppressClick) { e.stopPropagation(); e.preventDefault(); suppressClick = false; }
  }, true);
  canvas.addEventListener('auxclick', e => { if (e.button === 1) e.preventDefault(); });

  // + and - zoom while the pointer is over the canvas
  canvas.addEventListener('pointerenter', () => { pointerInside = true; });
  canvas.addEventListener('pointerleave', () => { pointerInside = false; });
  document.addEventListener('keydown', e => {
    if (!pointerInside || e.ctrlKey || e.metaKey || e.altKey) return;
    const target = e.target;
    if (target && (target.isContentEditable || /^(input|textarea|select)$/i.test(target.tagName))) return;
    if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomAt(1.25, viewWidth() / 2, viewHeight() / 2); }
    if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomAt(0.8, viewWidth() / 2, viewHeight() / 2); }
  });

  // keep the centre of the view in place when the panel is resized
  let lastWidth = viewWidth(), lastHeight = viewHeight(), held = false;
  new ResizeObserver(() => {
    const width = viewWidth(), height = viewHeight();
    if (lastWidth && lastHeight && !held) { x += (width - lastWidth) / 2; y += (height - lastHeight) / 2; apply(); }
    lastWidth = width;
    lastHeight = height;
  }).observe(canvas);

  // points passed in are in the content's coordinates; screen points are measured from the canvas's corner
  const toScreen = (cx, cy) => ({x: x + cx * scale, y: y + cy * scale});
  // move the view so a content point lands on a screen point
  function pin(cx, cy, sx, sy) {
    stopGlide();
    x = sx - cx * scale;
    y = sy - cy * scale;
    apply();
  }
  // the size the tree opens at and a double-click zooms to
  const readingScale = () => clampScale(reading());
  // room kept between the chain and the view's edge: a share of the view, within limits
  const padFor = size => Math.min(EDGE_MAX, Math.max(EDGE_MIN, size * EDGE_SHARE));
  // a view position moved so the chain doesn't stop short of an edge: along a side where the chain
  // fits, it's centred, and otherwise its edges stay outside the padding
  function settle(toX, toY, s) {
    const along = (to, view, content) => {
      const pad = padFor(view), size = content * s;
      if (size + pad * 2 <= view) return (view - size) / 2;
      return Math.min(pad, Math.max(view - pad - size, to));
    };
    return [along(toX, viewWidth(), contentWidth), along(toY, viewHeight(), contentHeight)];
  }
  // a height in the middle of the view, moved sideways only as far as it takes to show the span from left to right,
  // kept to the chain's edges
  function followTarget(left, right, cy) {
    const from = glideTo || {x};
    let toX = from.x;
    if (toX + right * scale > viewWidth() - MARGIN) toX = viewWidth() - MARGIN - right * scale;
    if (toX + left * scale < MARGIN) toX = MARGIN - left * scale;
    return settle(toX, viewHeight() / 2 - cy * scale, scale);
  }
  // a point in the middle of the view at the reading size, kept to the chain's edges; at that size already, as follow
  function zoomTo(left, right, cy) {
    const s = readingScale();
    if (Math.abs(s - (glideTo || {scale}).scale) < 0.005) { follow(left, right, cy); return; }
    const [toX, toY] = settle(viewWidth() / 2 - (left + right) / 2 * s, viewHeight() / 2 - cy * s, s);
    moveTo(toX, toY, true, s);
  }
  function follow(left, right, cy) {
    const [toX, toY] = followTarget(left, right, cy);
    moveTo(toX, toY, true);
  }
  // whether the view is, or is gliding to, where follow would take it
  function followed(left, right, cy) {
    const at = glideTo || {x, y, scale};
    if (Math.abs(at.scale - scale) > 0.005) return false;
    const [toX, toY] = followTarget(left, right, cy);
    return Math.abs(at.x - toX) < 2 && Math.abs(at.y - toY) < 2;
  }
  // all of the content in view
  function fit(animate) {
    const s = clampScale(Math.min(1, (viewWidth() - MARGIN * 2) / contentWidth, (viewHeight() - MARGIN * 2) / contentHeight));
    moveTo((viewWidth() - contentWidth * s) / 2, (viewHeight() - contentHeight * s) / 2, animate, s);
  }

  return {
    toScreen, pin, zoomTo, follow, followed, fit,
    // glide a point to the middle of the view at the current zoom, kept to the chain's edges
    center(cx, cy) {
      const [toX, toY] = settle(viewWidth() / 2 - cx * scale, viewHeight() / 2 - cy * scale, scale);
      moveTo(toX, toY, true);
    },
    get scale() { return scale; },
    // one 1% step in or out, around the middle of the view
    step(way) {
      const next = clampScale((Math.round(scale * 100) + way) / 100);
      zoomAt(next / scale, viewWidth() / 2, viewHeight() / 2);
    },
    setSize(width, height) { contentWidth = width; contentHeight = height; },
    // while held, a resize leaves the view to the caller
    hold(on) { held = on; },
    // the first view: the selected card in the middle at the reading size, kept to the chain's edges; all of the
    // content when nothing is selected
    open(at) {
      if (!at) { fit(false); return; }
      const s = readingScale();
      const [toX, toY] = settle(viewWidth() / 2 - at.x * s, viewHeight() / 2 - at.y * s, s);
      moveTo(toX, toY, false, s);
    },
    // remembers where the cards are on screen, nearest the middle first. After a redraw, the returned
    // function puts the first of them that is still there back in its place
    holdMiddle(positions) {
      const away = p => Math.hypot(p.at.x - viewWidth() / 2, p.at.y - viewHeight() / 2);
      const before = Object.entries(positions).map(([id, p]) => ({id, at: toScreen(p.x, p.y)})).sort((a, b) => away(a) - away(b));
      return next => {
        const card = before.find(c => next[c.id]);
        if (card) pin(next[card.id].x, next[card.id].y, card.at.x, card.at.y);
      };
    },
    // remembers where a card's top is on screen, when any of the card shows. After a redraw, the returned function puts
    // its top back in that place, so a card that grew grows downward; it gives false when the card is gone
    holdCard(id, positions) {
      const p = positions[id];
      if (!p) return null;
      const at = toScreen(p.x, p.y - p.height / 2), half = p.width * scale / 2;
      if (at.x + half < 0 || at.x - half > viewWidth() || at.y + p.height * scale < 0 || at.y > viewHeight()) return null;
      return next => {
        const q = next[id];
        if (!q) return false;
        pin(q.x, q.y - q.height / 2, at.x, at.y);
        return true;
      };
    },
    // the view held still across a redraw: the selected card in its place when any of it is on screen, and otherwise
    // the card nearest the middle
    holdView(positions, selected) {
      const card = selected ? this.holdCard(selected, positions) : null, middle = this.holdMiddle(positions);
      return next => { if (!(card && card(next))) middle(next); };
    },
    // glide to a card only when part of it is off screen or its centre is near an edge; a little above the middle of a tall view
    ensureVisible(cx, cy, width = 0, height = 0) {
      const near = 60, at = toScreen(cx, cy), halfWidth = width * scale / 2 + MARGIN, halfHeight = height * scale / 2 + MARGIN;
      const cut = at.x - halfWidth < 0 || at.x + halfWidth > viewWidth() || at.y - halfHeight < 0 || at.y + halfHeight > viewHeight();
      if (!(cut || at.x < near || at.x > viewWidth() - near || at.y < near || at.y > viewHeight() - near)) return;
      const [toX, toY] = settle(viewWidth() / 2 - cx * scale, Math.min(viewHeight() / 2, viewHeight() / 3 + 40) - cy * scale, scale);
      moveTo(toX, toY, true);
    },
  };
}

// ---------- buttons ----------

function createControls() {
  // the label shows as a tooltip, except on a button whose menu opens as the mouse comes over it
  function setLabel(button, label) {
    if (!('mtkHoverMenu' in button.dataset)) button.dataset.mtkTooltip = label;
    button.setAttribute('aria-label', label);
  }
  function setIcon(button, name, label) {
    button.replaceChildren(icon(name));
    setLabel(button, label);
  }
  function iconButton(name, label, onClick) {
    const button = htmlElement('button', 'mtk-icon-button');
    button.type = 'button';
    setIcon(button, name, label);
    if (onClick) button.addEventListener('click', onClick);
    return button;
  }

  // an icon that drops down a list of choices. Its button has a tooltip, and a click opens or closes the list. With hover,
  // there's no tooltip: a mouse over the button opens the list, which closes a moment after the mouse leaves both, and a
  // click, a tap or the keyboard opens it too. Choosing a plain button in it, Escape or a press elsewhere closes it, and
  // choosing a setting leaves it open. onOpen runs as the list opens
  const MENU_CLOSE_DELAY = 250;
  // onClick, when given, is what a click on the button does, in place of opening the list
  function menu(name, label, items, hover, onOpen, onClick) {
    const wrapper = htmlElement('span', 'mtk-menu'), list = htmlElement('div', 'mtk-menu-list');
    let closing = null;
    const show = open => {
      clearTimeout(closing);
      // a grayed-out button's menu doesn't open
      if (open && button.disabled) open = false;
      list.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
      if (open && onOpen) onOpen();
    };
    const button = iconButton(name, label, () => (onClick ? onClick() : show(hover || list.hidden)));
    button.setAttribute('aria-haspopup', 'menu');
    if (hover) {
      button.dataset.mtkHoverMenu = '';
      delete button.dataset.mtkTooltip;
      const byMouse = e => e.pointerType === 'mouse' || e.pointerType === 'pen';
      wrapper.addEventListener('pointerenter', e => { if (byMouse(e)) show(true); });
      wrapper.addEventListener('pointerleave', e => {
        if (!byMouse(e) || list.hidden) return;
        clearTimeout(closing);
        closing = setTimeout(() => show(false), MENU_CLOSE_DELAY);
      });
      // another button in the same group closes it at once
      wrapper.mtkClose = () => show(false);
    }
    list.setAttribute('role', 'menu');
    list.append(...items);
    list.addEventListener('click', e => { if (e.target.closest('button') && !e.target.closest('[data-mtk-keep-open]')) show(false); });
    document.addEventListener('pointerdown', e => { if (!wrapper.contains(e.target)) show(false); }, true);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') show(false); });
    show(false);
    wrapper.append(button, list);
    return wrapper;
  }
  // a dialog over what it belongs to, on a gray veil: a press on the veil or Escape closes it
  function dialog(label, close) {
    const box = htmlElement('div', 'mtk-dialog-backdrop');
    box.hidden = true;
    const panel = htmlElement('div', 'mtk-dialog');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', label);
    box.append(panel);
    box.addEventListener('pointerdown', e => { if (e.target === box) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) close(); });
    return {box, dialog: panel};
  }
  // words with **keywords** in bold
  function richText(text) {
    return String(text).split('**').map((part, i) => (i % 2 ? htmlElement('strong', null, part) : document.createTextNode(part)));
  }
  // a menu section: a heading in capitals right on top of what it holds
  function menuSection(heading, ...items) {
    const section = htmlElement('div', 'mtk-menu-section');
    section.append(htmlElement('p', 'mtk-menu-heading', heading), ...items);
    return section;
  }
  // one of a set, as its icon and words. The chosen one is a slate pill, so a choice reads apart from an action
  function option(label, onClick, iconName) {
    const item = htmlElement('button', 'mtk-menu-option');
    item.type = 'button';
    item.setAttribute('role', 'menuitemradio');
    item.dataset.mtkKeepOpen = '';
    const picture = icon(iconName);
    picture.dataset.mtkIcon = iconName;
    item.append(picture, htmlElement('span', 'mtk-menu-option-label'));
    item.lastChild.append(...richText(label));
    item.addEventListener('click', onClick);
    return item;
  }
  // a set of options, stacked
  function options(...items) {
    const list = htmlElement('div', 'mtk-menu-options');
    list.append(...items);
    return list;
  }
  // a flat checkbox: a gray hairline square, solid dark with a white tick when on
  function checkbox(label, onClick, role = 'checkbox') {
    const item = htmlElement('button', 'mtk-checkbox');
    item.type = 'button';
    item.setAttribute('role', role);
    item.dataset.mtkKeepOpen = '';
    const box = htmlElement('span', 'mtk-checkbox-box');
    box.append(icon('tick'));
    item.append(box, htmlElement('span', 'mtk-checkbox-label'));
    item.lastChild.append(...richText(label));
    item.addEventListener('click', onClick);
    return item;
  }
  const setChecked = (item, on) => item.setAttribute('aria-checked', String(!!on));
  // a small note under what it explains, which wraps to the menu's width instead of widening it
  const menuNote = text => {
    const note = htmlElement('div', 'mtk-menu-note');
    if (text) note.append(...richText(text));
    return note;
  };

  // what plain scrolling does: 'move', which a saved 'pan' was, or 'zoom'
  const scrollMode = value => (value === 'move' || value === 'pan' ? 'move' : 'zoom');
  // the key that turns scrolling into zooming, by its name on this system
  function zoomKey() {
    const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    return /mac/i.test(platform) ? '⌘' : 'Ctrl';
  }
  const NAVIGATION = [['move', '**Pan** when scrolling', 'move'], ['zoom', '**Zoom** when scrolling', 'zoomIn']];
  // the Navigation section of Settings: the two choices, and a note saying how to do the other thing
  function navigationSection(values, onChange) {
    const items = NAVIGATION.map(([mode, label, iconName]) => option(label, () => { onChange('scrolling', mode); sync(); }, iconName));
    const note = menuNote();
    function sync() {
      const mode = scrollMode(values.scrolling);
      NAVIGATION.forEach(([value], i) => setChecked(items[i], mode === value));
      note.replaceChildren(...richText('Click and drag to **Pan**.'));
      if (mode === 'move') note.append(htmlElement('br'), ...richText('Hold ' + zoomKey() + ' while scrolling to **Zoom**.'));
    }
    sync();
    return menuSection('Navigation', options(...items), note);
  }

  // the tree's canvas view, with the buttons that change only the view
  // values holds hideEmpty, layout, scrolling and readingZoom; selected returns the current card's centre and size, and reach how far
  // its outline reaches past its sides; onScale hears every change of zoom
  const LAYOUTS = [['centered', '**Balance** branches'], ['straight', '**Align** on longest branch']];
  // whether results with no actions are hidden, its words and its icon
  const EMPTY = [[false, '**Show** empty results', 'shown'], [true, '**Hide** empty results', 'hidden']];
  function viewButtons({canvas, tree, values, onChange, selected, reach = {left: 0, right: 0}, onScale}) {
    // each menu's button shows the choice in use, and its list marks it
    const layoutChoices = LAYOUTS.map(([name, label]) => option(label, () => change('layout', name), name));
    // a click on either button moves to its next choice; the mouse over it still opens the list
    const nextLayout = () => change('layout', LAYOUTS[(LAYOUTS.findIndex(([name]) => name === (values.layout || 'centered')) + 1) % LAYOUTS.length][0]);
    const layoutMenu = menu('centered', 'Layout', [options(...layoutChoices)], true, () => sameWidth(), nextLayout);
    const layout = layoutMenu.querySelector('.mtk-icon-button');
    const emptyChoices = EMPTY.map(([hide, label, name]) => option(label, () => change('hideEmpty', hide), name));
    const emptyMenu = menu('shown', 'Empty Results', [options(...emptyChoices)], true, () => sameWidth(), () => change('hideEmpty', !values.hideEmpty));
    const empty = emptyMenu.querySelector('.mtk-icon-button');
    // following: a click on a card glides it into place. It stays on until the button turns it off
    let following = true;
    const setFollowing = on => { following = on; focus.toggleAttribute('data-mtk-tracking', on); };
    // the selected card's span from left to right, with its outline, and its height
    const span = () => {
      const at = selected();
      return at && [at.x - at.width / 2 - reach.left, at.x + at.width / 2 + reach.right, at.y];
    };
    // turns following on and glides the card into place; with following on, glides it back, or turns following off
    // when it's in place. The clicks of a double-click leave it to the double-click
    const focus = iconButton('focus', 'Follow Selection', ev => {
      const at = span();
      if (ev.detail > 1 || !at) return;
      if (following && view.followed(...at)) { setFollowing(false); return; }
      setFollowing(true);
      view.follow(...at);
    });
    focus.addEventListener('dblclick', () => {
      const at = span();
      if (!at) return;
      setFollowing(true);
      view.zoomTo(...at);
    });
    setFollowing(true);
    const fit = iconButton('fit', 'Zoom to Fit', () => view.fit(true));
    const view = createCanvasView(canvas, tree, {onZoom: onScale, scrolling: () => scrollMode(values.scrolling), reading: () => (values.readingZoom || 100) / 100});
    function sync() {
      setIcon(layout, values.layout === 'straight' ? 'straight' : 'centered', 'Layout');
      LAYOUTS.forEach(([name], i) => setChecked(layoutChoices[i], values.layout === name));
      setIcon(empty, values.hideEmpty ? 'hidden' : 'shown', 'Empty Results');
      EMPTY.forEach(([hide], i) => setChecked(emptyChoices[i], !!values.hideEmpty === hide));
    }
    function change(name, value) {
      onChange(name, value);
      sync();
      sameWidth();
    }
    // the two menus take the wider one's width, so moving between them doesn't jolt
    function sameWidth() {
      const lists = [emptyMenu, layoutMenu].map(m => m.querySelector('.mtk-menu-list'));
      const widths = lists.map(list => {
        const closed = list.hidden;
        list.style.width = '';
        if (closed) { list.style.visibility = 'hidden'; list.hidden = false; }
        const width = parseFloat(getComputedStyle(list).width);
        if (closed) { list.hidden = true; list.style.visibility = ''; }
        return width;
      });
      for (const list of lists) list.style.width = Math.max(...widths) + 'px';
    }
    sync();
    const group = htmlElement('div', 'mtk-button-group');
    group.append(emptyMenu, layoutMenu, focus, fit);
    // the mouse moving onto another button closes an open menu at once, and opens that button's menu if it has one;
    // the pill's edge and padding, on the way to a menu, close nothing
    group.addEventListener('pointerover', e => {
      const over = e.target.closest('.mtk-icon-button, .mtk-menu');
      if (!over) return;
      const menu = over.closest('.mtk-menu');
      for (const other of [emptyMenu, layoutMenu]) if (other !== menu) other.mtkClose();
    });
    return {view, group, empty, layout, setFollowing, get following() { return following; }};
  }

  // a tooltip is centred on its button, and moved over only as far as it takes to stay on the panel
  function placeTooltip(e) {
    const button = e.target.closest && e.target.closest('.mtk-icon-button[data-mtk-tooltip]');
    if (!button) return;
    const style = getComputedStyle(button, '::after');
    // a page's own styles decide whether the width already counts the padding
    const width = parseFloat(style.width) + (style.boxSizing === 'border-box' ? 0 : parseFloat(style.paddingLeft) + parseFloat(style.paddingRight));
    // the exported page has no panel: its tooltips stay on the page
    const panel = button.closest('.mtk-panel');
    const edges = panel ? panel.getBoundingClientRect() : {left: 0, right: document.documentElement.clientWidth};
    const at = button.getBoundingClientRect(), margin = 4;
    const left = at.left + (at.width - width) / 2;
    button.style.setProperty('--mtk-tooltip-shift', Math.max(edges.left + margin - left, Math.min(0, edges.right - margin - left - width)) + 'px');
  }
  // a click can change a tooltip's words, so it is placed again
  for (const type of ['pointerover', 'focusin', 'click']) document.addEventListener(type, placeTooltip);

  return {setLabel, setIcon, iconButton, menu, dialog, menuSection, option, options, checkbox, setChecked, menuNote, scrollMode, navigationSection, viewButtons};
}

// the canvas's area, icon buttons and their tooltips, shared by the panel and the exported file
const BUTTONS_CSS = `
/* keyboard focus: a blue ring, inside the controls that sit edge to edge and outside the rest */
:is(.mtk-icon-button, .mtk-menu-option, .mtk-segment):focus-visible { outline: 2px solid var(--mtk-color-border-focus); outline-offset: -2px; }
:is(.mtk-button, .mtk-checkbox, .mtk-dialog-link, .mtk-launch-button, .mtk-status-message, .mtk-progress-close):focus-visible { outline: 2px solid var(--mtk-color-border-focus); outline-offset: 1px; }
.mtk-checkbox:focus-visible { border-radius: var(--mtk-border-radius-100); }
/* flat buttons with words: white with a hairline, or solid dark for the one that acts */
.mtk-button { height: 28px; padding: 0 var(--mtk-space-300); border: 0; border-radius: var(--mtk-border-radius-200); background: var(--mtk-button-primary-fill, var(--mtk-color-bg-surface)); color: var(--mtk-button-primary-color, var(--mtk-color-text)); box-shadow: inset 0 0 0 1px var(--mtk-button-primary-ring, var(--mtk-color-border)); font: inherit; font-weight: var(--mtk-font-weight-medium); cursor: pointer; }
.mtk-button:hover:not(:disabled) { background: var(--mtk-button-primary-hover-fill, var(--mtk-color-bg-surface-hover)); }
.mtk-button:disabled { opacity: 0.45; cursor: default; }
.mtk-button:empty { display: none; }
.mtk-button[data-mtk-primary] { --mtk-button-primary-fill: var(--mtk-color-bg-fill-brand); --mtk-button-primary-hover-fill: var(--mtk-color-primary-hover); --mtk-button-primary-color: var(--mtk-color-text-inverse); --mtk-button-primary-ring: transparent; }
/* headings in capitals: a menu's sections, a dialog's sections and the danger frame's bar */
:is(.mtk-menu-heading, .mtk-dialog-heading, .mtk-danger-bar) { font-size: 11px; font-weight: var(--mtk-font-weight-semibold); letter-spacing: 0.02em; text-transform: uppercase; }
/* notes, in menus and dialogs: small and muted, with their bold words in the text color */
:is(.mtk-menu-note, .mtk-dialog-note) { color: var(--mtk-color-text-secondary); font-size: 11.5px; }
:is(.mtk-menu-note, .mtk-dialog-note) strong { color: var(--mtk-color-text); font-weight: var(--mtk-font-weight-semibold); }
.mtk-canvas-area { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; }
.mtk-canvas-area .mtk-canvas { flex: 1; min-height: 0; }
/* the background shows the strongest state: a rebuild waiting to be confirmed, then hovered or open */
.mtk-icon-button { position: relative; width: 28px; height: 28px; flex: none; display: inline-grid; place-items: center; padding: 0; border: 0; border-radius: var(--mtk-border-radius-200); background: var(--mtk-button-confirming-background, var(--mtk-button-hover-background, transparent)); color: var(--mtk-button-confirming-color, var(--mtk-color-text)); cursor: pointer; }
.mtk-icon-button:is(:hover, [aria-expanded="true"]) { --mtk-button-hover-background: var(--mtk-color-bg); }
.mtk-icon-button:disabled { cursor: default; }
.mtk-icon-button:disabled > svg { opacity: 0.4; }
.mtk-icon-button svg { width: 20px; height: 20px; fill: currentColor; }
.mtk-icon-button[data-mtk-tracking] svg { fill: var(--mtk-color-active); }
/* tooltips sit centred under their button; --mtk-tooltip-shift keeps one by an edge on the panel. An open menu takes the tooltip's place */
.mtk-icon-button[data-mtk-tooltip]::after { content: attr(data-mtk-tooltip); position: absolute; top: calc(100% + 6px); left: 50%; transform: translateX(calc(-50% + var(--mtk-tooltip-shift, 0px))); z-index: 20; padding: 4px 8px; border-radius: var(--mtk-border-radius-200); background: var(--mtk-button-confirming-background, var(--mtk-color-bg-surface)); color: var(--mtk-button-confirming-color, var(--mtk-color-text)); box-shadow: var(--mtk-shadow-popover), 0 0 0 1px var(--mtk-button-confirming-ring, var(--mtk-color-border)); font-size: var(--mtk-font-size-300); font-weight: var(--mtk-button-confirming-weight, 400); line-height: 1.35; white-space: nowrap; pointer-events: none; opacity: 0; transition: opacity 100ms ease-out; }
.mtk-icon-button[data-mtk-tooltip]:is(:hover, :focus-visible):not([aria-expanded="true"])::after { opacity: 1; }
/* pills of buttons stacked in the canvas's corner: 2 px of white inside the outline, and concentric corners. Their tooltips open to the left */
.mtk-corner-buttons { position: absolute; right: 12px; bottom: 12px; z-index: 3; display: flex; flex-direction: column; gap: 8px; }
.mtk-button-group { display: flex; flex-direction: column; gap: 2px; padding: 2px; border: 1px solid var(--mtk-color-border); border-radius: calc(var(--mtk-border-radius-200) + 3px); background: var(--mtk-color-bg-surface); box-shadow: var(--mtk-shadow-100); }
.mtk-button-group .mtk-icon-button[data-mtk-tooltip]::after { top: 50%; left: auto; right: calc(100% + 8px); transform: translateY(-50%); }
/* menus: a list under their button, or to its left in the corner's groups, only as wide as what it holds */
.mtk-menu { position: relative; display: inline-flex; }
.mtk-menu-list { position: absolute; top: 34px; right: 0; z-index: 10; width: max-content; padding: var(--mtk-space-400); border-radius: var(--mtk-border-radius-300); background: var(--mtk-color-bg-surface); box-shadow: var(--mtk-shadow-popover), 0 0 0 1px var(--mtk-color-border); color: var(--mtk-color-text); font-family: var(--mtk-font-family-sans); font-size: var(--mtk-font-size-325); font-weight: 400; line-height: 1.35; }
.mtk-menu-list[hidden] { display: none; }
/* the toolbar's menus hold one group each, so they sit in a tighter frame */
.mtk-button-group .mtk-menu-list { top: auto; bottom: -3px; right: calc(100% + 8px); padding: 10px var(--mtk-space-300); }
/* an unseen bridge over the 8 px between a toolbar menu and its button, so the mouse can cross it */
.mtk-button-group .mtk-menu-list::after { content: ""; position: absolute; top: 0; bottom: 0; left: 100%; width: 8px; }
.mtk-menu-section { display: grid; gap: var(--mtk-space-100); }
.mtk-menu-section + .mtk-menu-section { margin-top: var(--mtk-space-400); }
.mtk-menu-heading { margin: 0; color: var(--mtk-color-text-secondary); }
/* options stacked, reaching 6 px into the menu's padding so their icons line up with the heading */
.mtk-menu-options { display: grid; gap: 2px; margin: -2px -6px 0; }
/* an option: the chosen one is a slate pill with white words and icon; others take the hover gray */
.mtk-menu-option { display: flex; align-items: center; gap: 6px; margin: 0; padding: 4px 6px; border: 0; border-radius: var(--mtk-border-radius-150); background: var(--mtk-option-chosen-background, var(--mtk-option-hover-background, transparent)); color: var(--mtk-option-chosen-color, inherit); font: inherit; font-weight: var(--mtk-option-chosen-weight, var(--mtk-font-weight-regular)); text-align: left; white-space: nowrap; cursor: pointer; }
.mtk-menu-option:hover { --mtk-option-hover-background: var(--mtk-color-bg); }
.mtk-menu-option[aria-checked="true"] { --mtk-option-chosen-background: var(--mtk-color-chosen); --mtk-option-chosen-color: var(--mtk-color-text-inverse); --mtk-option-chosen-weight: var(--mtk-font-weight-medium); }
/* the 20 px icon box is pulled in 2 px before and 5.9 px after, so the words sit 3.6 px from the icon */
.mtk-menu-option > svg { width: 20px; height: 20px; margin: 0 -5.9px 0 -2px; }
/* icons that sit high in their box are nudged down, in em so the nudge scales with the words */
.mtk-menu-option > svg:is([data-mtk-icon="shown"], [data-mtk-icon="hidden"]) { transform: translateY(0.054em); }
.mtk-menu-option > svg[data-mtk-icon="move"] { transform: translateY(0.038em); }
/* the keyword of a choice, and of a note, in bold */
.mtk-menu-list strong { font-weight: var(--mtk-font-weight-semibold); }
/* a menu's note is as wide as the choices above it */
.mtk-menu-note { width: 0; min-width: 100%; }
/* about 4 to 5 px under the words it explains: under the last pill, and pulled up under a checkbox */
.mtk-menu-options + .mtk-menu-note { margin-top: 1px; }
.mtk-checkbox + .mtk-menu-note { margin-top: -3px; }
/* a flat checkbox: a gray hairline square, solid dark with a white tick when on, grayed out when it can't be changed */
.mtk-checkbox { display: flex; align-items: center; gap: 6px; margin: 0; padding: 3px 0; border: 0; background: none; color: var(--mtk-checkbox-disabled-color, inherit); font: inherit; text-align: left; cursor: pointer; }
.mtk-checkbox:disabled { --mtk-checkbox-disabled-color: var(--mtk-color-text-disabled); --mtk-checkbox-disabled-edge: var(--mtk-color-checkbox-disabled-border); --mtk-checkbox-disabled-fill: var(--mtk-color-bg-surface-secondary); cursor: default; }
.mtk-checkbox[aria-checked="true"] { --mtk-checkbox-checked: var(--mtk-color-bg-fill-brand); }
.mtk-checkbox:disabled[aria-checked="true"] { --mtk-checkbox-disabled-checked: var(--mtk-color-text-disabled); }
.mtk-checkbox-box { flex: none; display: grid; place-items: center; width: 16px; height: 16px; box-sizing: border-box; border-radius: var(--mtk-border-radius-100);
  border: 1px solid var(--mtk-checkbox-disabled-checked, var(--mtk-checkbox-disabled-edge, var(--mtk-checkbox-checked, var(--mtk-color-input-border))));
  background: var(--mtk-checkbox-disabled-checked, var(--mtk-checkbox-disabled-fill, var(--mtk-checkbox-checked, var(--mtk-color-bg-surface)))); }
.mtk-checkbox-box > svg { width: 14px; height: 14px; fill: var(--mtk-color-text-inverse); visibility: hidden; }
.mtk-checkbox[aria-checked="true"] .mtk-checkbox-box > svg { visibility: visible; }
/* dialogs, over what they belong to on a gray veil: the panel's export dialog and the exported page's data */
.mtk-dialog-backdrop { position: absolute; inset: 0; z-index: 20; display: grid; place-items: center; padding: var(--mtk-space-400); background: var(--mtk-color-backdrop); }
.mtk-dialog-backdrop[hidden] { display: none; }
.mtk-dialog { width: min(340px, 100%); max-height: 100%; overflow: auto; box-sizing: border-box; padding: var(--mtk-space-400); border-radius: var(--mtk-border-radius-300); background: var(--mtk-color-bg-surface); box-shadow: var(--mtk-shadow-popover), 0 0 0 1px var(--mtk-color-border); color: var(--mtk-color-text); font-family: var(--mtk-font-family-sans); font-size: var(--mtk-font-size-325); font-weight: 400; line-height: 1.35; }
.mtk-dialog-title { margin: 0 0 var(--mtk-space-200); font-size: var(--mtk-font-size-350); font-weight: var(--mtk-font-weight-semibold); }
.mtk-dialog-buttons { display: flex; justify-content: flex-end; gap: var(--mtk-space-200); margin-top: var(--mtk-space-400); }
/* rebuild, waiting for its second click: red, and so is its tooltip */
.mtk-icon-button[data-mtk-confirming] { --mtk-button-confirming-background: var(--mtk-color-critical); --mtk-button-confirming-color: var(--mtk-color-text-inverse); --mtk-button-confirming-weight: var(--mtk-font-weight-semibold); --mtk-button-confirming-ring: transparent; }
/* in its pill, the red reaches 1 px into the white ring all round, without moving anything */
.mtk-button-group > .mtk-icon-button[data-mtk-confirming] { box-shadow: 0 0 0 1px var(--mtk-color-critical); }
`;

// ---------- the userscript ----------

(function () {
  'use strict';

  // only the Mechanic frame directly inside Shopify admin, not frames nested in it
  if (window.top === window || window.parent !== window.top) return;

  const pageWindow = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
  // the panel's slide; the longest gap within a double-click
  const SLIDE_MS = 200, DOUBLE_CLICK_MS = 1000;
  const MAX_EVENTS = 400, CONCURRENT_EVENTS = 4;
  // how long a saved chain outlasts its last activity, and how long task names are kept
  const KEEP_MS = 21 * 24 * 3600e3, TASK_NAMES_MAX_AGE = 24 * 3600e3;
  const EASE_OUT = 'cubic-bezier(0.33, 1, 0.68, 1)';
  const EVENT_PATH = /^\/events\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/?$/i;
  const log = (...a) => console.log('[event-tree]', ...a);
  const renderer = createTreeRenderer();
  const controls = createControls();

  // values Shopify passes the app on load; client-side navigation can drop them from the URL
  const initialParams = new URLSearchParams(location.search);
  const config = () => (pageWindow.shopify && pageWindow.shopify.config) || {};
  const shopDomain = () => config().shop || initialParams.get('shop') || 'shop';
  function adminBase() {
    const host = config().host || initialParams.get('host');
    try { return host ? 'https://' + atob(host) + '/apps/mechanic' : null; } catch (err) { return null; }
  }

  // ---------- Mechanic's API ----------

  let apiBase = null, token = null, tokenExpires = 0, tokenRequest = null;
  async function waitForShopify() {
    for (let i = 0; i < 100 && !(pageWindow.shopify && pageWindow.shopify.idToken); i++) await new Promise(r => setTimeout(r, 100));
    if (!(pageWindow.shopify && pageWindow.shopify.idToken)) throw new Error('Shopify App Bridge is not available on this page');
  }
  // the session token says when it expires
  function tokenExpiry(value) {
    try {
      return JSON.parse(atob(value.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp * 1000;
    } catch (err) {
      return Date.now() + 30e3;
    }
  }
  // one request at a time, shared by every request waiting for a token
  function requestToken() {
    if (!tokenRequest) {
      tokenRequest = (async () => {
        await waitForShopify();
        const fresh = await pageWindow.shopify.idToken();
        // App Bridge hands back its saved token until shortly after it expires, so a repeat is asked for again a second later
        tokenExpires = fresh === token ? Date.now() + 1e3 : tokenExpiry(fresh);
        token = fresh;
        return fresh;
      })().finally(() => { tokenRequest = null; });
    }
    return tokenRequest;
  }
  // a token is used until it expires
  async function getToken() {
    return token && Date.now() < tokenExpires ? token : requestToken();
  }
  // Mechanic's answer for one event: the record, wrapped or not
  const recordOf = response => response.event || response;
  async function api(path) {
    if (!apiBase) {
      const context = await (await pageWindow.fetch('/context')).json();
      apiBase = 'https://' + context.apiHost + '/api';
    }
    const send = async () => pageWindow.fetch(apiBase + path, {headers: {Authorization: 'Bearer ' + (await getToken()), Accept: 'application/json'}, credentials: 'include'});
    let response = await send();
    // a refused token is replaced and the request sent once more
    if (response.status === 401) {
      tokenExpires = 0;
      response = await send();
    }
    if (!response.ok) {
      const err = new Error('HTTP ' + response.status + ' on ' + path.split('?')[0]);
      err.status = response.status;
      throw err;
    }
    const text = await response.text();
    keepRecord(path, text);
    return JSON.parse(text);
  }

  // ---------- full records, for the full export ----------
  // Every answer from Mechanic is kept as it came, for the chain on screen only, up to FULL_LIMIT_MB.
  // Past it, nothing more is kept for that chain and a full export reads it all again
  const FULL_LIMIT_MB = 500;
  const kept = {records: new Map(), size: 0, full: false};
  // bytes a text takes in Chrome: one a character, or two for every character once one is past Latin-1
  const textBytes = text => text.length * (/[^\x00-\xff]/.test(text) ? 2 : 1);
  function keepRecord(path, text) {
    if (kept.full) return;
    const before = kept.records.get(path);
    kept.size += textBytes(text) - (before ? textBytes(before) : 0);
    kept.records.set(path, text);
    if (kept.size > FULL_LIMIT_MB * 1e6) {
      kept.records.clear();
      kept.size = 0;
      kept.full = true;
      log('full records over ' + FULL_LIMIT_MB + ' MB; a full export will read them again');
    }
  }
  // another chain is on its way to the screen
  function forgetRecords() {
    kept.records.clear();
    kept.size = 0;
    kept.full = false;
  }
  // after a load: how much is kept, and the largest answer
  function logRecordSize() {
    let largest = ['', ''];
    for (const entry of kept.records) if (textBytes(entry[1]) > textBytes(largest[1])) largest = entry;
    log('full records kept: ' + (kept.size / 1e6).toFixed(2) + ' MB in ' + kept.records.size + ' answers; largest ' + (textBytes(largest[1]) / 1e3).toFixed(1) + ' KB from ' + largest[0] + (kept.full ? '; over the limit, so none kept' : ''));
  }

  // ---------- records, cut down to what is drawn and exported ----------

  const clip = v => (v == null || v === '' ? null : (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, 400));
  const hostOf = url => { try { return new URL(url).hostname; } catch (err) { return null; } };
  const isObject = o => !!o && typeof o === 'object' && !Array.isArray(o);

  // the field a Shopify request calls first, with quoted values and comments removed
  function shopifyOperation(options) {
    const query = typeof options === 'string' ? options : isObject(options) && typeof options.query === 'string' ? options.query : '';
    const text = query.replace(/"""[\s\S]*?"""|"(?:\\.|[^"\\])*"|#[^\n]*/g, ' ');
    return (text.match(/\{\s*(?:[A-Za-z_]\w*\s*:\s*)?([A-Za-z_]\w*)/) || [])[1] || null;
  }
  // the time an Event action asked for: Unix seconds, or anything that parses as a time
  function scheduledTime(value) {
    if (value == null || value === '') return null;
    const time = /^\d+$/.test(String(value)) ? Number(value) * 1000 : Date.parse(value);
    return isFinite(time) ? new Date(time).toISOString() : null;
  }

  function slimEvent(e) {
    const first = Array.isArray(e.human_reference) && typeof e.human_reference[0] === 'string' ? e.human_reference[0] : '';
    // the type of action an action result came from
    const of = (first.match(/"([a-z_]+)"/i) || [])[1] || null;
    // an order's number; other references can hold a customer's details
    const ref = /^[A-Za-z ]{0,30}#[A-Za-z0-9-]*\d$/.test(first) ? first : null;
    return {ref, id: e.id, parent: e.parent_event_id || null, topic: e.topic, source: e.source || null, of, created_at: e.created_at, completed_at: e.completed_at || null, run_stopped_at: null, children: e.child_event_ids || [], task_runs: []};
  }
  // when an event's own event runs have all stopped, or null. Read before its task runs, as Mechanic creates those before
  // it saves the stop
  async function eventRunsStopped(id) {
    try {
      const list = await api('/events/runs?event_id=' + encodeURIComponent(id));
      const runs = list.event_runs || [];
      return runs.length && runs.every(r => r.stopped_at) ? runs.map(r => r.stopped_at).sort().pop() : null;
    } catch (err) {
      // without it, the event waits for Mechanic's finished time as before
      if (err.stopped) throw err;
      log('event runs not read', err.status || err);
      return null;
    }
  }
  // logs is null until the run's log count has been read
  function slimTaskRun(t) {
    return {id: t.id, task_id: t.task_id, ok: t.ok, error: clip(t.error), run_at: t.run_at, started_at: t.started_at || null, stopped_at: t.stopped_at || null, completed_at: t.completed_at || null, attempts: t.attempts || null, logs: null, actions: []};
  }
  function slimAction(a) {
    const options = isObject(a.action_options) ? a.action_options : {};
    return {id: a.id, type: a.action_type, ok: a.ok, error: clip(a.error), run_at: a.run_at, completed_at: a.completed_at || null, topic: options.topic || null, host: options.url ? hostOf(options.url) : null, op: a.action_type === 'shopify' ? shopifyOperation(a.action_options) : null, scheduled: a.action_type === 'event' ? scheduledTime(options.run_at) : null};
  }

  // a task run's result is JSON objects run together; the logs are counted and their text isn't kept
  function countLogs(result) {
    const s = typeof result === 'string' ? result : '';
    let count = 0, depth = 0, start = 0, quoted = false;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (quoted) {
        if (c === '\\') i++;
        else if (c === '"') quoted = false;
      } else if (c === '"') quoted = true;
      else if (c === '{') { if (!depth++) start = i; }
      else if (c === '}' && depth && !--depth) {
        try {
          if (Object.prototype.hasOwnProperty.call(JSON.parse(s.slice(start, i + 1)), 'log')) count++;
        } catch (err) {}
      }
    }
    return count;
  }
  // Mechanic counts a run's actions when it marks the run completed, so a completed run with none has none to read
  const noActionsToRead = record => !!record.completed_at && record.action_runs_count === 0;
  // a finished run's log count, from its result
  async function readLogCount(runId) {
    // in full: only_small answers a large result with 412, which Chrome prints in the console, and the full one is read anyway
    const response = await api('/tasks/runs/' + encodeURIComponent(runId) + '/result');
    return countLogs(response.result);
  }

  // ---------- reading a chain ----------

  // a load that was cancelled ends with this
  const stoppedError = () => Object.assign(new Error('stopped'), {stopped: true});

  // up from an event to the first one Mechanic or a saved copy still has, counting the events read
  async function findRoot(startId, live, progress, stopped) {
    let saved = cachedChainFor(startId);
    const old = id => (saved && saved.events[id]) || null;
    let record = await live(startId), rootId = startId, rootMissing = false, read = 1;
    if (!record && !old(startId)) throw new Error('Mechanic no longer has this event');
    for (; ; read++) {
      if (stopped()) throw stoppedError();
      const parent = (record && record.parent_event_id) || (old(rootId) && old(rootId).parent);
      if (!parent) break;
      saved = saved || cachedChainFor(parent);
      record = await live(parent);
      if (!record && !old(parent)) { rootMissing = true; break; }
      rootId = parent;
      progress('Loading events', (read + 1) + ' loaded', read + 1);
    }
    saved = saved || GM_getValue('chain:' + rootId, null);
    if (saved && saved.root === rootId && saved.root_missing) rootMissing = true;
    return {rootId, rootMissing, saved, climbed: read};
  }

  // down every branch from the starting events, a few events at a time, leaving out the children known says
  // are read already. A saved copy stands in for whatever has been deleted. counted: the events read on the way up;
  // onEvents hears of the events read so far
  async function readTree(startIds, live, saved, progress, withLogs, {known = () => false, limit = MAX_EVENTS, label = 'Loading events', stopped = () => false, counted = 0, onEvents = null} = {}) {
    const events = {}, queue = [...startIds], seen = new Set(queue);
    let active = 0, truncated = false, failure = null, logsMissed = 0, finish;

    // a run whose logs can't be read doesn't stop the chain
    const readLogs = async run => {
      if (!withLogs || !run.completed_at || run.logs != null) return;
      try {
        run.logs = await readLogCount(run.id);
      } catch (err) {
        log('logs not read', err);
        logsMissed++;
      }
    };
    // children can start as soon as their parent names them
    const follow = children => {
      for (const c of children) if (!seen.has(c) && !known(c)) { seen.add(c); queue.push(c); }
      pump();
    };
    const keep = (id, event) => {
      events[id] = event;
      // the event kept is still counted as active
      const waiting = queue.length + active - 1, loaded = Math.max(counted, Object.keys(events).length);
      progress(label, loaded + ' loaded' + (waiting > 0 ? ', ' + waiting + ' waiting' : ''), loaded);
      if (onEvents) onEvents(events);
    };
    // a cancelled load stops before each of an event's requests
    const readEvent = async id => {
      if (stopped()) throw stoppedError();
      const record = await live(id), old = (saved && saved.events[id]) || null;
      if (stopped()) throw stoppedError();
      if (!record) {
        if (old) { keep(id, old); follow(old.children); }
        return;
      }
      const event = slimEvent(record);
      // a parent may stop naming a child that has been deleted
      if (old) event.children = [...new Set(event.children.concat(old.children))];
      follow(event.children);
      try {
        // an event Mechanic hasn't marked finished, with no task runs counted yet, may have none to wait for
        if (!event.completed_at && !record.task_runs_count) event.run_stopped_at = await eventRunsStopped(id);
        const list = await api('/tasks/runs?event_id=' + encodeURIComponent(id));
        const records = (list.task_runs || []).slice().sort((a, b) => Date.parse(a.run_at) - Date.parse(b.run_at));
        event.task_runs = records.map(slimTaskRun);
        for (const [i, run] of event.task_runs.entries()) {
          if (stopped()) throw stoppedError();
          // a run that hasn't changed since it was saved keeps its log count
          const before = old && old.task_runs.find(r => r.id === run.id);
          if (before && before.logs != null && run.completed_at && before.completed_at === run.completed_at) run.logs = before.logs;
          const [actions] = await Promise.all([noActionsToRead(records[i]) ? null : api('/actions/runs?task_run_id=' + encodeURIComponent(run.id)), readLogs(run)]);
          run.actions = actions ? (actions.action_runs || []).map(slimAction) : [];
        }
      } catch (err) {
        // deleted while it was being read
        if (err.status !== 404 || !old) throw err;
        keep(id, old);
        return;
      }
      keep(id, event);
    };
    function pump() {
      if (stopped() && !failure) failure = stoppedError();
      while (!failure && active < CONCURRENT_EVENTS && queue.length) {
        if (Object.keys(events).length + active >= limit) { truncated = true; queue.length = 0; break; }
        active++;
        readEvent(queue.shift())
          // an event Mechanic no longer has is skipped
          .catch(err => { if (err.status !== 404) failure = err; })
          .finally(() => { active--; pump(); });
      }
      if (active === 0 && (queue.length === 0 || failure)) finish();
    }
    await new Promise(resolve => { finish = resolve; pump(); });
    if (failure) throw failure;
    return {events, truncated, logsMissed};
  }

  // an event's record, or null when Mechanic has deleted it; each is asked for once a load
  // onRecord hears of each record as it arrives
  function recordReader(onRecord = () => {}) {
    const records = new Map();
    return async id => {
      if (!records.has(id)) {
        try {
          const response = await api('/events/' + id);
          records.set(id, recordOf(response));
          onRecord(records.get(id));
        } catch (err) {
          if (err.status !== 404) throw err;
          records.set(id, null);
        }
      }
      return records.get(id);
    };
  }
  // what the first event's record says about the chain below it, for telling whether Mechanic has changed it
  const stampOf = record => (record ? {completed_at: record.completed_at || null, updated_at: record.updated_at || null, descendants: record.descendent_events_in_sight_count, descendants_completed: record.descendent_events_in_sight_completed_count} : null);
  const sameStamp = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  // onPartial hears of the first event and the events read so far, for drawing the tree as it loads
  async function loadChain(startId, progress, withLogs, stopped, onRecord, onPartial) {
    const live = recordReader(onRecord);
    const {rootId, rootMissing, saved, climbed} = await findRoot(startId, live, progress, stopped);
    const {events, truncated, logsMissed} = await readTree([rootId], live, saved, progress, withLogs, {stopped, counted: climbed > 1 ? climbed : 0, onEvents: onPartial && (events => onPartial(rootId, events))});
    const now = new Date().toISOString();
    const chain = {root: rootId, shop: shopDomain(), fetched_at: now, checked_at: now, stamp: stampOf(await live(rootId)), retried: [], truncated, root_missing: rootMissing, logs_missed: logsMissed, events, names: Object.assign({}, saved && saved.names)};
    await addTaskNames(chain);
    return chain;
  }

  // a few at a time
  async function inBatches(items, work) {
    const queue = items.slice();
    await Promise.all(Array.from({length: CONCURRENT_EVENTS}, async () => { for (let item; (item = queue.shift()); ) await work(item); }));
  }

  // a list of task runs as it stands: which runs, and which have started and finished
  const runsKey = runs => runs.map(r => r.id + ' ' + (r.started_at || '') + ' ' + (r.stopped_at || '') + ' ' + (r.completed_at || '')).sort().join();
  // a run's actions as they stand: which actions, and which have finished
  const actionsKey = actions => actions.map(a => a.id + ' ' + (a.completed_at || '')).sort().join();
  // an event whose runs haven't all finished, or that hasn't run yet
  const unfinishedEvent = e => !e.completed_at || e.task_runs.some(r => !r.completed_at || r.actions.some(a => !a.completed_at));

  // reads again only what can still change in a saved chain: events retried in this browser, events
  // with runs unfinished or failed, and events that aren't action results with a run that took no
  // actions, which can be retried by hand and are checked with one request each. New child events are
  // read the usual way. Returns the chain and a note for the status line
  // quick, for watching a running chain: only what's unfinished or retried, without the checks for retries elsewhere
  // only: the events to read again, in place of working them out
  // onEvents hears of the events read so far
  async function updateChain(saved, progress, withLogs, stopped, {quick = false, only = null, onEvents = null} = {}) {
    const live = recordReader();
    const stamp = stampOf(await live(saved.root)) || saved.stamp || null;
    const retried = new Set(saved.retried || []);
    const reread = new Set(only || []), check = [];
    for (const e of only ? [] : Object.values(saved.events)) {
      if (retried.has(e.id) || unfinishedEvent(e) || (!quick && e.task_runs.some(renderer.taskFailed))) reread.add(e.id);
      else if (!quick && !renderer.isResult(e) && e.task_runs.some(r => !r.actions.length)) check.push(e);
    }
    let checked = 0;
    await inBatches(check, async e => {
      if (stopped()) throw stoppedError();
      try {
        const list = await api('/tasks/runs?event_id=' + encodeURIComponent(e.id));
        if (runsKey(list.task_runs || []) !== runsKey(e.task_runs)) reread.add(e.id);
      } catch (err) {
        if (err.status !== 404) throw err;
      }
      progress('Checking for updates', ++checked + ' of ' + check.length + ' checked');
    });
    const savedCount = Object.keys(saved.events).length;
    const {events, truncated, logsMissed} = await readTree([...reread], live, saved, progress, withLogs, {known: id => !!saved.events[id], limit: MAX_EVENTS - savedCount + reread.size, label: 'Updating events', stopped, onEvents});
    // Mechanic gives a retried run a new run time; the time it first had is kept beside it, so the card doesn't count
    // the time before the retry as waiting
    for (const [id, e] of Object.entries(events)) {
      const before = saved.events[id];
      if (!before) continue;
      for (const r of e.task_runs) {
        const old = before.task_runs.find(o => o.id === r.id);
        const first = old && (old.first_run_at || old.run_at);
        if (first && timeOf(first) < timeOf(r.run_at)) r.first_run_at = first;
      }
    }

    // log counts filled in aren't changes
    const content = e => JSON.stringify(e, (key, value) => (key === 'logs' ? undefined : value));
    const added = Object.keys(events).filter(id => !saved.events[id]).length;
    const changed = Object.keys(events).filter(id => saved.events[id] && content(saved.events[id]) !== content(events[id])).length;
    const chain = Object.assign({}, saved, {checked_at: new Date().toISOString(), stamp, retried: only ? saved.retried || [] : [], truncated: saved.truncated || truncated, logs_missed: logsMissed, events: Object.assign({}, saved.events, events), names: Object.assign({}, saved.names)});
    await addTaskNames(chain);

    let note;
    if (added || changed) note = {words: [changed && plural(changed, 'event') + ' updated', added && plural(added, 'new event')].filter(Boolean).join(', ')};
    else if (saved.stamp && stamp && !sameStamp(saved.stamp, stamp)) {
      note = {missed: true};
      // which part of Mechanic's stamp moved, for finding false alarms
      log('stamp moved with no changed events' + (quick ? ' while watching' : '') + ':', JSON.stringify({saved: saved.stamp, now: stamp}));
    }
    else note = {words: 'No changes'};
    // Mechanic's stamp is saved with the chain, so the change it showed is remembered here until a rebuild. While watching,
    // a stamp that moved before the events show it is kept as it was, so the next look tries again
    if (quick && note.missed) chain.stamp = saved.stamp;
    else if (note.missed || saved.rebuild_needed) chain.rebuild_needed = true;
    return {chain, note};
  }

  async function addTaskNames(chain) {
    const ids = new Set(Object.values(chain.events).flatMap(e => e.task_runs.map(r => r.task_id)));
    const cache = await taskNames(chain.shop, ids);
    for (const id of ids) chain.names[id] = (cache && cache.names[id]) || chain.names[id] || 'Unknown task';
  }
  // the shop's task names, kept for a day and read again when one is missing; one reading at a time
  let namesReading = null;
  async function taskNames(shop, ids = []) {
    const key = 'tasks:' + shop;
    let cache = GM_getValue(key, null);
    if (cache && Date.now() - cache.at <= TASK_NAMES_MAX_AGE && [...ids].every(id => id in cache.names)) return cache;
    if (!namesReading) {
      namesReading = (async () => {
        try {
          const response = await api('/tasks');
          const list = Array.isArray(response) ? response : response.tasks || [];
          const fresh = {at: Date.now(), names: Object.fromEntries(list.map(t => [t.id, t.name]))};
          GM_setValue(key, fresh);
          return fresh;
        } catch (err) {
          log('task names unavailable', err);
          return cache;
        }
      })().finally(() => { namesReading = null; });
    }
    return namesReading;
  }

  // ---------- saved chains ----------
  // 'chain:<first event>' holds a chain, 'index' maps each event to its chain, 'ends' each chain to its last activity

  // the latest time a chain records, scheduled ones included
  function lastActivity(chain) {
    let last = 0;
    const note = time => { const t = Date.parse(time); if (t > last) last = t; };
    for (const e of Object.values(chain.events)) {
      [e.created_at, e.completed_at].forEach(note);
      for (const r of e.task_runs) {
        [r.run_at, r.completed_at].forEach(note);
        for (const a of r.actions) [a.run_at, a.completed_at, a.scheduled].forEach(note);
      }
    }
    return last;
  }
  // a saved chain is dropped once Mechanic can no longer have any of its events, with days to spare
  function saveChain(chain) {
    GM_setValue('chain:' + chain.root, chain);
    const index = GM_getValue('index', {}), ends = GM_getValue('ends', {});
    for (const id of Object.keys(chain.events)) index[id] = chain.root;
    ends[chain.root] = lastActivity(chain);
    const gone = new Set(Object.keys(ends).filter(root => root !== chain.root && Date.now() - ends[root] > KEEP_MS));
    for (const root of gone) {
      GM_deleteValue('chain:' + root);
      delete ends[root];
    }
    for (const [id, root] of Object.entries(index)) if (gone.has(root)) delete index[id];
    GM_setValue('ends', ends);
    GM_setValue('index', index);
  }
  function cachedChainFor(id) {
    const root = GM_getValue('index', {})[id];
    return root ? GM_getValue('chain:' + root, null) : null;
  }

  // ---------- panel ----------

  const PANEL_CSS = `
/* Mechanic's page makes room for the panel, following it only while it opens and closes, so a dragged edge doesn't lag */
:root[data-mtk-docked] body { margin-right: var(--mtk-panel-width) !important; }
:root[data-mtk-sliding] body { transition: margin-right ${SLIDE_MS}ms ${EASE_OUT} !important; }
@media (prefers-reduced-motion: reduce) { :root[data-mtk-sliding] body { transition: none !important; } }
.mtk-panel[hidden], .mtk-launch-button[hidden], .mtk-menu-list[hidden] { display: none !important; }
/* the launch button: a plain 32 px button with Polaris's compass, its circle in five task colors and its needle black,
   at the top right of Mechanic's page and below any banner. Pointed at, it slides open to the left to show its words, and
   a bar of the five colors shows down its left edge. Open or closed, a shadow in the page's own gray fades out the
   page's text before its left edge */
.mtk-launch-button { position: fixed; top: var(--mtk-launch-top, 12px); right: 16px; z-index: 1000; display: inline-flex; align-items: center; justify-content: flex-end; height: 32px; max-width: 32px; padding: 2px; box-sizing: border-box; overflow: hidden; border: 0; border-radius: 8px; background: var(--mtk-launch-face, var(--mtk-color-bg-surface)); color: var(--mtk-color-text); box-shadow: 0 1px 0 rgba(0, 0, 0, 0.12), 0 1px 1.5px rgba(26, 26, 26, 0.32), -9px 0 9px 5px var(--mtk-color-bg); font-family: var(--mtk-font-family-sans); font-size: var(--mtk-font-size-350); font-weight: var(--mtk-font-weight-medium); line-height: 1; white-space: nowrap; cursor: pointer; transition: max-width 200ms ease-out; }
.mtk-launch-button:is(:hover, :focus-visible) { max-width: var(--mtk-launch-open, 200px); }
.mtk-launch-button::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: linear-gradient(var(--mtk-task-hue-7) 0 20%, var(--mtk-task-hue-6) 20% 40%, var(--mtk-task-hue-5) 40% 60%, var(--mtk-task-hue-1) 60% 80%, var(--mtk-task-hue-2) 80%); opacity: 0; transition: opacity 120ms ease-out; }
.mtk-launch-button:is(:hover, :focus-visible)::before { opacity: 1; transition-delay: 60ms; }
.mtk-launch-words { padding: 0 2px 0 12px; opacity: 0; transition: opacity 120ms ease-out; }
.mtk-launch-button:is(:hover, :focus-visible) .mtk-launch-words { opacity: 1; transition-delay: 60ms; }
/* opening, the compass turns half a circle and its colors fade to the text color; both go back on closing */
.mtk-launch-icon { position: relative; flex: none; width: 28px; height: 28px; display: grid; place-items: center; transition: transform 250ms cubic-bezier(0.25, 1, 0.5, 1); }
.mtk-launch-icon > svg { position: relative; width: 31px; height: 31px; margin: -10px; }
/* the compass circle: the colors swept round, seen through a circle 1 unit wide */
.mtk-launch-circle { position: absolute; left: 50%; top: 50%; width: 31px; height: 31px; transform: translate(-50%, -50%); --mtk-launch-ring: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none' stroke='black' stroke-width='1'%3E%3Ccircle cx='10' cy='10' r='6.5'/%3E%3C/svg%3E\") center / 100% 100% no-repeat; -webkit-mask: var(--mtk-launch-ring); mask: var(--mtk-launch-ring); background: conic-gradient(from -36deg, var(--mtk-task-hue-7) 0 72deg, var(--mtk-task-hue-6) 0 144deg, var(--mtk-task-hue-5) 0 216deg, var(--mtk-task-hue-1) 0 288deg, var(--mtk-task-hue-2) 0); }
.mtk-launch-button:is(:hover, :focus-visible) .mtk-launch-icon { transform: rotate(180deg); }
.mtk-launch-circle::after { content: ""; position: absolute; inset: 0; background: var(--mtk-color-text); opacity: 0; transition: opacity 250ms cubic-bezier(0.25, 1, 0.5, 1); }
.mtk-launch-button:is(:hover, :focus-visible) .mtk-launch-circle::after { opacity: 1; }
@media (prefers-reduced-motion: reduce) { .mtk-launch-button, .mtk-launch-button::before, .mtk-launch-words, .mtk-launch-icon, .mtk-launch-circle::after { transition: none; } }
/* room at the end of Mechanic's page header, so its words wrap before they reach the button */
:root[data-mtk-launch-room] [class*="ui_PageContext__"] { padding-inline-end: 60px !important; }
/* the panel: the text settings its header, menu and tooltips inherit */
.mtk-panel { position: fixed; top: 0; right: 0; bottom: 0; width: var(--mtk-panel-width); z-index: 1000; display: flex; flex-direction: column; background: var(--mtk-color-bg-surface); font-family: var(--mtk-font-family-sans); color: var(--mtk-color-text); }
.mtk-panel[data-mtk-expanded] { width: 100%; }
/* the edge's shadow, just inside the panel's edge, over the whole panel, header included, below the edge's handle. Expanded,
   the panel has no edge, so no shadow */
.mtk-panel::after { content: ""; position: absolute; inset: 0; z-index: 5; box-shadow: var(--mtk-shadow-edge); pointer-events: none; }
.mtk-panel[data-mtk-expanded]::after { display: none; }
/* the edge's handle: 8 px straddling the edge, drawing the groove at its middle, a light line on the page's last pixel and a
   darker one on the panel's first; hovered or dragged, a blue tint over it */
.mtk-resize-handle { position: absolute; top: 0; bottom: 0; left: -4px; width: 8px; cursor: col-resize; z-index: 6;
  background-image: linear-gradient(to right, transparent 3px, var(--mtk-color-groove-highlight) 3px 4px, var(--mtk-color-groove-line) 4px 5px, transparent 5px); }
.mtk-resize-handle:is(:hover, [data-mtk-dragging])::after { content: ""; position: absolute; inset: 0; background: color-mix(in srgb, var(--mtk-color-border-focus) 35%, transparent); }
.mtk-panel[data-mtk-expanded] .mtk-resize-handle { display: none; }
/* one header row: expand, title, status and buttons. It stays above the canvas for its tooltips and menu,
   and when the status doesn't fit on the row, it goes underneath */
.mtk-panel-header { --mtk-header-gap: 10px; --mtk-title-indent: -8px; position: relative; z-index: 5; container-type: inline-size; padding: 6px 8px; border-bottom: 1px solid var(--mtk-color-border); }
.mtk-header-row { display: grid; grid-template-columns: auto minmax(0, auto) minmax(0, 1fr) auto; align-items: center; column-gap: var(--mtk-header-gap); }
@container (max-width: 510px) {
  .mtk-header-row { --mtk-header-gap: 6px; --mtk-title-indent: -4px; }
}
.mtk-header-row[data-mtk-stacked] > .mtk-status { grid-column: 1 / -1; grid-row: 2; }
.mtk-header-row[data-mtk-stacked] > .mtk-header-buttons { grid-row: 1; }
.mtk-panel-title { min-width: 0; margin-left: var(--mtk-title-indent); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--mtk-font-size-350); font-weight: var(--mtk-font-weight-semibold); }
.mtk-header-buttons { grid-column: 4; display: flex; align-items: center; gap: 2px; }
/* Settings: one width, so a long note wraps */
.mtk-header-buttons .mtk-menu-list { box-sizing: border-box; width: 230px; }
/* Polaris's expand and collapse arrows, turned to the other diagonal */
.mtk-expand-button svg { transform: rotate(90deg); }
/* Refresh, when there's newer data: a dot in its corner. Teal when an update will read it, red when only a rebuild can */
.mtk-icon-button[data-mtk-attention]::before { content: ""; position: absolute; top: 3.5px; right: 3.5px; width: 6px; height: 6px; border-radius: 50%; background: var(--mtk-color-attention); }
.mtk-icon-button[data-mtk-attention="rebuild"]::before { background: var(--mtk-color-critical); }
/* the status line: plain words, and bubbles that stay in one piece when the panel is narrow */
.mtk-status { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; font-size: var(--mtk-font-size-300); line-height: 1.9; color: var(--mtk-color-text-secondary); }
.mtk-status-message[data-mtk-tone] { display: inline-block; padding: 0 6px; border-radius: 6px; line-height: 1.6; }
.mtk-status-message[data-mtk-tone="caution"] { color: var(--mtk-color-text-caution); background: var(--mtk-color-bg-surface-caution); }
.mtk-status-message[data-mtk-tone="critical"] { color: var(--mtk-color-text-critical); background: var(--mtk-color-bg-surface-critical); }
/* a message that goes somewhere when clicked */
button.mtk-status-message { margin: 0; border: 0; font: inherit; cursor: pointer; }
button.mtk-status-message:hover { box-shadow: inset 0 0 0 1px currentColor; }
/* the loading card: at the top right of the canvas, 48 px high in every state. Pushed right by its margin, so its words
   can use the canvas's whole width */
.mtk-progress { position: absolute; left: 12px; right: 12px; top: 12px; width: fit-content; margin: 0 0 0 auto; z-index: 4; display: flex; align-items: center; gap: 10px; min-height: 48px; box-sizing: border-box; padding: 0 8px 0 12px; border-radius: var(--mtk-border-radius-300); background: var(--mtk-color-bg-surface); box-shadow: var(--mtk-shadow-popover), 0 0 0 1px var(--mtk-color-border); font-size: var(--mtk-font-size-300); line-height: 1.35; transition: width 200ms ease-out, opacity 200ms ease-out; }
.mtk-progress[hidden] { display: none; }
/* a result on its way out */
.mtk-progress[data-mtk-fading] { opacity: 0; }
/* without a button, as wide inside on the right as on the left */
.mtk-progress[data-mtk-buttonless] { padding-right: 12px; }
/* words only, with no spinner and no button: as much room at the sides as shows above the words */
.mtk-progress[data-mtk-tone="stopped"][data-mtk-buttonless] { padding: 0 20px; }
/* the default zoom's card, in the status card's place; a status card showing at the same time sits under it */
.mtk-zoom-card { position: absolute; top: 12px; right: 12px; z-index: 5; display: flex; align-items: center; gap: 8px; height: 48px; box-sizing: border-box; padding: 0 10px; border-radius: var(--mtk-border-radius-300); background: var(--mtk-color-bg-surface); box-shadow: var(--mtk-shadow-popover), 0 0 0 1px var(--mtk-color-border); font-size: var(--mtk-font-size-300); line-height: 1.35; }
.mtk-zoom-card[hidden] { display: none; }
.mtk-canvas-area:has(> .mtk-zoom-card:not([hidden])) > .mtk-progress { top: 68px; }
/* minus and plus look like the card's other button: white with a hairline */
.mtk-zoom-card .mtk-icon-button { background: var(--mtk-button-hover-background, var(--mtk-color-bg-surface)); box-shadow: inset 0 0 0 1px var(--mtk-color-border); }
.mtk-zoom-card .mtk-icon-button:hover { --mtk-button-hover-background: var(--mtk-color-bg-surface-hover); }
/* the current zoom between minus and plus, wide enough for 100% so the buttons don't shift */
.mtk-zoom-value { min-width: 4.5ch; font-weight: var(--mtk-font-weight-semibold); font-variant-numeric: tabular-nums; text-align: center; }
/* a plain button in a menu, as wide as the menu */
.mtk-menu-button { width: 100%; }
/* a finished card with nothing else on it has a check in the spinner's place */
.mtk-progress-done { display: none; flex: none; width: 16px; height: 16px; }
/* the icon's 14 px circle drawn 16 px across, the spinner's size */
.mtk-progress-done > svg { width: 22.86px; height: 22.86px; margin: -3.43px; fill: currentColor; }
.mtk-progress[data-mtk-tone="done"][data-mtk-buttonless] .mtk-progress-done { display: block; }
/* and sits closer to its words, with a little more room after them */
.mtk-progress[data-mtk-tone="done"][data-mtk-buttonless] { gap: 8px; padding-right: 16px; }
/* while the width glides, the words stay on one line and what doesn't fit yet is cut off */
.mtk-progress[data-mtk-resizing] { overflow: hidden; white-space: nowrap; }
.mtk-progress-text { min-width: 0; }
.mtk-progress-stage { font-weight: var(--mtk-font-weight-semibold); }
.mtk-progress-detail { color: var(--mtk-color-text-secondary); font-variant-numeric: tabular-nums; }
/* the room kept for a load's widest count: as wide as its words, and no height */
.mtk-progress-reserve { display: block; height: 0; overflow: hidden; visibility: hidden; font-variant-numeric: tabular-nums; white-space: nowrap; }
.mtk-progress-detail:empty { display: none; }
/* the loading card's and the zoom card's button, a little narrower than a dialog's */
:is(.mtk-progress, .mtk-zoom-card) > .mtk-button { flex: none; padding: 0 10px; }
/* the card's X: a small white bubble on its top right corner */
.mtk-progress-close { position: absolute; top: -6px; right: -6px; width: 16px; height: 16px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: var(--mtk-close-hover-fill, var(--mtk-color-bg-surface)); color: var(--mtk-color-text); box-shadow: var(--mtk-shadow-close), 0 0 0 1px var(--mtk-color-border); cursor: pointer; }
.mtk-progress-close:hover { --mtk-close-hover-fill: var(--mtk-color-bg-surface-hover); }
.mtk-progress-close[hidden] { display: none; }
.mtk-progress-close > svg { width: 12px; height: 12px; fill: currentColor; }
@keyframes mtk-spin { to { transform: rotate(360deg); } }
.mtk-spinner { flex: none; width: 16px; height: 16px; box-sizing: border-box; border: 2px solid var(--mtk-color-border); border-top-color: var(--mtk-color-text); border-radius: 50%; animation: mtk-spin 0.8s linear infinite; }
@media (prefers-reduced-motion: reduce) { .mtk-spinner { animation-duration: 3s; } }
/* a failed load: a red mark in place of the spinner */
.mtk-progress[data-mtk-tone="critical"] .mtk-spinner { animation: none; border-color: var(--mtk-color-critical); background: var(--mtk-color-critical); }
.mtk-progress[data-mtk-tone="critical"] .mtk-progress-stage { color: var(--mtk-color-text-critical); }
/* stopped, or showing what an update found: no spinner */
.mtk-progress:is([data-mtk-tone="stopped"], [data-mtk-tone="done"]) .mtk-spinner { display: none; }
/* the export dialog: a segmented control for the format, then sections of checkboxes, each heading in capitals */
.mtk-segmented { display: grid; grid-template-columns: 1fr 1fr; gap: 2px; padding: 2px; border-radius: var(--mtk-border-radius-200); background: var(--mtk-color-segment-track); }
.mtk-segment { margin: 0; padding: 5px 0; border: 0; border-radius: var(--mtk-border-radius-150); background: var(--mtk-segment-chosen-background, transparent); box-shadow: var(--mtk-segment-chosen-shadow, none); color: var(--mtk-segment-chosen-color, var(--mtk-color-text-secondary)); font: inherit; font-weight: var(--mtk-font-weight-medium); text-align: center; cursor: pointer; }
.mtk-segment[aria-checked="true"] { --mtk-segment-chosen-background: var(--mtk-color-bg-surface); --mtk-segment-chosen-shadow: var(--mtk-shadow-segment); --mtk-segment-chosen-color: var(--mtk-color-text); }
.mtk-dialog-section { display: grid; gap: var(--mtk-space-100); margin-top: var(--mtk-space-300); }
.mtk-dialog-heading { margin: 0 0 2px; color: var(--mtk-color-text-secondary); }
/* a note sits under the words of its checkbox, close under it, with room before what follows */
.mtk-dialog-section .mtk-dialog-note { padding-left: 22px; }
.mtk-checkbox + .mtk-dialog-note { margin-top: -3px; }
.mtk-checkbox + .mtk-dialog-note:not(:last-child), .mtk-dialog-note + .mtk-dialog-note:not(:last-child) { margin-bottom: 10px; }
/* the log message keeps two lines' room in every state, so the dialog never changes size */
.mtk-dialog-message { height: 2.7em; }
/* a button that reads as a link, in the log message */
.mtk-dialog-link { margin: 0; padding: 0; border: 0; background: none; color: var(--mtk-color-text); font: inherit; text-decoration: underline; text-underline-offset: 2px; cursor: pointer; }
/* what is always redacted, in a plain gray box */
.mtk-dialog-aside { margin-top: 2px; padding: 10px var(--mtk-space-300); border-radius: var(--mtk-border-radius-300); background: var(--mtk-color-bg-surface-secondary); }
.mtk-dialog-section .mtk-dialog-aside .mtk-dialog-note { padding-left: 0; }
/* the danger frame: Polaris's critical banner with a heading, flat, with a hairline ring */
.mtk-danger { margin-top: var(--mtk-space-300); overflow: hidden; border-radius: var(--mtk-border-radius-300); box-shadow: 0 0 0 1px var(--mtk-color-border); }
.mtk-danger-bar { display: flex; align-items: center; gap: 6px; padding: var(--mtk-space-200) var(--mtk-space-300); background: var(--mtk-color-bg-fill-critical); color: var(--mtk-color-text-critical-on-bg-fill); }
.mtk-danger-bar > svg { width: 16px; height: 16px; }
.mtk-danger-body { display: grid; gap: var(--mtk-space-100); padding: 14px var(--mtk-space-400) var(--mtk-space-400); }
/* the danger frame's warning stays in the text color */
.mtk-danger-body .mtk-dialog-note { color: var(--mtk-color-text); }
`;
  const ALL_CSS = TOKENS_CSS + BUTTONS_CSS + PANEL_CSS + TREE_CSS + CANVAS_CSS;

  // the export dialog's remembered choices: the format, log counts, Mechanic links, leaving out error text and the full export
  function exportChoicesSaved(saved) {
    const choices = {format: 'html', logs: true, links: true, excludeErrors: false, everything: false};
    for (const name of Object.keys(choices)) if (saved && typeof saved[name] === typeof choices[name]) choices[name] = saved[name];
    return choices;
  }

  const state = {
    // remembered choices
    open: GM_getValue('open', false),
    width: GM_getValue('width', null),
    hideEmpty: GM_getValue('hideEmpty', false),
    layout: GM_getValue('layout', 'centered'),
    // log counts cost a request for each task run, so they're off unless chosen
    logs: GM_getValue('logs', false),
    // what plain scrolling does: 'move' or 'zoom'. Automatic, which guessed the device, now zooms
    scrolling: controls.scrollMode(GM_getValue('scrolling', 'zoom')),
    // the zoom the tree opens at and a double-click zooms to, in percent
    readingZoom: GM_getValue('readingZoom', 80),
    // the export dialog's last choices; those of its first version, before it was released, are dropped
    exportChoices: exportChoicesSaved(GM_getValue('exportChoices', {})),
    // each task has its own color; 'single' draws them all gray, which nothing offers
    areaColor: 'per-task',
    expanded: false,
    // the page being viewed: its event, and the task run open on it
    currentId: null,
    currentRun: null,
    // the chain on screen, what the renderer returned for it, and the card it has outlined
    chain: null,
    rendered: null,
    outlined: {id: null, run: null},
    // set when the view needs no move to reach the card just clicked in the tree
    clickedInTree: false,
    // set while the tree on screen is a first load's drawing of the events read so far
    partial: false,
  };
  let ui = null;

  function buildUi() {
    const launch = launchButton();
    launch.type = 'button';
    launch.hidden = true;
    launch.addEventListener('click', () => setOpen(true));

    const panel = htmlElement('aside', 'mtk-panel');
    panel.hidden = true;
    panel.setAttribute('aria-label', 'Event Navigator');

    const resizeHandle = htmlElement('div', 'mtk-resize-handle');
    resizeHandle.title = 'Drag to Resize';
    resizeHandle.addEventListener('pointerdown', startResize);

    const expand = controls.iconButton('expand', 'Expand', () => slidePanel(!state.expanded));
    expand.classList.add('mtk-expand-button');
    const status = htmlElement('div', 'mtk-status');
    status.setAttribute('aria-live', 'polite');
    // Settings: what scrolling does, whether log activity is read and shown, and the default zoom
    const navigation = controls.navigationSection(state, (name, value) => { state[name] = value; GM_setValue(name, value); });
    const logsSetting = controls.checkbox('Show log activity', () => {
      setLogs(!state.logs);
      controls.setChecked(logsSetting, state.logs);
    }, 'menuitemcheckbox');
    controls.setChecked(logsSetting, state.logs);
    const details = controls.menuSection('Event details', logsSetting, controls.menuNote('Loading log activity takes about 30% longer.'));
    const zoom = defaultZoomCard();
    const setZoom = textButton('mtk-button mtk-menu-button', 'Set Default Zoom', zoom.open);
    const zoomSection = controls.menuSection('Zoom', setZoom, controls.menuNote('Used when the event tree opens and when zooming to the current selection.'));
    const settings = [navigation, details, zoomSection];
    const headerButtons = htmlElement('div', 'mtk-header-buttons');
    headerButtons.append(controls.iconButton('export', 'Export', openExport), controls.menu('adjust', 'Settings', settings), controls.iconButton('close', 'Close', () => setOpen(false)));
    const row = htmlElement('div', 'mtk-header-row');
    row.append(expand, htmlElement('span', 'mtk-panel-title', 'Event Navigator'), status, headerButtons);
    const header = htmlElement('header', 'mtk-panel-header');
    header.append(row);

    const canvas = htmlElement('div', 'mtk-canvas'), tree = htmlElement('div', 'mtk-tree');
    canvas.append(tree);
    // on the canvas, as the first click of a double-click can redraw the cards
    canvas.addEventListener('dblclick', zoomCard);
    canvas.addEventListener('click', trackCard);
    canvas.addEventListener('click', secondClick, true);
    const view = controls.viewButtons({canvas, tree, values: state, onChange: setOption, selected: () => state.rendered && state.rendered.current, reach: renderer.reach, onScale: zoom.show});

    // refreshing acts on the chain, so it sits in the header by the status line, apart from export, settings and close
    const update = controls.iconButton('replay', 'Refresh', refreshClick);
    for (const away of ['pointerleave', 'blur']) update.addEventListener(away, cancelRebuild);
    headerButtons.prepend(update);
    const corner = htmlElement('div', 'mtk-corner-buttons');
    corner.append(view.group);
    // the loading card: what's being read, and a button to stop it or try again
    const progress = htmlElement('div', 'mtk-progress');
    progress.hidden = true;
    progress.setAttribute('role', 'status');
    const progressText = htmlElement('div', 'mtk-progress-text');
    const stage = htmlElement('div', 'mtk-progress-stage'), detail = htmlElement('div', 'mtk-progress-detail');
    // an unseen line holding the widest count, so the card keeps its width while the counts change
    const reserve = htmlElement('span', 'mtk-progress-reserve');
    reserve.setAttribute('aria-hidden', 'true');
    progressText.append(stage, detail, reserve);
    const progressButton = textButton('mtk-button', '', () => { if (card.action) card.action(); });
    const progressClose = closeBubble('Dismiss', () => endCard());
    progressClose.hidden = true;
    const progressDone = htmlElement('span', 'mtk-progress-done');
    progressDone.append(icon('checkCircle'));
    progress.append(htmlElement('span', 'mtk-spinner'), progressDone, progressText, progressButton, progressClose);
    progress.addEventListener('transitionend', endCardGlide);

    const canvasArea = htmlElement('div', 'mtk-canvas-area');
    canvasArea.append(canvas, corner, zoom.box, progress);

    const exportDialog = buildExportDialog();
    panel.append(resizeHandle, header, canvasArea, exportDialog.box);
    document.head.append(htmlElement('style', null, ALL_CSS));
    document.body.append(launch, panel);
    window.addEventListener('resize', applyWidth);
    // the status line moves under the title only when it doesn't fit beside it
    let headerWidth = 0;
    new ResizeObserver(entries => {
      const width = entries[0].contentRect.width;
      if (width !== headerWidth) { headerWidth = width; fitStatus(); }
    }).observe(header);
    return {launch, panel, resizeHandle, expand, row, status, canvas, canvasArea, tree, update, view: view.view, views: view, empty: view.empty, layout: view.layout, exportDialog,
      progress: {box: progress, stage, detail, reserve, button: progressButton, close: progressClose}};
  }

  // the default zoom, set on a card at the canvas's top right: minus and plus step the zoom 1% at a time, the zoom shows between them, and the
  // button saves it as the size the tree opens at. It stays until its X closes it
  function defaultZoomCard() {
    const box = htmlElement('div', 'mtk-zoom-card');
    box.hidden = true;
    const step = way => { if (ui) ui.view.step(way); };
    // a press steps once, and held, steps again every 60 ms after 300 ms; a click from the keyboard steps once
    const out = controls.iconButton('minus', 'Zoom Out', e => { if (!e.detail) step(-1); }), into = controls.iconButton('plus', 'Zoom In', e => { if (!e.detail) step(1); });
    for (const [button, way] of [[out, -1], [into, 1]]) {
      let repeat = 0;
      const stop = () => { clearTimeout(repeat); clearInterval(repeat); repeat = 0; };
      button.addEventListener('pointerdown', e => {
        if (e.button) return;
        stop();
        step(way);
        repeat = setTimeout(() => { repeat = setInterval(() => step(way), 60); }, 300);
      });
      for (const end of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) button.addEventListener(end, stop);
    }
    // no tooltips: the signs say what they do
    for (const b of [out, into]) delete b.dataset.mtkTooltip;
    const save = textButton('mtk-button', 'Set as Default', () => {
      state.readingZoom = Math.round(ui.view.scale * 100);
      GM_setValue('readingZoom', state.readingZoom);
      show();
    });
    const close = closeBubble('Close', () => { box.hidden = true; });
    const value = htmlElement('span', 'mtk-zoom-value');
    box.append(out, value, into, save, close);
    // the current zoom, and the button grayed out when it already is the default
    function show() {
      if (!ui || !ui.view) return;
      const now = Math.round(ui.view.scale * 100);
      value.textContent = now + '%';
      save.disabled = now === state.readingZoom;
    }
    function open() {
      box.hidden = false;
      show();
    }
    return {box, show, open};
  }

  // the round X on a card's corner
  function closeBubble(label, onClick) {
    const close = htmlElement('button', 'mtk-progress-close');
    close.type = 'button';
    close.title = label;
    close.setAttribute('aria-label', label);
    close.append(icon('close'));
    close.addEventListener('click', onClick);
    return close;
  }

  // a choice made with the view buttons, remembered
  function setOption(name, value) {
    state[name] = value;
    GM_setValue(name, value);
    draw('view');
  }

  // turning log counts on reads only the counts the chain is missing
  function setLogs(on) {
    state.logs = on;
    GM_setValue('logs', on);
    draw('view');
    if (on && state.chain) readMissingLogs(state.chain);
  }
  // the chain as drawn: with log counts off, it has none, whatever the saved chain holds
  function shownChain() {
    const chain = state.chain;
    if (!chain || state.logs) return chain;
    return withoutLogs(chain);
  }
  function withoutLogs(chain) {
    const events = {};
    for (const [id, e] of Object.entries(chain.events)) events[id] = Object.assign({}, e, {task_runs: e.task_runs.map(r => Object.assign({}, r, {logs: null}))});
    return Object.assign({}, chain, {events});
  }
  const unreadLogs = chain => Object.values(chain.events).flatMap(e => e.task_runs).filter(r => r.completed_at && r.logs == null);

  // a chain's missing log counts, a few at a time, for Show log activity or an export. Each run is read once a page
  // load; the chain is saved again unless a newer load of it has been saved since
  const logsTried = new Map();
  let logsReading = null;
  async function readMissingLogs(chain) {
    if (logsReading) return;
    let filled = 0;
    for (const run of unreadLogs(chain)) {
      const tried = logsTried.get(run.id);
      if (tried && tried.completed_at === run.completed_at && tried.logs != null) { run.logs = tried.logs; filled++; }
    }
    const runs = unreadLogs(chain).filter(r => !logsTried.has(r.id));
    if (!runs.length && !filled) return;
    const reading = logsReading = {done: 0, total: runs.length, stopped: false};
    // in the card, unless a load or an update's result has it; Cancel keeps the counts already read
    const onCard = () => card.owner === 'logs' && setCard('Loading log activity', reading.done + ' of ' + reading.total, {action: card.action});
    if (runs.length) {
      ui.exportDialog.refresh();
      if (!card.owner) startCard('Loading log activity', () => { reading.stopped = true; endCard('logs'); }, 'logs');
      onCard();
    }
    const wanted = () => !reading.stopped && (state.logs || logsForExport.has(chain.root));
    const next = async () => {
      for (let run; wanted() && (run = runs.shift()); ) {
        logsTried.set(run.id, {completed_at: run.completed_at, logs: null});
        try { run.logs = await readLogCount(run.id); } catch (err) { log('logs not read', err); }
        logsTried.get(run.id).logs = run.logs;
        reading.done++;
        onCard();
      }
    };
    await Promise.all(Array.from({length: CONCURRENT_EVENTS}, next));
    logsReading = null;
    endCard('logs');
    ui.exportDialog.refresh();
    chain.logs_missed = unreadLogs(chain).filter(r => logsTried.has(r.id)).length;
    const stored = GM_getValue('chain:' + chain.root, null);
    if (!stored || (stored.checked_at || stored.fetched_at) === (chain.checked_at || chain.fetched_at)) saveChain(chain);
    if (state.chain === chain) draw('view'); else showStatus();
    if (state.logs && state.chain && state.chain !== chain) readMissingLogs(state.chain);
  }

  function applyWidth() {
    const preferred = state.width || Math.min(Math.max(window.innerWidth - 620, 360), window.innerWidth - 300);
    const max = Math.max(320, window.innerWidth - 260);
    document.documentElement.style.setProperty('--mtk-panel-width', Math.round(Math.min(Math.max(preferred, 320), max)) + 'px');
  }

  function startResize(ev) {
    ev.preventDefault();
    const handle = ui.resizeHandle;
    handle.dataset.mtkDragging = '';
    handle.setPointerCapture(ev.pointerId);
    const move = e => { state.width = window.innerWidth - e.clientX; applyWidth(); };
    const stop = () => {
      delete handle.dataset.mtkDragging;
      handle.removeEventListener('pointermove', move);
      GM_setValue('width', state.width);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('lostpointercapture', stop, {once: true});
  }

  // slides the whole panel in from the right edge, or out past it
  function slideAside(out, done) {
    ui.panel.getAnimations().forEach(a => a.cancel());
    const duration = prefersReducedMotion() ? 0 : SLIDE_MS;
    const off = {transform: 'translateX(100%)'}, on = {transform: 'translateX(0)'};
    const slide = ui.panel.animate(out ? [on, off] : [off, on], {duration, easing: EASE_OUT, fill: 'forwards'});
    slide.onfinish = () => { done(); slide.cancel(); };
  }

  let slidingTimer = null;
  function setOpen(open) {
    state.open = open;
    GM_setValue('open', open);
    // Mechanic's page changes width along with the slide, so its edge stays at the panel's
    const page = document.documentElement;
    const pageFollows = docked => {
      page.toggleAttribute('data-mtk-sliding', true);
      // the old width has to be in place before the new one can be moved to
      void document.body.offsetWidth;
      page.toggleAttribute('data-mtk-docked', docked);
    };
    clearTimeout(slidingTimer);
    slidingTimer = setTimeout(() => page.removeAttribute('data-mtk-sliding'), SLIDE_MS + 50);
    if (open) {
      // following starts on each time the panel opens
      ui.views.setFollowing(true);
      syncVisibility();
      page.removeAttribute('data-mtk-docked');
      if (state.currentId) show(state.currentId);
      slideAside(false, () => {});
      pageFollows(!!state.currentId);
    } else {
      pageFollows(false);
      slideAside(true, () => { setExpanded(false); syncVisibility(); });
    }
  }

  function setExpanded(expanded) {
    state.expanded = expanded;
    ui.panel.toggleAttribute('data-mtk-expanded', expanded);
    controls.setIcon(ui.expand, expanded ? 'collapse' : 'expand', expanded ? 'Collapse' : 'Expand');
  }

  // the launch button: its words, then the compass, whose circle shows five of the task colors
  function launchButton() {
    const button = htmlElement('button', 'mtk-launch-button');
    button.setAttribute('aria-label', 'Event Navigator');
    // the needle of Polaris's compass, drawn as lines 1 unit wide, over the colored circle
    const needle = svgElement('svg', {viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', 'stroke-width': 1, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'aria-hidden': 'true'});
    needle.append(svgElement('path', {d: 'M12.85 7.15 L11.6 11.6 L7.15 12.85 L8.4 8.4 Z'}), svgElement('path', {d: 'M12.85 7.15 L11.6 11.6 L8.4 8.4 Z', fill: 'currentColor'}));
    const icon = htmlElement('span', 'mtk-launch-icon');
    icon.append(htmlElement('span', 'mtk-launch-circle'), needle);
    button.append(htmlElement('span', 'mtk-launch-words', 'Event Navigator'), icon);
    return button;
  }
  // the open width, measured, so the slide lasts its whole time
  function sizeLaunch() {
    const button = ui.launch;
    if (button.hidden) return;
    button.style.transition = 'none';
    button.style.maxWidth = 'none';
    const width = button.scrollWidth;
    button.style.maxWidth = '';
    button.getBoundingClientRect();
    button.style.transition = '';
    button.style.setProperty('--mtk-launch-open', width + 'px');
  }
  // 12 px below the top of the area Mechanic's page scrolls in, which starts below its banners, and room made at the end
  // of its page header when the header reaches under the button. Without them, at the top right. Mechanic names these with
  // CSS modules, a component's name and a hash that can change, so they're found by the name: AppBanners_App__ is the
  // scrolling area and ui_PageContext__ the header row (seen on the live page 2026-12-03)
  const byModule = name => document.querySelector(`[class*="${name}__"]`);
  let launchPlaced = '';
  function placeLaunch() {
    const button = ui.launch, root = document.documentElement;
    // hidden, the room goes and the last placement is forgotten, so both come back when the button shows again
    if (button.hidden) { root.removeAttribute('data-mtk-launch-room'); launchPlaced = ''; return; }
    const area = byModule('AppBanners_App');
    // the area starts a few pixels down even with no banner (5 px on the live page), which isn't a banner to clear
    const below = area ? area.getBoundingClientRect().top : 0, top = below > 20 ? below : 0;
    const header = byModule('ui_PageContext');
    const left = document.documentElement.clientWidth - 16 - 32;
    const room = !!header && header.getBoundingClientRect().right > left - 8;
    const placed = top + ' ' + room;
    if (placed === launchPlaced) return;
    launchPlaced = placed;
    button.style.setProperty('--mtk-launch-top', (top + 12) + 'px');
    root.toggleAttribute('data-mtk-launch-room', room);
  }
  // Mechanic's page changes under the button as it loads and as banners come and go; once a frame at most
  let launchFrame = 0;
  function watchLaunchPlace() {
    const again = () => { if (!launchFrame) launchFrame = requestAnimationFrame(() => { launchFrame = 0; placeLaunch(); }); };
    new MutationObserver(records => { if (records.some(r => !ui.panel.contains(r.target) && r.target !== ui.launch && !ui.launch.contains(r.target))) again(); })
      .observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden']});
    window.addEventListener('resize', again);
    if (document.fonts) document.fonts.ready.then(sizeLaunch);
  }

  function syncVisibility() {
    const onEvent = !!state.currentId;
    const wasHidden = ui.launch.hidden;
    ui.launch.hidden = !onEvent || state.open;
    if (wasHidden && !ui.launch.hidden) sizeLaunch();
    placeLaunch();
    ui.panel.hidden = !onEvent || !state.open;
    // the panel opens again on the selected card
    if (ui.panel.hidden) state.rendered = null;
    document.documentElement.toggleAttribute('data-mtk-docked', onEvent && state.open);
    applyWidth();
  }

  // ---------- status ----------

  // the status line is a row of messages, each [words], [words, tone] or [words, tone, {onClick, tip}]
  function setStatus(...messages) {
    ui.status.replaceChildren(...messages.map(([text, tone, button]) => {
      const message = htmlElement(button ? 'button' : 'span', 'mtk-status-message', text);
      if (tone) message.dataset.mtkTone = tone;
      if (button) {
        message.type = 'button';
        message.title = button.tip;
        message.addEventListener('click', button.onClick);
      }
      return message;
    }));
    fitStatus();
  }
  // the status line stays beside the title while it fits there on one line
  function fitStatus() {
    ui.row.removeAttribute('data-mtk-stacked');
    if (!ui.status.childElementCount) return;
    const line = parseFloat(getComputedStyle(ui.status).lineHeight) || 23;
    if (ui.status.offsetHeight > line * 1.5 || ui.status.scrollWidth > ui.status.clientWidth + 1) ui.row.setAttribute('data-mtk-stacked', '');
  }

  // ---------- the loading card ----------

  // a load shows its card only once it has taken a moment, so a quick update doesn't flash it; an update's result closes
  // by itself after a while. owner says what the card shows: 'load', 'logs' or 'result'
  const CARD_DELAY_MS = 300, RESULT_MS = 3000, FADE_MS = 200;
  // reserve: the widest count the card keeps room for while it shows a load or a read
  const card = {timer: null, closing: null, action: null, owner: null, reserve: ''};
  // the digits are tabular, so three of them hold room for any count up to 999
  const RESERVES = {load: '000 loaded, 000 waiting', logs: '000 of 000', watch: '000 of 000 events finished'};
  // primary: the button takes an action, so it's black; dismissible: a round X on the card's corner closes it
  function setCard(stage, detail = '', {button = '', action = null, tone = null, primary = false, dismissible = false} = {}) {
    const {box} = ui.progress;
    const from = box.hidden ? 0 : box.getBoundingClientRect().width;
    ui.progress.close.hidden = !dismissible;
    ui.progress.button.toggleAttribute('data-mtk-primary', primary);
    ui.progress.stage.textContent = stage;
    ui.progress.detail.textContent = detail;
    ui.progress.reserve.textContent = card.reserve;
    ui.progress.button.textContent = button;
    box.toggleAttribute('data-mtk-buttonless', !button);
    card.action = action;
    if (tone) box.dataset.mtkTone = tone; else delete box.dataset.mtkTone;
    glideCardWidth(from);
  }
  // the card's width glides from what the words before took to what the new ones take
  function glideCardWidth(from) {
    const {box} = ui.progress;
    box.style.width = '';
    delete box.dataset.mtkResizing;
    if (!from || prefersReducedMotion()) return;
    const to = box.getBoundingClientRect().width;
    if (Math.abs(to - from) < 0.5) return;
    box.dataset.mtkResizing = '';
    box.style.width = from + 'px';
    // reading a size applies the width to glide from
    box.getBoundingClientRect();
    box.style.width = to + 'px';
  }
  function endCardGlide(e) {
    if (e.target !== ui.progress.box || e.propertyName !== 'width') return;
    ui.progress.box.style.width = '';
    delete ui.progress.box.dataset.mtkResizing;
  }
  // the card taken over by something new: its timers stopped and its fade undone
  function takeCard(owner) {
    clearTimeout(card.timer);
    clearTimeout(card.closing);
    card.owner = owner;
    card.reserve = RESERVES[owner] || '';
    delete ui.progress.box.dataset.mtkFading;
  }
  // a load or a read has started
  function startCard(stage, action, owner = 'load') {
    takeCard(owner);
    setCard(stage, '', {action});
    card.timer = setTimeout(() => { ui.progress.box.hidden = false; }, CARD_DELAY_MS);
  }
  const cardShowing = () => !ui.progress.box.hidden;
  function showCardNow() {
    clearTimeout(card.timer);
    ui.progress.box.hidden = false;
  }
  // owner: end it only if it still shows that
  function endCard(owner) {
    if (typeof owner === 'string' && card.owner !== owner) return;
    takeCard(null);
    ui.progress.box.hidden = true;
    ui.progress.box.style.width = '';
    delete ui.progress.box.dataset.mtkResizing;
    card.action = null;
  }
  // what an update found: it closes by itself, unless Mechanic reports a change the update couldn't load
  function showResult(note) {
    takeCard('result');
    showCardNow();
    if (note.missed) {
      setCard('Mechanic data has changed', 'Rebuild to see the changes', {button: 'Rebuild', tone: 'done', primary: true, dismissible: true, action: () => { endCard(); if (state.currentId) show(state.currentId, 'rebuild'); }});
      return;
    }
    setCard(note.words, '', {tone: 'done'});
    card.closing = setTimeout(() => fadeCard('result'), RESULT_MS);
  }
  // a result card fades out before it's put away
  function fadeCard(owner) {
    if (card.owner !== owner) return;
    clearTimeout(card.closing);
    ui.progress.box.dataset.mtkFading = '';
    card.closing = setTimeout(() => endCard(owner), prefersReducedMotion() ? 0 : FADE_MS);
  }
  // the browser paints the card before the tree is drawn, as drawing a large tree holds up the page
  const painted = () => new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0)));
  function showStatus() {
    const chain = state.chain;
    if (!chain) { setStatus(); return; }
    const s = renderer.stats(chain);
    const stops = renderer.failures(chain), at = failureIndex(stops);
    setStatus(...[
      stops.length && [(at >= 0 && stops.length > 1 ? at + 1 + ' of ' : '') + stops.length + ' failed', 'critical', {onClick: nextFailure, tip: stops.length > 1 ? 'Go to the Next Failure' : 'Go to the Failure'}],
      state.logs && !logsReading && chain.logs_missed && ['log activity couldn’t be read for ' + plural(chain.logs_missed, 'run'), 'caution'],
      chain.truncated && ['stopped at ' + MAX_EVENTS + ' events', 'caution'],
      chain.root_missing && ['earlier events deleted by Mechanic', 'caution'],
      s.missing && [plural(s.missing, 'child event') + ' no longer available', 'caution'],
    ].filter(Boolean));
  }

  // the failure selected, or -1; a failure on an event's own card matches whichever run is open
  function failureIndex(stops) {
    const {id, run} = state.outlined;
    return stops.findIndex(f => f.id === id && (!f.run || f.run === run));
  }
  // the failed message goes to each failure in turn: the next after the one selected, or the first
  // after the selected event's time, and round to the first after the last
  function nextFailure(ev) {
    const chain = state.chain;
    if (!chain || !state.rendered) return;
    const stops = renderer.failures(chain);
    if (!stops.length) return;
    const at = failureIndex(stops), current = chain.events[state.outlined.id];
    const after = current ? Date.parse(current.created_at) : -Infinity;
    const next = at >= 0 ? stops[(at + 1) % stops.length] : stops.find(f => f.at > after) || stops[0];
    selectEvent(next.id, ev, next.run);
    // the card may be anywhere, so the view centres it
    const spot = renderer.spot(state.rendered, next.id, next.run);
    if (spot) ui.view.center(spot.x, spot.y);
    showStatus();
  }

  // the update button's tooltip says how long ago the chain was checked, and a dot on it says there's
  // newer data: certainly after a Retry in this browser, possibly when Mechanic's stamp has moved
  const relative = new Intl.RelativeTimeFormat('en', {numeric: 'auto'});
  function ago(iso) {
    const seconds = Math.round((Date.now() - Date.parse(iso)) / 1000);
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return relative.format(-Math.floor(seconds / 60), 'minute');
    if (seconds < 86400) return relative.format(-Math.floor(seconds / 3600), 'hour');
    return relative.format(-Math.floor(seconds / 86400), 'day');
  }
  function showAge() {
    const chain = state.chain;
    const retried = !!(chain && chain.retried && chain.retried.length), moved = !!(chain && stampMoved.has(chain.root));
    // a change an update couldn't load needs a rebuild
    const needed = !!(chain && chain.rebuild_needed);
    const words = needed ? 'Rebuild Required' : retried ? 'Updates Available' : moved ? 'Mechanic Reports a Change' : 'Refresh';
    if (!confirmingSince) controls.setLabel(ui.update, chain ? words + ' (loaded ' + ago(chain.checked_at || chain.fetched_at) + ')' : words);
    if (needed) ui.update.dataset.mtkAttention = 'rebuild';
    else if (retried || moved) ui.update.dataset.mtkAttention = 'update';
    else delete ui.update.dataset.mtkAttention;
  }

  // one request for the first event's record, once a page load, when a saved chain is opened; a change starts an update
  const stampMoved = new Set(), stampChecked = new Set();
  async function checkStamp(chain) {
    if (!chain.stamp || stampChecked.has(chain.root)) return;
    stampChecked.add(chain.root);
    try {
      const response = await api('/events/' + chain.root);
      if (!sameStamp(stampOf(recordOf(response)), chain.stamp)) {
        stampMoved.add(chain.root);
        // the saved copy is out of date: with it on screen, it's updated by itself
        if (!ui.panel.hidden && !loading && state.chain && state.chain.root === chain.root && state.currentId) show(state.currentId, 'update');
      }
      showAge();
    } catch (err) {
      log('stamp not read', err);
    }
  }

  // a Retry on Mechanic's page marks the event it's on, so the next update reads that event again; the tree updates
  // this long after Mechanic takes it
  const RETRY_PATH = /\/api\/(?:events|tasks|actions)\/runs\/[0-9a-f-]+\/perform\b/, RETRY_UPDATE_MS = 1500;
  function markRetried(id) {
    const chain = state.chain && state.chain.events[id] ? state.chain : cachedChainFor(id);
    if (!chain) return;
    chain.retried = [...new Set((chain.retried || []).concat(id))];
    const stored = GM_getValue('chain:' + chain.root, null);
    if (stored) GM_setValue('chain:' + chain.root, Object.assign(stored, {retried: chain.retried}));
    showAge();
  }
  const pageFetch = pageWindow.fetch;
  pageWindow.fetch = function (input, init) {
    const url = String(typeof input === 'string' ? input : (input && input.url) || '');
    const method = (init && init.method) || (input && input.method) || 'GET';
    const retry = /^post$/i.test(method) && RETRY_PATH.test(url) && state.currentId;
    if (retry) markRetried(state.currentId);
    const answer = pageFetch.apply(this, arguments);
    // with the chain on screen, the tree updates by itself a moment after Mechanic takes the Retry, and the watching
    // follows the new run
    if (retry) {
      const id = state.currentId;
      Promise.resolve(answer).then(() => setTimeout(() => {
        if (!ui.panel.hidden && !loading && state.chain && state.chain.events[id] && state.currentId === id) show(id, 'update');
      }, RETRY_UPDATE_MS), () => {});
    }
    return answer;
  };

  // Refresh updates the chain, or rebuilds it when it needs that or with Option or Alt held. Rebuilding loads the whole
  // chain again, so it takes two clicks
  let confirmingSince = 0;
  function refreshClick(ev) {
    if (!state.currentId) return;
    if (!confirmingSince && !(state.chain && state.chain.rebuild_needed) && !ev.altKey) {
      show(state.currentId, 'update');
      return;
    }
    if (!confirmingSince) {
      confirmingSince = Date.now();
      ui.update.dataset.mtkConfirming = '';
      controls.setLabel(ui.update, 'Click Again to Rebuild');
      return;
    }
    // too soon to be meant: the second half of a double-click
    if (Date.now() - confirmingSince < 400) return;
    cancelRebuild();
    show(state.currentId, 'rebuild');
  }
  function cancelRebuild() {
    if (!confirmingSince) return;
    confirmingSince = 0;
    delete ui.update.dataset.mtkConfirming;
    showAge();
  }

  // ---------- drawing ----------

  // reason 'new': another chain. 'same': this chain again; a card from before stays put on screen, and
  // the view glides to the current card only if it's off screen and wasn't just clicked in the tree.
  // 'view': a view choice changed, and the middle of the view stays put. With nothing drawn yet, as
  // when the panel has just opened, the view opens on the current card
  function draw(reason) {
    const chain = state.chain, before = state.rendered;
    // a hidden panel has no size to draw into
    if (!chain || ui.panel.hidden) return;

    // view: a setting changed; same: the chain changed; select: the selection changed and took a redraw
    const selectedIn = positions => renderer.selectedKey(positions, state.currentId, state.currentRun);
    const hold = before && reason !== 'new' ? ui.view.holdView(before.positions, selectedIn(before.positions)) : null;
    const drawnBefore = !!(before && selectedIn(before.positions));
    const shown = shownChain();
    state.rendered = renderer.render(ui.tree, shown, {previous: before && reason !== 'view' && reason !== 'new' ? state.outlined : null, hideEmpty: state.hideEmpty, layout: state.layout, areaColor: state.areaColor, currentId: state.currentId, currentRun: state.currentRun, onSelect: selectEvent});
    state.outlined = {id: state.currentId, run: state.currentRun};
    ui.view.setSize(state.rendered.width, state.rendered.height);

    const {positions, current} = state.rendered;
    if (hold) {
      hold(positions);
      // the view goes to the selected card only when it's newly chosen or drawn for the first time
      const glide = reason === 'select' ? !state.clickedInTree : !drawnBefore;
      if (current && glide) showSpot(current);
    } else {
      ui.view.open(current);
    }
    state.clickedInTree = false;

    showAge();
    showStatus();
  }

  // the tree of a first load, drawn from the events read so far. The selected card is held still once it's drawn, and
  // until then the card nearest the middle; task titles come from the saved task names
  const PARTIAL_MS = 1000;
  // a drawing of the events read so far, at most once every PARTIAL_MS with the latest of them
  function throttled(drawNow) {
    let drawnAt = 0, timer = null, latest = [];
    const call = (...args) => {
      latest = args;
      if (timer) return;
      timer = setTimeout(() => {
        timer = null;
        drawnAt = performance.now();
        drawNow(...latest);
      }, Math.max(0, PARTIAL_MS - (performance.now() - drawnAt)));
    };
    call.cancel = () => clearTimeout(timer);
    return call;
  }
  function drawPartial(root, events) {
    if (ui.panel.hidden || !events[root]) return;
    const saved = GM_getValue('tasks:' + shopDomain(), null);
    const chain = {root, events: Object.assign({}, events), names: (saved && saved.names) || {}};
    const before = state.rendered;
    const selected = before && renderer.selectedKey(before.positions, state.currentId, state.currentRun);
    const hold = before ? ui.view.holdView(before.positions, selected) : null;
    state.rendered = renderer.render(ui.tree, state.logs ? chain : withoutLogs(chain), {hideEmpty: state.hideEmpty, layout: state.layout, areaColor: state.areaColor, currentId: state.currentId, currentRun: state.currentRun, onSelect: selectEvent});
    state.outlined = {id: state.currentId, run: state.currentRun};
    state.partial = true;
    ui.view.setSize(state.rendered.width, state.rendered.height);
    const {positions} = state.rendered;
    if (hold) {
      hold(positions);
      // the selected card, drawn for the first time, is glided into view
      const current = state.rendered.current;
      if (current && !selected) showSpot(current);
    } else ui.view.open(state.rendered.current);
  }

  // the selected card brought into view: into place while following, and otherwise only when it's off screen or near an edge
  function showSpot(spot) {
    if (ui.views.following) ui.view.follow(spot.x - spot.width / 2 - renderer.reach.left, spot.x + spot.width / 2 + renderer.reach.right, spot.y);
    else ui.view.ensureVisible(spot.x, spot.y, spot.width, spot.height);
  }
  // moves the outline to the selected card; false when that takes a redraw
  function moveOutline(id, run) {
    if (!state.rendered || !renderer.select(ui.tree, {currentId: id, currentRun: run, hideEmpty: state.hideEmpty})) return false;
    state.rendered.current = renderer.spot(state.rendered, id, run);
    state.outlined = {id, run};
    // the failed message counts from the selection
    showStatus();
    return true;
  }
  // the selection changed within the chain on screen
  function reselect() {
    if (!moveOutline(state.currentId, state.currentRun)) { draw('select'); return; }
    const current = state.rendered.current;
    if (current && !state.clickedInTree) showSpot(current);
    state.clickedInTree = false;
  }

  function showChain(chain) {
    // after a partial drawing, the tree is drawn again in place rather than opened anew
    const reason = (state.chain && state.chain.root === chain.root) || state.partial ? 'same' : 'new';
    state.partial = false;
    state.chain = chain;
    draw(reason);
    if (state.logs) readMissingLogs(chain);
    // the chain on screen has changed, whatever changed it, so the watching looks again at its quickest
    if (watch.root === chain.root) watch.changedAt = Date.now();
    watchChain();
  }

  // ---------- watching a chain that's still running ----------
  // While the chain on screen has unfinished events, they are read again: each one's record, its task runs and the
  // actions of each run still going, up to WATCH_MOST of them a look, the longest unchecked first, 4 at a time. An event
  // that has only to wait for its scheduled time, one not run yet whose parent's event actions for its topic are all due
  // later, is read once a scheduled time in the chain has come, or every minute. Whatever has changed, finished or gained
  // children is then read in full and the chain updated in place. Looks come every 2 seconds while the chain is changing,
  // and every 30 seconds, then every minute, once it has been quiet for a minute, then ten. Nothing is read while the tab
  // is hidden, the panel is closed or a load is running
  const WATCH_STEPS = [[60e3, 2e3], [600e3, 30e3], [Infinity, 60e3]], WATCH_MOST = 10, WAITING_MS = 60e3;
  // a scheduled event coming due is looked at this long after its time
  const DUE_LOOK_MS = 1000;
  // the times the chain's event actions asked for
  const scheduledTimes = events => events.flatMap(e => e.task_runs).flatMap(r => r.actions).map(a => timeOf(a.scheduled)).filter(t => !isNaN(t));
  const watch = {timer: null, countdown: null, root: null, changedAt: 0, lookedAt: 0, waitingAt: 0, checked: new Map(), shown: false};
  function watchChain() {
    clearTimeout(watch.timer);
    const chain = state.chain, events = chain ? Object.values(chain.events) : [];
    // the card says Finished once every event's own work is done; the watching goes on, without a card, until Mechanic
    // has marked them finished too, so the saved chain matches Mechanic's
    const busy = events.some(renderer.pending);
    if (!busy && watch.shown && chain && watch.root === chain.root) {
      finishWatchCard();
      watch.shown = false;
    }
    if (!events.some(unfinishedEvent)) {
      clearTimeout(watch.countdown);
      watch.root = null;
      watch.shown = false;
      return;
    }
    if (watch.root !== chain.root) Object.assign(watch, {root: chain.root, changedAt: Date.now(), lookedAt: Date.now(), waitingAt: Date.now(), checked: new Map(), shown: false});
    if (busy) showWatchCard(chain);
    const now = Date.now(), quiet = now - watch.changedAt, pace = WATCH_STEPS.find(([until]) => quiet < until)[1];
    // a scheduled event coming due is looked at a second after its time, not at the next regular look
    const next = Math.min(...scheduledTimes(events).filter(t => t > now));
    watch.timer = setTimeout(watchTick, isFinite(next) ? Math.max(500, Math.min(pace, next - now + DUE_LOOK_MS)) : pace);
  }
  async function watchTick() {
    const chain = state.chain;
    if (!chain || chain.root !== watch.root || document.hidden || ui.panel.hidden || loading) { watchChain(); return; }
    const number = loadNumber, gone = () => number !== loadNumber || state.chain !== chain;
    const now = Date.now(), events = Object.values(chain.events);
    // a scheduled time come since the last look, or a minute gone by, brings the waiting events in
    const cameDue = scheduledTimes(events).some(t => t > watch.lookedAt && t <= now);
    const waitingDue = cameDue || now - watch.waitingAt >= WAITING_MS;
    if (waitingDue) watch.waitingAt = now;
    // a scheduled event coming due starts things moving again, so the looks are at their quickest
    if (cameDue) watch.changedAt = now;
    watch.lookedAt = now;
    const look = events.filter(e => unfinishedEvent(e) && (waitingDue || !waitingForSchedule(chain, e, now)))
      .sort((a, b) => (watch.checked.get(a.id) || 0) - (watch.checked.get(b.id) || 0)).slice(0, WATCH_MOST);
    const changed = new Set();
    try {
      await inBatches(look, async e => {
        if (gone()) return;
        watch.checked.set(e.id, now);
        try {
          const record = recordOf(await api('/events/' + e.id));
          const kids = record.child_event_ids || [];
          if ((record.completed_at || null) !== e.completed_at || kids.some(k => !chain.events[k])) { changed.add(e.id); return; }
          // an event with no task runs is done once its event run stops
          if (!e.task_runs.length && !e.run_stopped_at && await eventRunsStopped(e.id)) { changed.add(e.id); return; }
          const list = await api('/tasks/runs?event_id=' + encodeURIComponent(e.id));
          if (runsKey(list.task_runs || []) !== runsKey(e.task_runs)) { changed.add(e.id); return; }
          // actions performed since a run still going was read
          for (const run of e.task_runs.filter(r => !r.completed_at || r.actions.some(a => !a.completed_at))) {
            const reply = await api('/actions/runs?task_run_id=' + encodeURIComponent(run.id));
            if (actionsKey(reply.action_runs || []) !== actionsKey(run.actions)) { changed.add(e.id); return; }
          }
        } catch (err) {
          // deleted by Mechanic: left as it was saved
          if (err.status !== 404) throw err;
        }
      });
      if (changed.size && !gone()) {
        watch.changedAt = Date.now();
        // new events are drawn as they're read, as on a first load, rather than all at the end
        const partial = throttled(events => { if (!gone()) drawPartial(chain.root, Object.assign({}, chain.events, events)); });
        const {chain: updated} = await updateChain(chain, () => {}, state.logs, gone, {quick: true, only: changed, onEvents: partial}).finally(partial.cancel);
        if (!gone()) {
          saveChain(updated);
          showChain(updated);
          return;
        }
      }
    } catch (err) {
      if (!err.stopped) log('watching', err);
    }
    if (!gone()) watchChain();
  }
  // not run yet, and every event action in its parent for its topic is due later
  function waitingForSchedule(chain, e, now) {
    const parent = !e.task_runs.length && e.parent && chain.events[e.parent];
    if (!parent) return false;
    const actions = parent.task_runs.flatMap(r => r.actions).filter(a => a.type === 'event' && a.topic === e.topic);
    return actions.length > 0 && actions.every(a => timeOf(a.scheduled) > now);
  }
  // the card while the chain runs: how far along it is, or when the next scheduled event is due. It has no X: it stays
  // until the chain finishes
  function showWatchCard(chain) {
    if (card.owner && card.owner !== 'watch') return;
    const events = Object.values(chain.events), left = events.filter(renderer.pending);
    // nothing running but events waiting for their scheduled time: when the next one is due
    const now = Date.now();
    const running = e => !waitingForSchedule(chain, e, now);
    const onlyWaiting = left.some(e => waitingForSchedule(chain, e, now)) && !left.some(running);
    const due = onlyWaiting ? Math.min(...scheduledTimes(events).filter(t => t > now)) : Infinity;
    const detail = isFinite(due) ? 'Next event ' + inTime(due) : (events.length - left.length) + ' of ' + events.length + ' events finished';
    if (card.owner !== 'watch') {
      takeCard('watch');
      showCardNow();
    }
    watch.shown = true;
    setCard('Waiting on Mechanic', detail, {action: null});
    clearTimeout(watch.countdown);
    if (isFinite(due)) countDown(due);
  }
  // the countdown steps each second on its own clock, between looks at Mechanic, as the rounded seconds left change
  function countDown(due) {
    const left = due - Date.now();
    if (card.owner !== 'watch' || left <= 0) return;
    ui.progress.detail.textContent = 'Next event ' + inTime(due);
    watch.countdown = setTimeout(() => countDown(due), ((left - 500) % 1000 + 1000) % 1000 + 20);
  }
  // the last event finished: the card says so, and fades out
  function finishWatchCard() {
    clearTimeout(watch.countdown);
    if (card.owner !== 'watch') return;
    takeCard('result');
    setCard('Finished', '', {tone: 'done'});
    card.closing = setTimeout(() => fadeCard('result'), RESULT_MS);
  }
  // a time to come, as in 30 sec, in 4 min or in 2 h
  function inTime(at) {
    const seconds = Math.max(1, Math.round((at - Date.now()) / 1000));
    if (seconds < 60) return 'in ' + seconds + ' sec';
    if (seconds < 3600) return 'in ' + Math.round(seconds / 60) + ' min';
    return 'in ' + Math.round(seconds / 3600) + ' h';
  }

  // the event being read from Mechanic; only the newest load is shown, and an older one stops. loadingKnown holds the
  // events a first load has read, with their parents and children: all of them are in the chain on its way
  let loading = null, loadNumber = 0, loadingKnown = new Set();
  function cancelLoad() {
    if (!loading) return;
    loading = null;
    loadNumber++;
    ui.update.disabled = false;
    endCard();
    showStatus();
  }

  // shows the chain holding an event: the one on screen, a saved one, or one read from Mechanic.
  // how: 'update' reads again only what can still change, 'rebuild' reads everything
  async function show(id, how) {
    state.currentId = id;
    const onScreen = !!(state.chain && state.chain.events[id]);
    const saved = onScreen ? state.chain : cachedChainFor(id);
    if (!how && saved) {
      // a load of some other chain no longer matters
      if (loading && !saved.events[loading]) cancelLoad();
      if (onScreen) reselect(); else { endCard(); forgetRecords(); showChain(saved); checkStamp(saved); }
      return;
    }
    // an event of the chain still loading: the load goes on, and the tree is drawn on this event when it arrives
    if (!how && loading && loadingKnown.has(id)) return;
    const updating = how === 'update' && !!saved;
    const number = ++loadNumber, latest = () => number === loadNumber, stopped = () => !latest();
    loading = id;
    loadingKnown = new Set([id]);
    const learn = record => { if (latest() && record) for (const known of [record.id, record.parent_event_id, ...(record.child_event_ids || [])]) if (known) loadingKnown.add(known); };
    ui.update.disabled = true;
    // the chain on screen stays usable while it's read again; another chain's tree is cleared away
    const again = onScreen && !!how;
    if (!again) forgetRecords();
    if (!again && (state.chain || state.partial)) {
      state.chain = null;
      state.rendered = null;
      state.partial = false;
      ui.tree.replaceChildren();
    }
    const words = updating ? 'Checking for updates' : how === 'rebuild' ? 'Rebuilding the event tree' : 'Loading the event tree';
    // the events read so far, which a stopped load reports
    let read = 0;
    startCard(words, () => {
      cancelLoad();
      // with nothing left on screen, the card stays to offer the load again
      if (!state.chain) {
        showCardNow();
        setCard('Loading stopped', read ? plural(read, 'event') + ' read' : '', {button: 'Load Again', action: () => show(id, how), tone: 'stopped', primary: true});
      }
    });
    showStatus();
    try {
      const progress = (stage, detail, count) => {
        if (!latest()) return;
        if (count != null) read = count;
        setCard(stage, detail, {action: card.action});
      };
      // a first load draws the events read so far
      const partial = throttled((root, events) => { if (latest() && !state.chain) drawPartial(root, events); });
      // the drawing as it loads needs the task names, which the end of the load would read anyway
      if (!again) taskNames(shopDomain());
      const {chain, note} = updating ? await updateChain(saved, progress, state.logs, stopped) : {chain: await loadChain(id, progress, state.logs, stopped, learn, again ? null : partial), note: null};
      partial.cancel();
      if (!latest()) return;
      logRecordSize();
      saveChain(chain);
      stampMoved.delete(chain.root);
      stampChecked.add(chain.root);
      if (cardShowing()) {
        setCard('Drawing ' + Object.keys(chain.events).length + ' events');
        await painted();
        if (!latest()) return;
      }
      endCard();
      showChain(chain);
      if (note) showResult(note);
    } catch (err) {
      if (err.stopped || !latest()) return;
      log(err);
      showStatus();
      showCardNow();
      card.reserve = '';
      // over a tree that's still there, the card can also be put away with its X
      if (state.chain) setCard('Could not update the event tree', err.message, {button: 'Try Again', action: () => { endCard(); show(id, how); }, tone: 'critical', primary: true, dismissible: true});
      else setCard('Could not load the event tree', err.message, {button: 'Try Again', action: () => show(id, how), tone: 'critical', primary: true});
    } finally {
      if (latest()) {
        loading = null;
        ui.update.disabled = false;
      }
    }
  }

  function onRoute() {
    const match = location.pathname.match(EVENT_PATH);
    const id = match ? match[1].toLowerCase() : null;
    // the task run open on the event page
    const run = (id && new URLSearchParams(location.search).get('task_run_id')) || null;
    const sameEvent = id === state.currentId;
    if (sameEvent && run === state.currentRun) return;
    state.currentId = id;
    state.currentRun = run;
    // only the outline moves; a chain still loading draws it when it arrives
    if (sameEvent) {
      if (state.open && state.chain && state.chain.events[id]) reselect();
      return;
    }
    if (!id) cancelLoad();
    syncVisibility();
    if (id && state.open) show(id);
  }

  // ---------- clicks on the canvas ----------

  // slides the panel open or back to the side, carrying a point of the tree to the middle of its
  // width at the same height; with no point, whatever is in the middle stays there
  let slideNumber = 0;
  function slidePanel(expanded, point) {
    if (!state.rendered) { setExpanded(expanded); return; }
    if (!point) {
      const zero = ui.view.toScreen(0, 0);
      point = {x: (ui.canvas.clientWidth / 2 - zero.x) / ui.view.scale, y: (ui.canvas.clientHeight / 2 - zero.y) / ui.view.scale};
    }
    const before = ui.canvas.getBoundingClientRect(), on = ui.view.toScreen(point.x, point.y);
    const from = {x: before.left + on.x, y: before.top + on.y, width: ui.panel.getBoundingClientRect().width};
    ui.view.hold(true);
    ui.panel.style.width = '';
    setExpanded(expanded);
    const after = ui.canvas.getBoundingClientRect();
    const to = {x: after.left + after.width / 2, width: ui.panel.getBoundingClientRect().width};
    const time = prefersReducedMotion() ? 0 : SLIDE_MS;
    const number = ++slideNumber;
    let started = null;
    const step = now => {
      // a newer slide takes over
      if (number !== slideNumber) return;
      if (started == null) started = now;
      const t = time ? Math.min(1, (now - started) / time) : 1, eased = 1 - Math.pow(1 - t, 3);
      ui.panel.style.width = t < 1 ? from.width + (to.width - from.width) * eased + 'px' : '';
      const box = ui.canvas.getBoundingClientRect();
      ui.view.pin(point.x, point.y, from.x + (to.x - from.x) * eased - box.left, from.y - box.top);
      // the last resize is reported after this frame
      if (t < 1) requestAnimationFrame(step);
      else requestAnimationFrame(() => requestAnimationFrame(() => { if (number === slideNumber) ui.view.hold(false); }));
    };
    step(performance.now());
  }

  // the card last clicked
  let tracked = {card: null, at: 0};
  // the card a click landed on; only the selected card's outline takes clicks
  function cardAt(target) {
    const outline = target.closest('.mtk-selection-outline');
    return outline ? outline.nextElementSibling : target.closest('.mtk-card');
  }
  const cardPoint = card => (card && state.rendered && state.rendered.positions[card.dataset.mtkRun || card.dataset.mtkEvent]) || null;
  // with no modifier keys
  const plainClick = ev => !(ev.metaKey || ev.ctrlKey || ev.shiftKey);
  // a card's span from left to right, with its outline, and its height
  function cardSpan(card) {
    const point = cardPoint(card), half = card && card.offsetWidth / 2;
    return point && [point.x - half - renderer.reach.left, point.x + half + renderer.reach.right, point.y];
  }
  // while following, a click brings its card to the middle of the height, and sideways only if part of it or its
  // outline is out of view
  function trackCard(ev) {
    const card = plainClick(ev) && cardAt(ev.target), at = cardSpan(card);
    if (!at) return;
    tracked = {card, at: Date.now()};
    if (ui.views.following) ui.view.follow(...at);
  }
  // the first click of a double-click may have moved its card, so the second one leaves whatever is now under the
  // pointer alone
  function secondClick(ev) {
    if (ev.detail >= 2 && Date.now() - tracked.at < DOUBLE_CLICK_MS) ev.stopPropagation();
  }
  // a double-click zooms the card of its first click to the reading size and turns following on
  function zoomCard(ev) {
    if (!plainClick(ev)) return;
    const card = Date.now() - tracked.at < DOUBLE_CLICK_MS ? tracked.card : cardAt(ev.target), at = cardSpan(card);
    if (!at) return;
    ui.views.setFollowing(true);
    ui.view.zoomTo(...at);
  }

  function selectEvent(id, ev, run) {
    // a task's card opens its run, at the address Mechanic's own list uses
    const path = '/events/' + id + (run ? '?task_run_id=' + run : '');
    const base = adminBase();
    if ((ev.metaKey || ev.ctrlKey || ev.shiftKey) && base) {
      window.open(base + path, '_blank', ev.shiftKey ? 'popup' : '');
      return;
    }
    moveOutline(id, run);
    if (id === state.currentId && run === state.currentRun) return;
    // the view is where it should be
    state.clickedInTree = true;
    const router = pageWindow.next && pageWindow.next.router;
    if (router && typeof router.push === 'function') router.push(path);
    else {
      const query = new URLSearchParams(pageWindow.location.search);
      if (run) query.set('task_run_id', run); else query.delete('task_run_id');
      pageWindow.location.assign('/events/' + id + (query.toString() ? '?' + query : ''));
    }
  }

  // ---------- export ----------

  const timeText = iso => new Date(iso).toLocaleString(undefined, {month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'});

  function fileName(extension) {
    const d = new Date();
    const day = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    return 'event-tree-' + state.chain.root.slice(0, 8) + '-' + day + '.' + extension;
  }

  // ---------- the export dialog ----------

  // redacted in error messages in every export but the full one: web addresses cut to their host, email
  // addresses, and passwords, keys and tokens where something names them
  const ENDING = /[.,;:!?)\]]+$/;
  const REDACTIONS = [
    [/\b(https?:\/\/)([^\s/?#@"'<>\\]*@)?([^\s/?#"'<>\\]+)([^\s"'<>\\]*)/gi, (whole, scheme, user, host, rest) => {
      const ending = (rest.match(ENDING) || [''])[0], path = rest.slice(0, rest.length - ending.length);
      return scheme + host + (user || path.replace(/^\/$/, '') ? '/[hidden]' : path) + ending;
    }],
    [/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email]'],
    [/\b(Bearer|Basic|Token)\s+[A-Za-z0-9._~+/=-]{8,}/gi, '$1 [hidden]'],
    // after a letter or digit, not a word boundary, so client_secret and refresh_token count
    [/(?<![A-Za-z0-9])(password|passwd|pwd|secret|token|api[_-]?key|access[_-]?token|authorization)(\\?"?\s*[:=]\s*\\?"?)(?!(?:Bearer|Basic|Token)\s)[^\s",;&\\]+/gi, '$1$2[hidden]'],
    [/\bshp(?:at|ss|ca|pa)_[A-Za-z0-9]{16,}/g, '[hidden]'],
  ];
  const redactText = text => (text == null ? text : REDACTIONS.reduce((s, [pattern, by]) => s.replace(pattern, by), String(text)));
  // what an excluded error message reads, where its text would be
  const EXCLUDED = 'Error text excluded';

  // the chain to export: with log counts or without, its error messages redacted or excluded
  function exportedChain({logs, excludeErrors}) {
    const chain = JSON.parse(JSON.stringify(state.chain));
    const clean = error => (!error ? error : excludeErrors ? EXCLUDED : redactText(error));
    for (const e of Object.values(chain.events)) {
      for (const r of e.task_runs) {
        if (!logs) r.logs = null;
        r.error = clean(r.error);
        for (const a of r.actions) a.error = clean(a.error);
      }
    }
    return chain;
  }

  // chains whose log counts the open dialog asked for; Show log activity stays as it was
  const logsForExport = new Set();

  function buildExportDialog() {
    const {box, dialog} = controls.dialog('Export As', () => close());
    const choices = state.exportChoices;
    const remember = () => GM_setValue('exportChoices', choices);
    const toggle = name => () => { choices[name] = !choices[name]; remember(); sync(); };

    // the format, as a segmented control
    const formats = htmlElement('div', 'mtk-segmented');
    formats.setAttribute('role', 'radiogroup');
    formats.setAttribute('aria-label', 'Format');
    const formatButtons = [['html', 'HTML page'], ['json', 'JSON data']].map(([format, label]) => {
      const button = textButton('mtk-segment', label, () => { choices.format = format; remember(); sync(); });
      button.setAttribute('role', 'radio');
      button.dataset.mtkFormat = format;
      return button;
    });
    formats.append(...formatButtons);

    const note = text => htmlElement('div', 'mtk-dialog-note', text);
    const logs = controls.checkbox('Include log counts', toggle('logs'));
    // the log message, which keeps two lines' room in every state; the full export's progress shows here too
    const message = htmlElement('div', 'mtk-dialog-note mtk-dialog-message');
    message.setAttribute('aria-live', 'polite');
    const enable = textButton('mtk-dialog-link', 'Enable for this export', () => loadLogs());
    const links = controls.checkbox('Include Mechanic links', toggle('links'));
    const linksNote = note('Allows event cards to open in Mechanic. This will expose your store’s Shopify admin address.');
    const exclude = controls.checkbox('Exclude error message text', toggle('excludeErrors'));
    const excludeNote = note('Error messages can potentially include customer details such as names, addresses, and phone numbers.');
    // what is always redacted, in a gray box
    const redacted = htmlElement('div', 'mtk-dialog-aside'), redactedNote = note();
    redacted.append(redactedNote);
    // the danger frame, for JSON only: the full export, unredacted
    const danger = htmlElement('div', 'mtk-danger'), dangerBar = htmlElement('div', 'mtk-danger-bar'), dangerBody = htmlElement('div', 'mtk-danger-body');
    dangerBar.append(icon('alert'), htmlElement('span', null, 'Danger'));
    const all = controls.checkbox('Export complete unredacted data', () => {
      choices.everything = !choices.everything;
      remember();
      // the full export holds the log counts, and reuses the answers read for them
      if (choices.everything) loadLogs(); else sync();
    });
    const allNote = note('This option will export all event, run, and log data for the entire event chain. ');
    allNote.append(htmlElement('em', null, 'Nothing is redacted, so exercise caution.'));
    dangerBody.append(all, allNote);
    danger.append(dangerBar, dangerBody);

    const heading = text => htmlElement('h3', 'mtk-dialog-heading', text);
    const options = htmlElement('section', 'mtk-dialog-section'), privacy = htmlElement('section', 'mtk-dialog-section');
    const go = textButton('mtk-button', 'Export', () => exportNow());
    go.dataset.mtkPrimary = '';
    const cancel = textButton('mtk-button', 'Cancel', () => close());
    const buttons = htmlElement('div', 'mtk-dialog-buttons');
    buttons.append(cancel, go);
    dialog.append(htmlElement('h2', 'mtk-dialog-title', 'Export As'), formats, options, privacy, buttons);

    // the full export's progress or error, shown in the message's place
    let fullNumber = 0, fullText = '';
    const html = () => choices.format === 'html';
    const full = () => choices.everything && !html();
    // log counts can go in the file once they're read: with Show log activity on, or for this export
    const logsWanted = () => !!state.chain && (state.logs || logsForExport.has(state.chain.root));
    const logsReady = () => logsWanted() && !logsReading;
    function loadLogs() {
      if (!state.chain) return;
      logsForExport.add(state.chain.root);
      // it marks itself as reading before it first waits
      readMissingLogs(state.chain);
      sync();
    }
    function sync() {
      formatButtons.forEach(button => controls.setChecked(button, button.dataset.mtkFormat === choices.format));
      // the full export holds the log counts and nothing is redacted: the choices it overrides show what it does
      controls.setChecked(logs, full() || (choices.logs && logsReady()));
      logs.disabled = full() || !logsReady();
      controls.setChecked(exclude, !full() && choices.excludeErrors);
      exclude.disabled = full();
      controls.setChecked(links, choices.links);
      controls.setChecked(all, choices.everything);
      if (fullText) message.replaceChildren(fullText);
      else if (logsWanted() && logsReading) message.replaceChildren('Loading log activity…');
      else if (state.logs) message.replaceChildren();
      else if (logsWanted()) message.replaceChildren('Log activity loaded for this export.');
      else message.replaceChildren('Log activity is turned off in Settings. ', enable);
      redactedNote.replaceChildren(htmlElement('strong', null, 'Note:'), ' By default, passwords, keys, tokens, and email addresses are redacted if possible. Redaction checks for common patterns, but some details may slip through. ' + (html() ? 'After exporting, use the View Page Data tool to check the file before sharing it.' : 'You should check the file before sharing it.'));
      // with Show log activity on and nothing to say, the message takes no room; Include Mechanic links does nothing in
      // JSON, so it's left out there
      const quiet = !message.childNodes.length;
      options.replaceChildren(heading('Options'), logs, ...(quiet ? [] : [message]), ...(html() ? [links, linksNote] : []));
      privacy.replaceChildren(heading('Privacy'), exclude, excludeNote, redacted, ...(html() ? [] : [danger]));
    }
    function open() {
      fullText = '';
      logsForExport.clear();
      go.disabled = false;
      // a full export remembered from last time starts its log counts loading, as ticking it does
      if (full()) loadLogs(); else sync();
      box.hidden = false;
      go.focus();
    }
    function close() {
      // a full export still reading stops
      fullNumber++;
      fullText = '';
      go.disabled = false;
      box.hidden = true;
      logsForExport.clear();
    }
    function exportNow() {
      if (!state.chain) return;
      if (full()) { exportFull(); return; }
      const options = {logs: choices.logs && logsReady(), excludeErrors: choices.excludeErrors};
      if (html()) download(fileName('html'), exportHtml(exportedChain(options), {links: choices.links}), 'text/html');
      else download(fileName('json'), JSON.stringify(exportedChain(options), null, 2), 'application/json');
      close();
    }
    async function exportFull() {
      const chain = state.chain;
      const number = ++fullNumber;
      go.disabled = true;
      const show = text => { if (number === fullNumber) { fullText = text; sync(); } };
      try {
        const text = await fullChain(chain, (done, total) => show('Reading ' + done + ' of ' + total + '…'), () => number !== fullNumber);
        if (number !== fullNumber) return;
        download(fileName('full.json'), text, 'application/json');
        close();
      } catch (err) {
        if (err.stopped || number !== fullNumber) return;
        log(err);
        show('Could not read the full chain: ' + err.message);
      } finally {
        if (number === fullNumber) go.disabled = false;
      }
    }
    // log counts read or reading elsewhere change what the dialog offers
    const refresh = () => { if (!box.hidden) sync(); };
    return {box, open, close, refresh};
  }
  function openExport() {
    if (state.chain) ui.exportDialog.open();
  }

  // everything Mechanic holds for each event in the chain, from the answers kept or read again
  async function fullChain(chain, progress, stopped) {
    const answer = async path => {
      const text = kept.records.get(path);
      return text != null ? JSON.parse(text) : api(path);
    };
    const ids = Object.keys(chain.events);
    let done = 0;
    const events = {};
    await inBatches(ids, async id => {
      if (stopped()) throw stoppedError();
      let record = null, runs = [];
      try {
        const response = await answer('/events/' + id);
        record = recordOf(response);
        const list = await answer('/tasks/runs?event_id=' + encodeURIComponent(id));
        runs = list.task_runs || [];
      } catch (err) {
        // deleted by Mechanic since it was loaded
        if (err.status !== 404) throw err;
      }
      for (const run of runs) {
        if (stopped()) throw stoppedError();
        const actions = noActionsToRead(run) ? {action_runs: []} : await answer('/actions/runs?task_run_id=' + encodeURIComponent(run.id));
        run.action_runs = actions.action_runs || [];
        if (run.completed_at) {
          try {
            run.result = (await answer('/tasks/runs/' + encodeURIComponent(run.id) + '/result')).result;
          } catch (err) {
            run.result_error = err.message;
          }
        }
      }
      events[id] = {event: record, task_runs: runs};
      progress(++done, ids.length);
    });
    return JSON.stringify({exported_at: new Date().toISOString(), shop: chain.shop, root: chain.root, names: chain.names, events}, null, 2);
  }

  function download(name, text, type) {
    const url = URL.createObjectURL(new Blob([text], {type}));
    const link = htmlElement('a');
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60e3);
  }

  // runs in the exported file, so it uses only DATA and the drawing code
  function exportedPage(DATA) {
    const renderer = createTreeRenderer(), controls = createControls();
    const tree = document.getElementById('tree'), canvasArea = document.getElementById('canvas-area');
    const values = {layout: DATA.layout, hideEmpty: DATA.hideEmpty, scrolling: controls.scrollMode(DATA.scrolling), readingZoom: DATA.readingZoom};
    let rendered = null;
    // the header's buttons: the page's data, and the settings as they were when exported
    const pageData = pageDataDialog();
    document.getElementById('header-buttons').append(
      controls.iconButton('data', 'View Page Data', pageData.open),
      controls.menu('adjust', 'Settings', [controls.navigationSection(values, (name, value) => { values[name] = value; })]),
    );
    const view = controls.viewButtons({
      canvas: document.getElementById('canvas'), tree, values,
      onChange: (name, value) => { values[name] = value; draw(); },
      selected: () => rendered.current, reach: renderer.reach,
    });
    function draw() {
      const restore = rendered ? view.view.holdView(rendered.positions, renderer.selectedKey(rendered.positions, DATA.currentId, DATA.currentRun)) : null;
      rendered = renderer.render(tree, DATA.chain, {
        hideEmpty: values.hideEmpty,
        layout: values.layout,
        areaColor: DATA.areaColor,
        currentId: DATA.currentId,
        currentRun: DATA.currentRun,
        onSelect: (id, ev, run) => { if (DATA.adminBase) window.open(DATA.adminBase + '/events/' + id + (run ? '?task_run_id=' + run : ''), '_blank'); },
      });
      view.view.setSize(rendered.width, rendered.height);
      if (restore) restore(rendered.positions); else view.view.open(rendered.current);
    }

    // the page's data, pretty-printed, with what was redacted marked
    function pageDataDialog() {
      const REDACTED = /https?:\/\/[^\s"\\]*?\/\[hidden\]|\[hidden\]|\[email\]|Error text excluded/g;
      const {box, dialog} = controls.dialog('Page Data', () => close());
      box.dataset.mtkPlace = 'top';
      dialog.dataset.mtkSize = 'wide';
      const intro = htmlElement('p', 'mtk-dialog-note mtk-page-data-intro', 'Below is all the data contained in this file. Check it for exposed information before sharing. ');
      intro.append(htmlElement('mark', 'mtk-redacted', 'Redacted values are marked in yellow.'));
      const top = htmlElement('div', 'mtk-page-data-top');
      top.append(intro, controls.iconButton('close', 'Close', () => close()));
      const text = JSON.stringify(DATA, null, 2);
      const json = htmlElement('pre', 'mtk-page-data-json');
      let at = 0;
      for (const match of text.matchAll(REDACTED)) {
        json.append(text.slice(at, match.index), htmlElement('mark', 'mtk-redacted', match[0]));
        at = match.index + match[0].length;
      }
      json.append(text.slice(at));
      const copy = textButton('mtk-button', 'Copy', () => {
        navigator.clipboard.writeText(text).then(() => {
          copy.textContent = 'Copied';
          setTimeout(() => { copy.textContent = 'Copy'; }, 1500);
        }, () => {});
      });
      const done = textButton('mtk-button', 'Done', () => close());
      done.dataset.mtkPrimary = '';
      const buttons = htmlElement('div', 'mtk-dialog-buttons');
      buttons.append(copy, done);
      dialog.append(top, json, buttons);
      canvasArea.append(box);
      const close = () => { box.hidden = true; };
      return {open: () => { box.hidden = false; done.focus(); }};
    }

    const corner = htmlElement('div', 'mtk-corner-buttons');
    corner.append(view.group);
    canvasArea.append(corner);
    draw();
  }

  // links: whether a card in the page opens its event in Mechanic, which puts the store's address in the page
  function exportHtml(chain, {links = true} = {}) {
    const root = chain.events[chain.root];
    const escape = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
    const data = JSON.stringify({chain, currentId: state.currentId, currentRun: state.currentRun, adminBase: links ? adminBase() : null, hideEmpty: state.hideEmpty, layout: state.layout, scrolling: state.scrolling, readingZoom: state.readingZoom, areaColor: state.areaColor}).replace(/</g, '\\u003c');
    const code = [htmlElement, svgElement, icon, prefersReducedMotion, timeOf, plural, textButton, createTreeRenderer, createCanvasView, createControls].join('\n');
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Event Navigator: ${escape(root.topic)} ${escape(timeText(root.created_at))}</title>
<style>
html, body { height: 100%; }
body { margin: 0; display: flex; flex-direction: column; background: var(--mtk-color-bg); font-family: var(--mtk-font-family-sans); color: var(--mtk-color-text); }
header { position: relative; z-index: 5; display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: 12px; row-gap: 8px; padding: 16px 20px 12px; background: var(--mtk-color-bg-surface); border-bottom: 1px solid var(--mtk-color-border); }
h1 { margin: 0; font-size: 18px; font-weight: var(--mtk-font-weight-semibold); }
header p { margin: 0; color: var(--mtk-color-text-secondary); font-size: 13px; }
#header-buttons { grid-column: 2; grid-row: 1 / span 2; align-self: center; display: flex; gap: 2px; }
/* the page's data, in a dialog near the top of the tree */
.mtk-dialog-backdrop[data-mtk-place="top"] { place-items: start center; padding-top: 24px; }
.mtk-dialog[data-mtk-size="wide"] { display: flex; flex-direction: column; width: min(600px, 100%); overflow: hidden; }
.mtk-page-data-top { display: flex; justify-content: space-between; align-items: flex-start; gap: var(--mtk-space-300); margin-bottom: 10px; }
.mtk-page-data-intro { margin: 0; }
.mtk-page-data-json { flex: 0 1 auto; min-height: 0; max-height: 400px; margin: 0; overflow: auto; padding: 10px var(--mtk-space-300); border-radius: var(--mtk-border-radius-200); background: var(--mtk-color-bg-surface-secondary); color: var(--mtk-color-text); font: 12px/1.45 var(--mtk-font-family-mono); white-space: pre-wrap; overflow-wrap: anywhere; }
/* what was redacted, in the caution badge's colors */
.mtk-redacted { padding: 0 2px; border-radius: 3px; background: var(--mtk-color-caution-tint); color: var(--mtk-color-caution-deep); }
${TOKENS_CSS}${BUTTONS_CSS}${TREE_CSS}${CANVAS_CSS}</style>
</head>
<body>
<header>
<h1>Event Navigator for ${escape(root.topic)}</h1>
<p>Started ${escape(timeText(root.created_at))}. Loaded ${escape(timeText(chain.fetched_at))}. Drag to move the tree and pinch to zoom; Settings choose what scrolling does.</p>
<div id="header-buttons"></div>
</header>
<div class="mtk-canvas-area" id="canvas-area"><div class="mtk-canvas" id="canvas"><div class="mtk-tree" id="tree"></div></div></div>
<script>
const ICONS = ${JSON.stringify(ICONS)};
${code}
(${exportedPage})(${data});
</script>
</body>
</html>
`;
  }

  // ---------- start ----------

  ui = buildUi();
  watchLaunchPlace();
  showAge();
  setInterval(showAge, 30e3);
  onRoute();
  setInterval(onRoute, 300);
  log('ready');
})();
