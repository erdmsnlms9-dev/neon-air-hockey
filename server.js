/**
 * Neon Strike Air Hockey — WebSocket Matchmaking & Relay Server
 *
 * Architecture:
 *   - Player 1 creates a room → gets a 4-char room code
 *   - Player 2 joins with the code
 *   - Player 1 is the "host": runs physics, broadcasts authoritative game state
 *   - Player 2 is the "guest": sends paddle input, receives state to render
 *   - Server relays messages between paired players (no game logic on server)
 *
 * Run:  node server.js
 * Port: 3001 (WebSocket)
 */
const http = require('http');
const { WebSocketServer } = require('ws');

const PORT = 3001;
const rooms = new Map();     // roomCode → { host, guest, settings }
const clientRoom = new Map(); // ws → roomCode

function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no ambiguous 0/O, 1/I
  let code;
  do {
    code = '';
    for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  } while (rooms.has(code));
  return code;
}

function send(ws, type, data = {}) {
  if (ws.readyState === 1) {
    ws.send(JSON.stringify({ type, ...data }));
  }
}

function broadcast(room, type, data = {}) {
  if (room.host) send(room.host, type, data);
  if (room.guest) send(room.guest, type, data);
}

const server = http.createServer((req, res) => {
  // Simple health / CORS preflight
  res.writeHead(200, {
    'Content-Type': 'text/plain',
    'Access-Control-Allow-Origin': '*',
  });
  res.end('Neon Strike Relay OK');
});

const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }

    switch (msg.type) {

      /* ── Room Lifecycle ─────────────────────── */

      case 'create_room': {
        const code = generateCode();
        const room = {
          host: ws,
          guest: null,
          settings: msg.settings || {},
          created: Date.now(),
        };
        rooms.set(code, room);
        clientRoom.set(ws, code);
        send(ws, 'room_created', { code });
        console.log(`[+] Room ${code} created`);
        break;
      }

      case 'join_room': {
        const code = (msg.code || '').toUpperCase().trim();
        const room = rooms.get(code);

        if (!room) {
          send(ws, 'error', { message: 'Oda bulunamadı. Kodu kontrol edin.' });
          return;
        }
        if (room.guest) {
          send(ws, 'error', { message: 'Oda dolu.' });
          return;
        }

        room.guest = ws;
        clientRoom.set(ws, code);

        send(ws, 'room_joined', { code, role: 'guest', settings: room.settings });
        send(room.host, 'player_joined', {});
        console.log(`[+] Player joined room ${code}`);
        break;
      }

      /* ── In-Game Relay ──────────────────────── */

      // Host → Guest: authoritative game state (60 Hz)
      case 'state': {
        const code = clientRoom.get(ws);
        const room = code && rooms.get(code);
        if (room && room.guest && ws === room.host) {
          send(room.guest, 'state', msg.data);
        }
        break;
      }

      // Guest → Host: paddle input
      case 'input': {
        const code = clientRoom.get(ws);
        const room = code && rooms.get(code);
        if (room && room.host && ws === room.guest) {
          send(room.host, 'input', msg.data);
        }
        break;
      }

      // Either → Other: generic relay (countdown, goal, gameover, chat)
      case 'event': {
        const code = clientRoom.get(ws);
        const room = code && rooms.get(code);
        if (!room) return;
        const peer = ws === room.host ? room.guest : room.host;
        if (peer) send(peer, 'event', msg.data);
        break;
      }

      /* ── Settings / Start ───────────────────── */

      case 'update_settings': {
        const code = clientRoom.get(ws);
        const room = code && rooms.get(code);
        if (room && ws === room.host) {
          room.settings = { ...room.settings, ...msg.settings };
          if (room.guest) send(room.guest, 'settings_updated', { settings: room.settings });
        }
        break;
      }

      case 'start_game': {
        const code = clientRoom.get(ws);
        const room = code && rooms.get(code);
        if (room && ws === room.host && room.guest) {
          broadcast(room, 'game_start', { settings: room.settings });
        }
        break;
      }

      case 'leave_room': {
        handleDisconnect(ws);
        break;
      }
    }
  });

  ws.on('close', () => handleDisconnect(ws));
  ws.on('error', () => handleDisconnect(ws));
});

function handleDisconnect(ws) {
  const code = clientRoom.get(ws);
  if (!code) return;
  clientRoom.delete(ws);

  const room = rooms.get(code);
  if (!room) return;

  if (ws === room.host) {
    if (room.guest) {
      send(room.guest, 'peer_left', { message: 'Rakip ayrıldı.' });
      clientRoom.delete(room.guest);
    }
    rooms.delete(code);
    console.log(`[-] Room ${code} closed (host left)`);
  } else if (ws === room.guest) {
    room.guest = null;
    send(room.host, 'peer_left', { message: 'Rakip ayrıldı.' });
    console.log(`[-] Guest left room ${code}`);
  }
}

// Keep-alive ping every 25s
const interval = setInterval(() => {
  wss.clients.forEach((ws) => {
    if (ws.isAlive === false) return ws.terminate();
    ws.isAlive = false;
    ws.ping();
  });
}, 25000);

wss.on('close', () => clearInterval(interval));

// Cleanup stale rooms (no guest joined within 5 min)
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms) {
    if (!room.guest && now - room.created > 5 * 60 * 1000) {
      send(room.host, 'error', { message: 'Oda zaman aşımına uğradı.' });
      clientRoom.delete(room.host);
      rooms.delete(code);
      console.log(`[-] Room ${code} expired`);
    }
  }
}, 30000);

server.listen(PORT, () => {
  console.log(`\n🏒 Neon Strike Relay Server → ws://localhost:${PORT}\n`);
});
