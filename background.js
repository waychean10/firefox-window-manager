let windows = [];

async function initialize() {
  try {
    windows = await browser.windows.getAll({ populate: true });
    updateIcon();
    await rebuildContextMenus();
  } catch (e) {
    console.error("initialize error:", e);
  }
}

function updateIcon() {
  const size = 48;
  const canvas = new OffscreenCanvas(size, size);
  const ctx = canvas.getContext("2d");

  // Background
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, 10);
  ctx.fill();

  // Blue accent bar across top
  ctx.fillStyle = "#0078d7";
  ctx.beginPath();
  ctx.roundRect(0, 0, size, 10, [10, 10, 0, 0]);
  ctx.fill();

  // Number
  const count = windows.length.toString();
  ctx.fillStyle = "#1e1e28";
  ctx.font = `bold ${count.length > 1 ? 26 : 32}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(count, size / 2, 31);

  browser.browserAction.setIcon({ imageData: ctx.getImageData(0, 0, size, size) });
  browser.browserAction.setBadgeText({ text: "" });
}

async function rebuildContextMenus() {
  try {
    await browser.contextMenus.removeAll();

    if (windows.length === 0) return;

    await browser.contextMenus.create({
      id: "parent",
      title: "Open in window",
      contexts: ["link"]
    });

    for (let i = 0; i < windows.length; i++) {
      const win = windows[i];
      const num = i + 1;
      const tabCount = win.tabs ? win.tabs.length : "?";
      const label = `Window ${num} (${tabCount} tab${tabCount !== 1 ? "s" : ""})`;
      await browser.contextMenus.create({
        id: `window-${win.id}`,
        parentId: "parent",
        title: label,
        contexts: ["link"]
      });
    }

    // Tab context menu: move to window
    await browser.contextMenus.create({
      id: "move-parent",
      title: "Move to window",
      contexts: ["tab"]
    });

    for (let i = 0; i < windows.length; i++) {
      const win = windows[i];
      const num = i + 1;
      const tabCount = win.tabs ? win.tabs.length : "?";
      const label = `Window ${num} (${tabCount} tab${tabCount !== 1 ? "s" : ""})`;
      await browser.contextMenus.create({
        id: `move-${win.id}`,
        parentId: "move-parent",
        title: label,
        contexts: ["tab"]
      });
    }
  } catch (e) {
    console.error("rebuildContextMenus error:", e);
  }
}

async function refresh() {
  windows = await browser.windows.getAll({ populate: true });
  updateIcon();
  await rebuildContextMenus();
}

browser.windows.onCreated.addListener(refresh);
browser.windows.onRemoved.addListener(refresh);
browser.tabs.onCreated.addListener(refresh);
browser.tabs.onRemoved.addListener(refresh);

browser.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId.startsWith("window-")) {
    const windowId = parseInt(info.menuItemId.replace("window-", ""), 10);
    browser.tabs.create({ url: info.linkUrl, windowId });
  } else if (info.menuItemId.startsWith("move-")) {
    const windowId = parseInt(info.menuItemId.replace("move-", ""), 10);
    if (tab.windowId !== windowId) {
      browser.tabs.move(tab.id, { windowId, index: -1 });
    }
  }
});

initialize();
