const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

function createWindow() {
    const win = new BrowserWindow({
        width: 1150,
        height: 800,
        minWidth: 1000,
        minHeight: 700,
        title: "Imodkanfai Cyberpunk Companion",
        backgroundColor: "#06040a",
        icon: path.join(__dirname, 'assets/character.png'), // Fallback icon
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true
        }
    });

    // Remove default standard Electron top menu bar
    Menu.setApplicationMenu(null);

    // Load front-end index.html
    win.loadFile('index.html');
}

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
