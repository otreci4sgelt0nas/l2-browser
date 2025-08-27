<template>
  <div id="app">
    <div id="game-container"></div>
    
    <!-- Game UI -->
    <div class="game-ui">
      <!-- Health Bar -->
      <div class="health-bar">
        <div class="health-fill" :style="{ width: healthPercentage + % }"></div>
      </div>
      
      <!-- Inventory -->
      <div class="inventory">
        <h3>Inventory</h3>
        <div class="inventory-grid">
          <div v-for="item in inventory" :key="item.id" class="inventory-item">
            {{ item.name }}
          </div>
        </div>
      </div>
      
      <!-- Chat -->
      <div class="chat">
        <div class="chat-messages" ref="chatMessages">
          <div v-for="message in chatMessages" :key="message.id" class="chat-message">
            <span class="player-name">{{ message.player }}:</span>
            <span class="message-text">{{ message.text }}</span>
          </div>
        </div>
        <input 
          v-model="chatInput" 
          @keyup.enter="sendChatMessage"
          class="chat-input" 
          placeholder="Type your message..."
        />
      </div>
      
      <!-- Controls Info -->
      <div class="controls-info">
        <p>WASD - Move | Mouse - Look | Space - Jump | E - Interact</p>
      </div>
    </div>
  </div>
</template>

<script>
import { GameEngine } from "./systems/GameEngine.js";
import { NetworkManager } from "./systems/NetworkManager.js";

export default {
  name: "App",
  data() {
    return {
      gameEngine: null,
      networkManager: null,
      health: 100,
      inventory: [],
      chatMessages: [],
      chatInput: "",
      playerName: "Player"
    };
  },
  computed: {
    healthPercentage() {
      return this.health;
    }
  },
  async mounted() {
    await this.initializeGame();
  },
  methods: {
    async initializeGame() {
      try {
        // Initialize network manager
        this.networkManager = new NetworkManager();
        await this.networkManager.connect();
        
        // Initialize game engine
        this.gameEngine = new GameEngine();
        await this.gameEngine.initialize();
        
        // Set up event listeners
        this.setupEventListeners();
        
        // Start game loop
        this.gameLoop();
        
        console.log("Game initialized successfully!");
      } catch (error) {
        console.error("Failed to initialize game:", error);
      }
    },
    
    setupEventListeners() {
      // Network events
      this.networkManager.on("playerJoined", this.onPlayerJoined);
      this.networkManager.on("playerLeft", this.onPlayerLeft);
      this.networkManager.on("chatMessage", this.onChatMessage);
      this.networkManager.on("playerUpdate", this.onPlayerUpdate);
      
      // Game events
      this.gameEngine.on("healthChanged", this.onHealthChanged);
      this.gameEngine.on("inventoryChanged", this.onInventoryChanged);
    },
    
    gameLoop() {
      if (this.gameEngine) {
        this.gameEngine.update();
      }
      requestAnimationFrame(this.gameLoop);
    },
    
    sendChatMessage() {
      if (this.chatInput.trim()) {
        this.networkManager.sendChatMessage(this.chatInput);
        this.chatInput = "";
      }
    },
    
    // Event handlers
    onPlayerJoined(player) {
      this.addChatMessage("System", `${player.name} joined the game`);
    },
    
    onPlayerLeft(player) {
      this.addChatMessage("System", `${player.name} left the game`);
    },
    
    onChatMessage(message) {
      this.addChatMessage(message.player, message.text);
    },
    
    onPlayerUpdate(update) {
      if (update.health !== undefined) {
        this.health = update.health;
      }
      if (update.inventory !== undefined) {
        this.inventory = update.inventory;
      }
    },
    
    onHealthChanged(health) {
      this.health = health;
    },
    
    onInventoryChanged(inventory) {
      this.inventory = inventory;
    },
    
    addChatMessage(player, text) {
      this.chatMessages.push({
        id: Date.now(),
        player,
        text
      });
      
      // Keep only last 50 messages
      if (this.chatMessages.length > 50) {
        this.chatMessages.shift();
      }
      
      // Auto-scroll to bottom
      this.$nextTick(() => {
        if (this.$refs.chatMessages) {
          this.$refs.chatMessages.scrollTop = this.$refs.chatMessages.scrollHeight;
        }
      });
    }
  }
};
</script>

<style scoped>
.controls-info {
  position: absolute;
  bottom: 20px;
  right: 20px;
  background: rgba(0, 0, 0, 0.7);
  border: 1px solid #666;
  border-radius: 4px;
  padding: 8px;
  font-size: 12px;
}

.inventory-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-top: 10px;
}

.inventory-item {
  background: #444;
  border: 1px solid #666;
  border-radius: 4px;
  padding: 8px;
  text-align: center;
  cursor: pointer;
  transition: background 0.2s;
}

.inventory-item:hover {
  background: #555;
}

.chat-message {
  margin-bottom: 5px;
}

.player-name {
  color: #4CAF50;
  font-weight: bold;
  margin-right: 5px;
}

.message-text {
  color: #fff;
}
</style>
