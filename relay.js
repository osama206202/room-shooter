// Tiny room relay for the two-phone duel.
// Two sockets per room; anything one sends is forwarded to the other.
const http = require('http');
const { WebSocketServer } = require('ws');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'content-type': 'text/plain' });
  res.end('relay ok\n');
});

const wss = new WebSocketServer({ server, path: '/ws' });
const rooms = new Map();

function send(ws, obj) {
  if (ws.readyState === 1) ws.send(JSON.stringify(obj));
}

wss.on('connection', (ws) => {
  ws.room = null;
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });

  ws.on('message', (buf) => {
    let msg;
    try { msg = JSON.parse(buf.toString()); } catch { return; }

    if (msg.t === 'join') {
      const room = String(msg.room || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);
      if (!room) return;
      ws.room = room;
      if (!rooms.has(room)) rooms.set(room, new Set());
      const set = rooms.get(room);
      if (set.size >= 2) {
        // A rejoin after a dropped socket can arrive before the old socket is
        // reaped. Keep the newest connection rather than turning the player away.
        const oldest = set.values().next().value;
        if (oldest) {
          try { oldest.terminate(); } catch { /* gone */ }
          set.delete(oldest);
        }
      }
      set.add(ws);
      send(ws, { t: 'joined', peers: set.size - 1 });
      for (const other of set) if (other !== ws) send(other, { t: 'peer-here' });
      return;
    }

    const set = ws.room && rooms.get(ws.room);
    if (!set) return;
    for (const other of set) if (other !== ws) send(other, msg);
  });

  ws.on('close', () => {
    const set = ws.room && rooms.get(ws.room);
    if (!set) return;
    set.delete(ws);
    if (set.size === 0) rooms.delete(ws.room);
    else for (const other of set) send(other, { t: 'bye' });
  });
});

setInterval(() => {
  wss.clients.forEach((ws) => {
    if (ws.alive === false) { ws.terminate(); return; }
    ws.alive = false;
    try { ws.ping(); } catch { /* ignore */ }
  });
}, 20000);

const port = process.env.PORT || 8080;
server.listen(port, () => console.log('relay listening on ' + port));
