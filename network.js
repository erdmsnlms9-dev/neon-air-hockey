/**
 * Neon Strike — Client-side Network Module
 *
 * Handles WebSocket connection, room management,
 * and state synchronization for online multiplayer.
 */
class NetworkManager {
  constructor() {
    this.ws = null;
    this.role = null;        // 'host' | 'guest'
    this.roomCode = null;
    this.connected = false;
    this.serverUrl = null;

    // Callbacks (set by game.js)
    this.onRoomCreated = null;   // (code) => {}
    this.onRoomJoined = null;    // (code, settings) => {}
    this.onPlayerJoined = null;  // () => {}
    this.onGameStart = null;     // (settings) => {}
    this.onState = null;         // (stateData) => {}
    this.onInput = null;         // (inputData) => {}
    this.onEvent = null;         // (eventData) => {}
    this.onPeerLeft = null;      // (msg) => {}
    this.onSettingsUpdated = null; // (settings) => {}
    this.onError = null;         // (msg) => {}
    this.onConnectionChange = null; // (connected) => {}

    // State send throttle
    this._lastStateSend = 0;
    this._stateInterval = 1000 / 60; // 60 Hz
  }

  /**
   * Determine WebSocket server URL.
   * In production, this would be your deployed server.
   * Locally, connect to ws://hostname:3001
   */
  _getServerUrl() {
    if (this.serverUrl) return this.serverUrl;
    const host = window.location.hostname || 'localhost';
    return `ws://${host}:3001`;
  }

  connect() {
    return new Promise((resolve, reject) => {
      if (this.ws && this.ws.readyState <= 1) {
        resolve();
        return;
      }

      const url = this._getServerUrl();
      console.log(`[NET] Connecting to ${url}...`);

      try {
        this.ws = new WebSocket(url);
      } catch (err) {
        reject(new Error('WebSocket bağlantısı kurulamadı.'));
        return;
      }

      const timeout = setTimeout(() => {
        reject(new Error('Sunucuya bağlanılamadı. Sunucu çalışıyor mu?'));
        this.ws.close();
      }, 5000);

      this.ws.onopen = () => {
        clearTimeout(timeout);
        this.connected = true;
        console.log('[NET] Connected');
        if (this.onConnectionChange) this.onConnectionChange(true);
        resolve();
      };

      this.ws.onclose = () => {
        clearTimeout(timeout);
        this.connected = false;
        console.log('[NET] Disconnected');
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

  _handleMessage(raw) {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }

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
        if (this.onState) this.onState(msg);
        break;

      case 'input':
        if (this.onInput) this.onInput(msg);
        break;

      case 'event':
        if (this.onEvent) this.onEvent(msg);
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

  _send(type, payload = {}) {
    if (this.ws && this.ws.readyState === 1) {
      this.ws.send(JSON.stringify({ type, ...payload }));
    }
  }

  createRoom(settings) {
    this._send('create_room', { settings });
  }

  joinRoom(code) {
    this._send('join_room', { code });
  }

  startGame() {
    this._send('start_game');
  }

  sendState(data) {
    const now = performance.now();
    if (now - this._lastStateSend < this._stateInterval) return;
    this._lastStateSend = now;
    this._send('state', { data });
  }

  sendInput(data) {
    this._send('input', { data });
  }

  sendEvent(data) {
    this._send('event', { data });
  }

  updateSettings(settings) {
    this._send('update_settings', { settings });
  }

  leaveRoom() {
    this._send('leave_room');
    this.role = null;
    this.roomCode = null;
  }

  disconnect() {
    this.leaveRoom();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connected = false;
  }

  get isHost() { return this.role === 'host'; }
  get isGuest() { return this.role === 'guest'; }
  get isOnline() { return this.connected && this.roomCode !== null; }
}

window.networkManager = new NetworkManager();
