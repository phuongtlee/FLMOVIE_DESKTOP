const { app, BrowserWindow } = require("electron");

const path = require("path");

function createWindow() {
  const win = new BrowserWindow({
    width: 960,

    height: 700,

    title: "FLMOVIE - Xem Phim Online Miễn Phí",

    autoHideMenuBar: true, // Ẩn thanh menu (File, Edit...) cho giống app xem phim thật

    // =================================================================

    // THÊM DÒNG NÀY: Tự động lấy icon phù hợp theo hệ điều hành đang chạy

    // =================================================================

    icon: path.join(
      __dirname,

      process.platform === "win32" ? "assets/favicon.ico" : "assets/icon.png",
    ),

    webPreferences: {
      nodeIntegration: false, // Để false để bảo mật tốt hơn

      contextIsolation: true,
    },
  });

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
