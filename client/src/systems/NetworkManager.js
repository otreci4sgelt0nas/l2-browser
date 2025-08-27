export class NetworkManager {
  constructor() {
    this.socket = null;
    this.connected = false;
    this.playerId = null;
    this.eventListeners = {};
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
  }
  
  async connect() {
    return new Promise((resolve, reject) => {
      try {
        // Connect to server
        this.socket = io("http://localhost:5000");
        
        this.socket.on("connect", () => {
          console.log("Connected to game server");
          this.connected = true;
          this.playerId = this.socket.id;
          this.reconnectAttempts = 0;
          resolve();
        });
        
        this.socket.on("disconnect", () => {
          console.log("Disconnected from game server");
          this.connected = false;
          this.handleDisconnect();
        });
        
        this.socket.on("connect_error", (error) => {
          console.error("Connection error:", error);
          reject(error);
        });
        
        // Set up game event listeners
        this.setupGameEventListeners();
        
      } catch (error) {
        console.error("Failed to connect:", error);
        reject(error);
      }
    });
  }
  
  setupGameEventListeners() {
    // Game state events
    this.socket.on("gameState", (data) => {
      this.emit("gameState", data);
    });
    
    this.socket.on("gameStateUpdate", (data) => {
      this.emit("gameStateUpdate", data);
    });
    
    // Player events
    this.socket.on("playerJoined", (data) => {
      this.emit("playerJoined", data);
    });
    
    this.socket.on("playerLeft", (data) => {
      this.emit("playerLeft", data);
    });
    
    this.socket.on("playerUpdate", (data) => {
      this.emit("playerUpdate", data);
    });
    
    this.socket.on("playerDeath", (data) => {
      this.emit("playerDeath", data);
    });
    
    this.socket.on("levelUp", (data) => {
      this.emit("levelUp", data);
    });
    
    // Combat events
    this.socket.on("combatResult", (data) => {
      this.emit("combatResult", data);
    });
    
    this.socket.on("spellCast", (data) => {
      this.emit("spellCast", data);
    });
    
    // Item events
    this.socket.on("itemPickup", (data) => {
      this.emit("itemPickup", data);
    });
    
    this.socket.on("itemDrop", (data) => {
      this.emit("itemDrop", data);
    });
    
    // Trade and party events
    this.socket.on("tradeRequest", (data) => {
      this.emit("tradeRequest", data);
    });
    
    this.socket.on("partyInvite", (data) => {
      this.emit("partyInvite", data);
    });
    
    // Chat events
    this.socket.on("chatMessage", (data) => {
      this.emit("chatMessage", data);
    });
  }
  
  handleDisconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      
      setTimeout(() => {
        this.connect().catch(error => {
          console.error("Reconnection failed:", error);
        });
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.error("Max reconnection attempts reached");
      this.emit("connectionFailed");
    }
  }
  
  // Player updates
  sendPlayerUpdate(updateData) {
    if (this.connected && this.socket) {
      this.socket.emit("playerUpdate", updateData);
    }
  }
  
  sendPositionUpdate(position, rotation) {
    this.sendPlayerUpdate({
      type: "position",
      position,
      rotation
    });
  }
  
  sendActionUpdate(action, data) {
    this.sendPlayerUpdate({
      type: "action",
      action,
      ...data
    });
  }
  
  // Combat actions
  sendAttack(targetId) {
    this.sendActionUpdate("attack", { targetId });
  }
  
  sendSpellCast(spellId, targetId, position) {
    this.sendActionUpdate("spellCast", { spellId, targetId, position });
  }
  
  // Item actions
  sendItemUse(itemId) {
    this.sendActionUpdate("itemUse", { itemId });
  }
  
  sendItemPickup(itemId) {
    this.sendActionUpdate("itemPickup", { itemId });
  }
  
  sendItemDrop(itemId, position) {
    this.sendActionUpdate("itemDrop", { itemId, position });
  }
  
  // Social actions
  sendTradeRequest(targetId) {
    this.sendActionUpdate("tradeRequest", { targetId });
  }
  
  sendPartyInvite(targetId) {
    this.sendActionUpdate("partyInvite", { targetId });
  }
  
  // Chat
  sendChatMessage(message) {
    if (this.connected && this.socket) {
      this.socket.emit("chatMessage", {
        message,
        timestamp: Date.now()
      });
    }
  }
  
  // Event system
  on(event, callback) {
    if (!this.eventListeners[event]) {
      this.eventListeners[event] = [];
    }
    this.eventListeners[event].push(callback);
  }
  
  emit(event, data) {
    if (this.eventListeners[event]) {
      this.eventListeners[event].forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in event listener for ${event}:`, error);
        }
      });
    }
  }
  
  // Utility methods
  isConnected() {
    return this.connected;
  }
  
  getPlayerId() {
    return this.playerId;
  }
  
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
    }
    this.connected = false;
    this.playerId = null;
  }
}
