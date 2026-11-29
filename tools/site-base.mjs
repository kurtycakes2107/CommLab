// When CommsLab is served as a folder of a bigger site (/commslab/), its relative asset paths break if the page is opened
// as /commslab without the trailing slash. A <base> tag makes both forms load correctly. The same fix is used for the
// link planner; scripts/build-commslab.mjs (repository root) applies it when copying the build into public/commslab/,
// and the browser tests apply it when they serve the build the way the site does.
export function withBaseTag(html, href) {
  if (!/<head[^>]*>/i.test(html)) throw new Error('index.html has no <head>');
  return html.replace(/<head[^>]*>/i, (m) => `${m}\n<base href="${href}">`);
}
