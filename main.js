const { app, BrowserWindow, session, ipcMain, Menu } = require("electron");
const path = require("path");

function createWindow() {
  const win = new BrowserWindow({
    width: 960,
    height: 700,
    title: "FLMOVIE - Xem Phim Online Miễn Phí",

    // Tự động ẩn Menu bar khi không bấm phím Alt
    autoHideMenuBar: true,

    icon: path.join(
      __dirname,
      process.platform === "win32" ? "assets/favicon.ico" : "assets/icon.png",
    ),

    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      webSecurity: false,
    },
  });

  // Tắt hoàn toàn Menu bar mặc định của ứng dụng
  Menu.setApplicationMenu(null);
  win.setMenuBarVisibility(false);

  // Lắng nghe lệnh bật/tắt toàn màn hình từ app.js
  ipcMain.on("toggle-fullscreen", () => {
    const isFull = win.isFullScreen();
    win.setFullScreen(!isFull);

    // Đảm bảo ẩn triệt để menu bar khi vào fullscreen
    win.setMenuBarVisibility(false);
  });

  // Xóa các Header chặn bảo mật iframe từ nguồn phim
  session.defaultSession.webRequest.onHeadersReceived(
    { urls: ["*://*/*"] },
    (details, callback) => {
      const responseHeaders = { ...details.responseHeaders };

      const blockedHeaders = [
        "x-frame-options",
        "content-security-policy",
        "cross-origin-resource-policy",
        "cross-origin-embedder-policy",
        "cross-origin-opener-policy",
        "permissions-policy",
        "feature-policy",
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
