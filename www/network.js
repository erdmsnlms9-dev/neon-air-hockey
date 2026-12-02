/**
 * Neon Strike — Unified Network Module
 *
 * Supports 3 multiplayer transports with one shared API:
 *   1. 'webrtc'    : Serverless Internet P2P via PeerJS (4-char room code, zero setup)
 *   2. 'ws'        : Optional custom WebSocket relay / local hotspot server
 *   3. 'bluetooth' : Native Android Bluetooth Classic RFCOMM P2P (no internet needed)
 */
class NetworkManager {
  constructor() {
    this.transport = 'webrtc'; // 'webrtc' | 'ws' | 'bluetooth'
    this.ws = null;
    this.peer = null;
    this.conn = null;
    this.btListeners = [];

    this.role = null;        // 'host' | 'guest'
    this.roomCode = null;
    this.connected = false;
    this.serverUrl = null;
    this.hostSettings = {};

    // Callbacks (set by game.js)
    this.onRoomCreated = null;
    this.onRoomJoined = null;
    this.onPlayerJoined = null;
    this.onGameStart = null;
    this.onState = null;
    this.onInput = null;
    this.onEvent = null;
    this.onPeerLeft = null;
    this.onSettingsUpdated = null;
    this.onError = null;
    this.onConnectionChange = null;
    this.onBtDeviceFound = null;

    // State send throttle
    this._lastStateSend = 0;
    this._lastInputSend = 0;
    this._stateInterval = 1000 / 60;
  }

  get btPlugin() {
    return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.BluetoothP2P
      ? window.Capacitor.Plugins.BluetoothP2P
      : null;
  }

  isBluetoothAvailable() {
    return Boolean(this.btPlugin);
  }

  _generateCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. ONLINE (PeerJS Serverless Internet P2P OR Custom WebSocket)
  // ═══════════════════════════════════════════════════════════════════════════

  async createOnlineRoom(settings) {
    this.disconnect();
    this.hostSettings = settings || {};

    if (this.serverUrl) {
      this.transport = 'ws';
      await this._connectWs();
      this._wsSend('create_room', { settings });
      return;
    }

    this.transport = 'webrtc';
    this._stateInterval = 1000 / 60;
    await this._createPeerHost(settings);
  }

  async joinOnlineRoom(code) {
    this.disconnect();
    const cleanCode = (code || '').toUpperCase().trim();

    if (this.serverUrl) {
      this.transport = 'ws';
      await this._connectWs();
      this._wsSend('join_room', { code: cleanCode });
      return;
    }

    this.transport = 'webrtc';
    this._stateInterval = 1000 / 60;
    await this._connectPeerGuest(cleanCode);
  }

  _createPeerInstance(id) {
    if (typeof window.Peer === 'undefined') {
      throw new Error('Online modülü (PeerJS) yüklenemedi.');
    }
    const config = {
      debug: 0,
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' },
          { urls: 'stun:global.stun.twilio.com:3478' },
        ],
      },
    };
    return id ? new window.Peer(id, config) : new window.Peer(config);
  }

  _createPeerHost(settings, attempt = 0) {
    return new Promise((resolve, reject) => {
      const code = this._generateCode();
      const peerId = `neon-hockey-${code}`;
      let settled = false;

      let peer;
      try {
        peer = this._createPeerInstance(peerId);
      } catch (err) {
        reject(err);
        return;
      }
      this.peer = peer;

      const timeout = setTimeout(() => {
        if (!settled) {
          settled = true;
          this.disconnect();
          reject(new Error('İnternet sunucusuna bağlanılamadı.'));
        }
      }, 9000);

      peer.on('open', () => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        this.role = 'host';
        this.roomCode = code;
        this.connected = true;
        if (this.onRoomCreated) this.onRoomCreated(code);
        resolve(code);
      });

      peer.on('connection', (conn) => {
        this.conn = conn;
        this._bindPeerConn(conn, () => {
          this._sendRaw('room_joined', { code: this.roomCode, settings: this.hostSettings });
          if (this.onPlayerJoined) this.onPlayerJoined();
        });
      });

      peer.on('error', (err) => {
        if (err && err.type === 'unavailable-id' && attempt < 4) {
          clearTimeout(timeout);
          try { peer.destroy(); } catch (_) {}
          this._createPeerHost(settings, attempt + 1).then(resolve).catch(reject);
          return;
        }
        if (!settled) {
          settled = true;
          clearTimeout(timeout);
          reject(new Error('Oda oluşturulamadı. İnternet bağlantını kontrol et.'));
        } else if (this.onError) {
          this.onError('Bağlantı hatası: ' + (err.type || err.message));
        }
      });
    });
  }

  _connectPeerGuest(code) {
    return new Promise((resolve, reject) => {
      let settled = false;
      let peer;
      try {
        peer = this._createPeerInstance(null);
      } catch (err) {
        reject(err);
        return;
      }
      this.peer = peer;

      const timeout = setTimeout(() => {
        if (!settled) {
          settled = true;
          this.disconnect();
          reject(new Error('Odaya bağlanılamadı. Kodu ve interneti kontrol et.'));
        }
      }, 10000);

      peer.on('open', () => {
        const targetId = `neon-hockey-${code}`;
        const conn = peer.connect(targetId, { reliable: true });
        this.conn = conn;
        this.role = 'guest';
        this.roomCode = code;

        this._bindPeerConn(conn, () => {
          if (!settled) {
            settled = true;
            clearTimeout(timeout);
            this.connected = true;
            resolve();
          }
        });
      });

      peer.on('error', (err) => {
        if (!settled) {
          settled = true;
          clearTimeout(timeout);
          const msg = err && err.type === 'peer-unavailable'
            ? 'Oda bulunamadı. Kodu kontrol edin.'
            : 'Sunucu bağlantı hatası.';
          reject(new Error(msg));
        } else if (this.onError) {
          this.onError('Bağlantı hatası.');
        }
      });
    });
  }

  _bindPeerConn(conn, onOpenCb) {
    conn.on('open', () => {
      this.connected = true;
      if (this.onConnectionChange) this.onConnectionChange(true);
      if (onOpenCb) onOpenCb();
    });

    conn.on('data', (data) => {
      if (typeof data === 'string') {
        this._handleMessage(data);
      } else if (data && typeof data === 'object') {
        this._dispatchMsg(data);
      }
    });

    conn.on('close', () => {
      const wasConnected = this.connected && this.roomCode !== null;
      this.connected = false;
      if (this.onConnectionChange) this.onConnectionChange(false);
      if (wasConnected && this.onPeerLeft) {
        this.onPeerLeft('Rakip ayrıldı.');
      }
    });

    conn.on('error', () => {
      if (this.onError) this.onError('P2P veri kanalı hatası.');
    });
  }

  // ── Optional Custom WebSocket Transport ────────────────────────────────────

  _connectWs() {
    return new Promise((resolve, reject) => {
      if (this.ws && this.ws.readyState <= 1) {
        resolve();
        return;
      }
      const url = this.serverUrl;
      try {
        this.ws = new WebSocket(url);
      } catch {
        reject(new Error('WebSocket bağlantısı kurulamadı.'));
        return;
      }

      const timeout = setTimeout(() => {
        reject(new Error('Sunucuya bağlanılamadı. IP adresini kontrol edin.'));
        try { this.ws.close(); } catch (_) {}
      }, 5000);

      this.ws.onopen = () => {
        clearTimeout(timeout);
        this.connected = true;
        if (this.onConnectionChange) this.onConnectionChange(true);
        resolve();
      };
      this.ws.onclose = () => {
        clearTimeout(timeout);
        this.connected = false;
        if (this.onConnectionChange) this.onConnectionChange(false);
      };
      this.ws.onerror = () => {
        clearTimeout(timeout);
        this.connected = false;
        reject(new Error('Sunucu bağlantı hatası.'));
      };
      this.ws.onmessage = (e) => this._handleMessage(e.data);
    });
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. BLUETOOTH P2P (Android Native RFCOMM)
  // ═══════════════════════════════════════════════════════════════════════════

  async _bindBtListeners() {
    const bt = this.btPlugin;
    if (!bt || this.btListeners.length > 0) return;

    this.btListeners.push(
      await bt.addListener('bt_device_found', (dev) => {
        if (this.onBtDeviceFound) this.onBtDeviceFound(dev);
      })
    );

    this.btListeners.push(
      await bt.addListener('bt_connected', (info) => {
        this.transport = 'bluetooth';
        this._stateInterval = 1000 / 45; // 45 Hz optimal for Bluetooth SPP
        this.role = info.role;
        this.roomCode = 'BT';
        this.connected = true;
        if (this.onConnectionChange) this.onConnectionChange(true);

        if (info.role === 'host') {
          this._sendRaw('room_joined', { code: 'BT', settings: this.hostSettings });
          if (this.onPlayerJoined) this.onPlayerJoined(info.peerName);
        }
      })
    );

    this.btListeners.push(
      await bt.addListener('bt_message', (evt) => {
        if (evt && evt.data) this._handleMessage(evt.data);
      })
    );

    this.btListeners.push(
      await bt.addListener('bt_disconnected', () => {
        const wasConnected = this.connected && this.transport === 'bluetooth';
        this.connected = false;
        if (this.onConnectionChange) this.onConnectionChange(false);
        if (wasConnected && this.onPeerLeft) {
          this.onPeerLeft('Bluetooth bağlantısı kesildi.');
        }
      })
    );

    this.btListeners.push(
      await bt.addListener('bt_error', (evt) => {
        if (this.onError && evt && evt.message) this.onError(evt.message);
      })
    );
  }

  async startBluetoothHost(settings) {
    const bt = this.btPlugin;
    if (!bt) throw new Error('Bluetooth desteği sadece Android APK sürümünde çalışır.');
    this.disconnect();
    this.transport = 'bluetooth';
    this.hostSettings = settings || {};
    await this._bindBtListeners();
    await bt.ensureReady();
    try { await bt.makeDiscoverable(); } catch (_) {}
    const res = await bt.startHost();
    this.role = 'host';
    this.roomCode = 'BT';
    return res;
  }

  async scanBluetoothDevices() {
    const bt = this.btPlugin;
    if (!bt) throw new Error('Bluetooth desteği sadece Android APK sürümünde çalışır.');
    this.transport = 'bluetooth';
    await this._bindBtListeners();
    await bt.ensureReady();
    const res = await bt.scanDevices();
    return res.paired || [];
  }

  async stopBluetoothScan() {
    if (this.btPlugin) {
      try { await this.btPlugin.stopScan(); } catch (_) {}
    }
  }

  async connectBluetoothDevice(address) {
    const bt = this.btPlugin;
    if (!bt) throw new Error('Bluetooth desteği sadece Android APK sürümünde çalışır.');
    this.transport = 'bluetooth';
    await this._bindBtListeners();
    await bt.ensureReady();
    await bt.connectToDevice({ address });
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Shared Message Routing & Send Helpers
  // ═══════════════════════════════════════════════════════════════════════════

  _handleMessage(raw) {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    this._dispatchMsg(msg);
  }

  _dispatchMsg(msg) {
    switch (msg.type) {
      case 'room_created':
        this.role = 'host';
        this.roomCode = msg.code;
        if (this.onRoomCreated) this.onRoomCreated(msg.code);
        break;

      case 'room_joined':
        this.role = 'guest';
        this.roomCode = msg.code;
        if (this.onRoomJoined) this.onRoomJoined(msg.code, msg.settings);
        break;

      case 'player_joined':
        if (this.onPlayerJoined) this.onPlayerJoined();
        break;

      case 'game_start':
        if (this.onGameStart) this.onGameStart(msg.settings);
        break;

      case 'state':
        if (this.onState) this.onState(msg.data || msg);
        break;

      case 'input':
        if (this.onInput) this.onInput(msg.data || msg);
        break;

      case 'event':
        if (this.onEvent) this.onEvent(msg.data || msg);
        break;

      case 'settings_updated':
        if (this.onSettingsUpdated) this.onSettingsUpdated(msg.settings);
        break;

      case 'peer_left':
        if (this.onPeerLeft) this.onPeerLeft(msg.message);
        break;

      case 'error':
        if (this.onError) this.onError(msg.message);
        break;
    }
  }

  _wsSend(type, payload = {}) {
    if (this.ws && this.ws.readyState === 1) {
      this.ws.send(JSON.stringify({ type, ...payload }));
    }
  }

  _sendRaw(type, payload = {}) {
    const msg = { type, ...payload };
    if (this.transport === 'ws') {
      this._wsSend(type, payload);
    } else if (this.transport === 'webrtc') {
      if (this.conn && this.conn.open) {
        this.conn.send(msg);
      }
    } else if (this.transport === 'bluetooth') {
      if (this.btPlugin && this.connected) {
        this.btPlugin.send({ data: JSON.stringify(msg) }).catch(() => {});
      }
    }
  }

  startGame(settings) {
    if (settings) this.hostSettings = settings;
    if (this.transport === 'ws') {
      this._wsSend('start_game');
    } else {
      this._sendRaw('game_start', { settings: this.hostSettings });
      if (this.onGameStart) this.onGameStart(this.hostSettings);
    }
  }

  sendState(data) {
    const now = performance.now();
    if (now - this._lastStateSend < this._stateInterval) return;
    this._lastStateSend = now;
    if (this.transport === 'ws') {
      this._wsSend('state', { data });
    } else {
      this._sendRaw('state', { data });
    }
  }

  sendInput(data) {
    const now = performance.now();
    if (this.transport === 'bluetooth' && now - this._lastInputSend < 20) return;
    this._lastInputSend = now;
    if (this.transport === 'ws') {
      this._wsSend('input', { data });
    } else {
      this._sendRaw('input', { data });
    }
  }

  sendEvent(data) {
    if (this.transport === 'ws') {
      this._wsSend('event', { data });
    } else {
      this._sendRaw('event', { data });
    }
  }

  updateSettings(settings) {
    this.hostSettings = { ...this.hostSettings, ...settings };
    if (this.transport === 'ws') {
      this._wsSend('update_settings', { settings });
    } else {
      this._sendRaw('settings_updated', { settings: this.hostSettings });
    }
  }

  leaveRoom() {
    if (this.transport === 'ws') {
      this._wsSend('leave_room');
    } else if (this.connected) {
      this._sendRaw('peer_left', { message: 'Rakip ayrıldı.' });
    }
    this.role = null;
    this.roomCode = null;
  }

  disconnect() {
    this.leaveRoom();
    if (this.ws) {
      try { this.ws.close(); } catch (_) {}
      this.ws = null;
    }
    if (this.conn) {
      try { this.conn.close(); } catch (_) {}
      this.conn = null;
    }
    if (this.peer) {
      try { this.peer.destroy(); } catch (_) {}
      this.peer = null;
    }
    if (this.btPlugin) {
      try { this.btPlugin.disconnect(); } catch (_) {}
    }
    this.connected = false;
  }

  get isHost() { return this.role === 'host'; }
  get isGuest() { return this.role === 'guest'; }
  get isOnline() { return this.connected && this.roomCode !== null; }
}

window.networkManager = new NetworkManager();
