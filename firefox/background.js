const api = typeof browser !== "undefined" ? browser : chrome;

function hash(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h * 33) ^ str.charCodeAt(i)) >>> 0;
  return 1000 + (h % 1000000000);
}

// should the old math genie not have an old link (if its linkin to a newer slop page) itll succumb and go to the slop version
async function handle(details) {
  if (details.statusCode !== 404 && details.statusCode !== 410) return;
  if (details.tabId < 0) return;

  const url = new URL(details.url);
  const path = url.pathname + url.search;
  const id = hash(path);

  await api.declarativeNetRequest.updateSessionRules({
    removeRuleIds: [id],
    addRules: [{
      id,
      priority: 2,
      action: { type: "allow" },
      condition: {
        urlFilter: "||mathsgenie.co.uk" + path + "|",
        resourceTypes: ["main_frame"]
      }
    }]
  });

  await api.tabs.update(details.tabId, { url: "https://mathsgenie.co.uk" + path });
}

api.webRequest.onHeadersReceived.addListener(
  (details) => { handle(details).catch(console.error); },
  { urls: ["*://old.mathsgenie.co.uk/*"], types: ["main_frame"] }
);