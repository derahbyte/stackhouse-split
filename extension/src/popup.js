const appUrlInput = document.getElementById("appUrl");
const syncTokenInput = document.getElementById("syncToken");
const enabledInput = document.getElementById("enabled");
const statusEl = document.getElementById("status");
const saveButton = document.getElementById("saveButton");

async function loadState() {
  const response = await chrome.runtime.sendMessage({ type: "toolflow:get-state" });
  appUrlInput.value = response.appUrl ?? "http://localhost:3000";
  syncTokenInput.value = response.syncToken ?? "";
  enabledInput.checked = Boolean(response.enabled);
}

saveButton.addEventListener("click", async () => {
  const appUrl = appUrlInput.value.trim();

  try {
    new URL(appUrl);
  } catch {
    statusEl.textContent = "Enter a valid ToolFlow app URL.";
    return;
  }

  await chrome.runtime.sendMessage({
    type: "toolflow:update-config",
    payload: {
      appUrl,
      syncToken: syncTokenInput.value.trim(),
      enabled: enabledInput.checked
    }
  });

  statusEl.textContent = "Saved.";
});

loadState();
