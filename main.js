import { app, BrowserWindow, screen, Menu, ipcMain, nativeTheme } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';

const template = [
    {
        label: 'File',
        submenu: [
            { role: 'quit' }
        ]
    },
    // {
    //     label: 'Edit',
    //     submenu: [
    //         { role: 'undo' },
    //         { role: 'redo' },
    //         { type: 'separator' },
    //         { role: 'cut' },
    //         { role: 'copy' },
    //         { role: 'paste' },
    //         { role: 'delete' },
    //         { type: 'separator' },
    //         { role: 'selectAll' }
    //     ]
    // },
    {
        label: 'View',
        submenu: [
            { role: 'reload' },
            { role: 'forceReload' },
            { type: 'separator' },
            { role: 'resetZoom' },
            { role: 'zoomIn' },
            { role: 'zoomOut' },
            { type: 'separator' },
            { role: 'togglefullscreen' },
            // { role: 'toggledevtools' }
            // Omit the { role: 'toggledevtools' } item here
        ]
    },
    // {
    //     label: 'Window',
    //     submenu: [
    //         { role: 'minimize' },
    //         { role: 'zoom' },
    //         { type: 'separator' },
    //         { role: 'close' }
    //     ]
    // },
    // {
    //     label: 'Help',
    //     submenu: [
    //         {
    //             label: 'Learn More',
    //             click: async () => {
    //                 const { shell } = require('electron');
    //                 await shell.openExternal('https://electronjs.org');
    //             }
    //         }
    //     ]
    // }
];

const menu = Menu.buildFromTemplate(template);
Menu.setApplicationMenu(menu);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const createWindow = () => {
    const { width, height } = screen.getPrimaryDisplay().workAreaSize;
    const win = new BrowserWindow({
        width,
        height,
        webPreferences: {
            preload: path.join(__dirname, 'assets', 'preload.js')
        },
        // استخدم icon من assets + icns عشان الماك
        icon: path.join(__dirname, 'assets', 'icon.png')
    });

    // شيل src — استخدم النسخة النهائية من build (dist)
    win.loadFile(path.join(__dirname, 'src', 'index.html'));
    // win.loadURL('http://localhost:5173');
    // win.webContents.openDevTools();
};



app.whenReady().then(() => {
    // setIcon لازم يكون بعد ready
    if (process.platform === 'darwin') {
        app.dock.setIcon(path.join(__dirname, 'assets', 'icon.png'));
    }
    createWindow();
});

app.on('window-all-closed', () => {
    app.quit();
})

// Force dark mode
ipcMain.handle('dark-mode:enable', () => {
    nativeTheme.themeSource = 'dark';
    return nativeTheme.shouldUseDarkColors;
});

// Force light mode
ipcMain.handle('dark-mode:disable', () => {
    nativeTheme.themeSource = 'light';
    return nativeTheme.shouldUseDarkColors;
});

// Follow system theme
ipcMain.handle('dark-mode:system', () => {
    nativeTheme.themeSource = 'system';
    return nativeTheme.shouldUseDarkColors;
});

let lang = "en";

ipcMain.handle('get-lang', () => lang);

ipcMain.on('set-lang', (event, newLang) => {
    lang = newLang;
});


ipcMain.on("print-pdf", (event, arrayBuffer) => {
    const { width, height } = screen.getPrimaryDisplay().workAreaSize;
    const pdfWindow = new BrowserWindow({
        width: ((width / 4) * 3),
        height: height,
        autoHideMenuBar: true
    });

    const buffer = Buffer.from(arrayBuffer);

    // Load the PDF in the window
    pdfWindow.loadURL(`data:application/pdf;base64,${buffer.toString("base64")}`);

    // Print automatically (اختياري)
    pdfWindow.webContents.on("did-finish-load", () => {
        pdfWindow.webContents.print({
            silent: false,
            printBackground: true
        });
    });
});