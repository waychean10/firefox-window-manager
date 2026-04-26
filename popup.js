async function renderWindows() {
  const list = document.getElementById("window-list");
  list.innerHTML = "";

  const windows = await browser.windows.getAll({ populate: true });

  if (windows.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "No windows found.";
    list.appendChild(li);
    return;
  }

  for (let i = 0; i < windows.length; i++) {
    const win = windows[i];
    const num = i + 1;
    const tabCount = win.tabs ? win.tabs.length : 0;
    const li = document.createElement("li");

    const label = document.createElement("span");
    label.className = "win-label";
    label.textContent = `Window ${num} — ${tabCount} tab${tabCount !== 1 ? "s" : ""}`;

    const btn = document.createElement("button");
    btn.textContent = "Focus";
    btn.addEventListener("click", () => {
      browser.windows.update(win.id, { focused: true });
      window.close();
    });

    li.appendChild(label);
    li.appendChild(btn);
    list.appendChild(li);
  }
}

renderWindows();
