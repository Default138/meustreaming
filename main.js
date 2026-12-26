const { app, BrowserWindow, dialog, session, shell } = require('electron');

if (!app.requestSingleInstanceLock()) app.quit();

app.whenReady().then(() => {
  session.defaultSession.setPermissionCheckHandler((_w, p) => ['fileSystem', 'fullscreen'].includes(p));
  session.defaultSession.setPermissionRequestHandler((_w, p, ok) => ok(['fileSystem', 'fullscreen'].includes(p)));

  const janela = new BrowserWindow({
    width: 1280, height: 800, minWidth: 800, minHeight: 560,
    backgroundColor: '#0b0c11', autoHideMenuBar: true
  });
  janela.removeMenu();
  janela.loadFile('index.html');

  // links externos abrem no navegador do sistema
  janela.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  // confirma antes de fechar com download em andamento
  janela.webContents.on('will-prevent-unload', ev => {
    const r = dialog.showMessageBoxSync(janela, {
      type: 'question', buttons: ['Continuar baixando', 'Fechar mesmo assim'],
      message: 'Há downloads em andamento. Fechar o programa?'
    });
    if (r === 1) ev.preventDefault();
  });
  app.on('second-instance', () => { janela.restore(); janela.focus(); });
});

app.on('window-all-closed', () => app.quit());
