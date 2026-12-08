const { app, BrowserWindow } = require('electron');
const path = require('path');
const http = require('http');
const fs = require('fs');
const mime = {'.html':'text/html; charset=utf-8','.obj':'text/plain; charset=utf-8','.mtl':'text/plain; charset=utf-8'};
let server;
function startServer() {
  return new Promise(resolve => {
    server = http.createServer((req,res) => {
      let name = decodeURIComponent(req.url.split('?')[0]);
      if (name === '/') name = '/index.html';
      const file = path.join(__dirname,'game',name.replace(/^\/+/,''));
      if (!file.startsWith(path.join(__dirname,'game'))) { res.writeHead(403); return res.end(); }
      fs.readFile(file,(err,data) => {
        if (err) { res.writeHead(404); return res.end('Arquivo nao encontrado'); }
        res.writeHead(200,{'Content-Type':mime[path.extname(file)] || 'application/octet-stream'}); res.end(data);
      });
    }).listen(0,'127.0.0.1',() => resolve(server.address().port));
  });
}
app.whenReady().then(async () => {
  const port = await startServer();
  const win = new BrowserWindow({width:1280,height:800,backgroundColor:'#030508',webPreferences:{contextIsolation:true}});
  win.loadURL(`http://127.0.0.1:${port}/`);
});
app.on('window-all-closed',() => { if(server) server.close(); if(process.platform !== 'darwin') app.quit(); });
