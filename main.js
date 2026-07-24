const { app, BrowserWindow, session } = require("electron");
const path = require("path");

function createWindow() {
  const win = new BrowserWindow({
    width: 960,
    height: 700,
    title: "FLMOVIE - Xem Phim Online Miễn Phí",
    autoHideMenuBar: true,

    icon: path.join(
      __dirname,
      process.platform === "win32" ? "assets/favicon.ico" : "assets/icon.png",
    ),

    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false, // Bắt buộc tắt webSecurity để bỏ qua chặn lồng iframe
    },
  });

  // =================================================================
  // XỬ LÝ LỖI ERR_BLOCKED_BY_RESPONSE:
  // Loại bỏ toàn bộ các Header chặn lồng Frame & Cross-Origin
  // =================================================================
  session.defaultSession.webRequest.onHeadersReceived(
    { urls: ["*://*/*"] },
    (details, callback) => {
      const responseHeaders = { ...details.responseHeaders };

      // Xóa tất cả header bảo mật có khả năng ngăn chặn phát video/iframe
      const blockedHeaders = [
        "x-frame-options",
        "content-security-policy",
        "cross-origin-resource-policy",
        "cross-origin-embedder-policy",
        "cross-origin-opener-policy",
      ];

      Object.keys(responseHeaders).forEach((header) => {
        if (blockedHeaders.includes(header.toLowerCase())) {
          delete responseHeaders[header];
        }
      });

      callback({
        cancel: false,
        responseHeaders: responseHeaders,
      });
    },
  );

  win.loadFile("index.html");
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
