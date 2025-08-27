const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Game state
const gameState = {
  players: new Map(),
  world: {
    spawnPoints: [
      { x: 0, z: 0 },
      { x: 50, z: 50 },
      { x: -50, z: -50 },
      { x: 50, z: -50 },
      { x: -50, z: 50 }
    ]
  },
  items: new Map(),
  npcs: new Map()
};

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "../client/dist")));

// Routes
app.get("/api/status", (req, res) => {
  res.json({ status: "online", players: gameState.players.size });
});

app.get("/api/players", (req, res) => {
  const players = Array.from(gameState.players.values()).map(player => ({
    id: player.id,
    name: player.name,
    level: player.level,
    position: player.position
  }));
  res.json(players);
});

// Socket.IO connection handling
io.on("connection", (socket) => {
  console.log(`Player connected: ${socket.id}`);
  
  // Create new player
  const player = createPlayer(socket.id);
  gameState.players.set(socket.id, player);
  
  // Send initial game state
  socket.emit("gameState", {
    playerId: socket.id,
    world: gameState.world,
    players: Array.from(gameState.players.values())
  });
  
  // Notify other players
  socket.broadcast.emit("playerJoined", {
    id: socket.id,
    name: player.name,
    level: player.level,
    position: player.position
  });
  
  // Handle player updates
  socket.on("playerUpdate", (data) => {
    handlePlayerUpdate(socket.id, data);
  });
  
  // Handle chat messages
  socket.on("chatMessage", (data) => {
    handleChatMessage(socket.id, data);
  });
  
  // Handle disconnection
  socket.on("disconnect", () => {
    console.log(`Player disconnected: ${socket.id}`);
    
    const player = gameState.players.get(socket.id);
    if (player) {
      // Notify other players
      socket.broadcast.emit("playerLeft", {
        id: socket.id,
        name: player.name
      });
      
      // Remove player from game state
      gameState.players.delete(socket.id);
    }
  });
});

// Player management
function createPlayer(id) {
  const spawnPoint = getRandomSpawnPoint();
  
  return {
    id,
    name: `Player_${id.slice(0, 6)}`,
    level: 1,
    experience: 0,
    health: 100,
    maxHealth: 100,
    mana: 100,
    maxMana: 100,
    position: { x: spawnPoint.x, y: spawnPoint.y || 5, z: spawnPoint.z },
    rotation: { x: 0, y: 0, z: 0 },
    inventory: [],
    equipment: {},
    skills: [],
    party: null,
    guild: null,
    lastUpdate: Date.now()
  };
}

function getRandomSpawnPoint() {
  const spawnPoints = gameState.world.spawnPoints;
  const randomIndex = Math.floor(Math.random() * spawnPoints.length);
  return spawnPoints[randomIndex];
}

function handlePlayerUpdate(playerId, data) {
  const player = gameState.players.get(playerId);
  if (!player) return;
  
  // Update player data based on update type
  switch (data.type) {
    case "position":
      player.position = data.position;
      player.rotation = data.rotation;
      break;
      
    case "action":
      handlePlayerAction(playerId, data);
      break;
      
    default:
      console.log(`Unknown update type: ${data.type}`);
  }
  
  player.lastUpdate = Date.now();
  
  // Broadcast update to other players
  io.emit("playerUpdate", {
    playerId,
    ...data
  });
}

function handlePlayerAction(playerId, data) {
  const player = gameState.players.get(playerId);
  if (!player) return;
  
  switch (data.action) {
    case "attack":
      handleAttack(playerId, data);
      break;
      
    case "spellCast":
      handleSpellCast(playerId, data);
      break;
      
    case "itemUse":
      handleItemUse(playerId, data);
      break;
      
    case "itemPickup":
      handleItemPickup(playerId, data);
      break;
      
    case "itemDrop":
      handleItemDrop(playerId, data);
      break;
      
    case "tradeRequest":
      handleTradeRequest(playerId, data);
      break;
      
    case "partyInvite":
      handlePartyInvite(playerId, data);
      break;
      
    default:
      console.log(`Unknown action: ${data.action}`);
  }
}

function handleAttack(playerId, data) {
  const attacker = gameState.players.get(playerId);
  const target = gameState.players.get(data.targetId);
  
  if (!attacker || !target) return;
  
  // Simple combat calculation
  const damage = Math.floor(Math.random() * 20) + 10;
  target.health = Math.max(0, target.health - damage);
  
  // Check if target died
  if (target.health <= 0) {
    handlePlayerDeath(target.id, attacker.id);
  }
  
  // Broadcast combat result
  io.emit("combatResult", {
    attackerId: playerId,
    targetId: data.targetId,
    damage,
    targetHealth: target.health
  });
}

function handleSpellCast(playerId, data) {
  const caster = gameState.players.get(playerId);
  if (!caster) return;
  
  // Spell logic would go here
  console.log(`Player ${caster.name} cast spell ${data.spellId}`);
  
  // Broadcast spell effect
  io.emit("spellCast", {
    casterId: playerId,
    spellId: data.spellId,
    targetId: data.targetId,
    position: data.position
  });
}

function handleItemUse(playerId, data) {
  const player = gameState.players.get(playerId);
  if (!player) return;
  
  // Item use logic would go here
  console.log(`Player ${player.name} used item ${data.itemId}`);
}

function handleItemPickup(playerId, data) {
  const player = gameState.players.get(playerId);
  const item = gameState.items.get(data.itemId);
  
  if (!player || !item) return;
  
  // Add item to player inventory
  player.inventory.push(item);
  gameState.items.delete(data.itemId);
  
  // Broadcast item pickup
  io.emit("itemPickup", {
    playerId,
    itemId: data.itemId
  });
}

function handleItemDrop(playerId, data) {
  const player = gameState.players.get(playerId);
  if (!player) return;
  
  // Remove item from player inventory
  const itemIndex = player.inventory.findIndex(item => item.id === data.itemId);
  if (itemIndex !== -1) {
    const item = player.inventory.splice(itemIndex, 1)[0];
    
    // Add item to world
    item.position = data.position;
    gameState.items.set(data.itemId, item);
    
    // Broadcast item drop
    io.emit("itemDrop", {
      playerId,
      itemId: data.itemId,
      position: data.position
    });
  }
}

function handleTradeRequest(playerId, data) {
  const requester = gameState.players.get(playerId);
  const target = gameState.players.get(data.targetId);
  
  if (!requester || !target) return;
  
  // Send trade request to target
  io.to(data.targetId).emit("tradeRequest", {
    requesterId: playerId,
    requesterName: requester.name
  });
}

function handlePartyInvite(playerId, data) {
  const inviter = gameState.players.get(playerId);
  const target = gameState.players.get(data.targetId);
  
  if (!inviter || !target) return;
  
  // Send party invite to target
  io.to(data.targetId).emit("partyInvite", {
    inviterId: playerId,
    inviterName: inviter.name
  });
}

function handleChatMessage(playerId, data) {
  const player = gameState.players.get(playerId);
  if (!player) return;
  
  // Broadcast chat message to all players
  io.emit("chatMessage", {
    playerId,
    playerName: player.name,
    message: data.message,
    timestamp: data.timestamp
  });
}

function handlePlayerDeath(playerId, killerId) {
  const player = gameState.players.get(playerId);
  const killer = gameState.players.get(killerId);
  
  if (!player) return;
  
  // Reset player position to spawn point
  const spawnPoint = getRandomSpawnPoint();
  player.position = { x: spawnPoint.x, y: spawnPoint.y || 5, z: spawnPoint.z };
  player.health = player.maxHealth;
  
  // Give experience to killer
  if (killer) {
    const expGain = Math.floor(player.level * 10);
    killer.experience += expGain;
    
    // Check for level up
    const requiredExp = killer.level * 100;
    if (killer.experience >= requiredExp) {
      killer.level++;
      killer.experience = 0;
      killer.maxHealth += 20;
      killer.health = killer.maxHealth;
      
      // Broadcast level up
      io.emit("levelUp", {
        playerId: killerId,
        newLevel: killer.level
      });
    }
  }
  
  // Broadcast death
  io.emit("playerDeath", {
    playerId,
    killerId,
    respawnPosition: player.position
  });
}

// Game loop
setInterval(() => {
  // Update game state
  updateGameState();
  
  // Broadcast periodic updates
  io.emit("gameStateUpdate", {
    players: Array.from(gameState.players.values()),
    items: Array.from(gameState.items.values())
  });
}, 1000 / 30); // 30 FPS

function updateGameState() {
  // Update NPCs, respawn items, etc.
  const now = Date.now();
  
  // Clean up disconnected players
  for (const [playerId, player] of gameState.players) {
    if (now - player.lastUpdate > 30000) { // 30 seconds timeout
      console.log(`Removing inactive player: ${playerId}`);
      gameState.players.delete(playerId);
    }
  }
}

// Error handling
process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Game server ready for Lineage 2 Browser!`);
});
