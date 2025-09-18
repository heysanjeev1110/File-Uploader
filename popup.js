let folderHandle = null;

// Restore previously saved folder handle
async function restoreFolderHandle() {
  const saved = await chrome.storage.local.get("folderHandle");
  if (saved.folderHandle) {
    try {
      folderHandle = await window.showDirectoryPicker({ startIn: saved.folderHandle });
    } catch (err) {
      console.warn("Folder access not restored, needs user grant again.");
    }
  }
}
restoreFolderHandle();

// Choose folder button
document.getElementById("chooseFolderBtn").addEventListener("click", async () => {
  try {
    folderHandle = await window.showDirectoryPicker();
    await chrome.storage.local.set({ folderHandle });
    document.getElementById("status").textContent = "Folder selected!";
  } catch (err) {
    document.getElementById("status").textContent = "Folder selection cancelled.";
  }
});

// Save file button
document.getElementById("saveBtn").addEventListener("click", async () => {
  const fileInput = document.getElementById("fileInput");
  const statusDiv = document.getElementById("status");

  if (!folderHandle) {
    statusDiv.textContent = "Please choose a folder first.";
    return;
  }

  if (!fileInput.files.length) {
    statusDiv.textContent = "Please select a file.";
    return;
  }

  const file = fileInput.files[0];

  try {
    // Create or overwrite file in chosen folder
    const fileHandle = await folderHandle.getFileHandle(file.name, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(await file.arrayBuffer());
    await writable.close();

    statusDiv.textContent = `File '${file.name}' saved successfully!`;
  } catch (err) {
    statusDiv.textContent = "Error: " + err.message;
  }
});
