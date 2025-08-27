import * as THREE from "three";
import { CannonPhysics } from "./CannonPhysics.js";
import { InputManager } from "./InputManager.js";
import { Player } from "./Player.js";
import { World } from "./World.js";

export class GameEngine {
  constructor() {
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.physics = null;
    this.inputManager = null;
    this.player = null;
    this.world = null;
    this.clock = new THREE.Clock();
    this.players = new Map();
    this.eventListeners = {};
  }
  
  async initialize() {
    // Create scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87CEEB); // Sky blue
    
    // Create camera
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.set(0, 5, 10);
    
    // Create renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    
    // Add renderer to DOM
    const container = document.getElementById("game-container");
    if (container) {
      container.appendChild(this.renderer.domElement);
    }
    
    // Initialize physics
    this.physics = new CannonPhysics();
    this.physics.initialize();
    
    // Initialize input manager
    this.inputManager = new InputManager();
    this.inputManager.initialize();
    
    // Initialize world
    this.world = new World();
    await this.world.initialize(this.scene, this.physics);
    
    // Initialize player
    this.player = new Player();
    await this.player.initialize(this.scene, this.physics, this.camera);
    
    // Set up lighting
    this.setupLighting();
    
    // Handle window resize
    window.addEventListener("resize", this.onWindowResize.bind(this));
    
    console.log("Game engine initialized");
  }
  
  setupLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    this.scene.add(ambientLight);
    
    // Directional light (sun)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(50, 50, 50);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 500;
    directionalLight.shadow.camera.left = -100;
    directionalLight.shadow.camera.right = 100;
    directionalLight.shadow.camera.top = 100;
    directionalLight.shadow.camera.bottom = -100;
    this.scene.add(directionalLight);
    
    // Point light for player
    const pointLight = new THREE.PointLight(0xffffff, 0.5, 10);
    pointLight.position.set(0, 2, 0);
    this.player.mesh.add(pointLight);
  }
  
  update() {
    const deltaTime = this.clock.getDelta();
    
    // Update physics
    if (this.physics) {
      this.physics.update(deltaTime);
    }
    
    // Update player
    if (this.player) {
      this.player.update(deltaTime, this.inputManager);
    }
    
    // Update other players
    this.players.forEach(player => {
      player.update(deltaTime);
    });
    
    // Update world
    if (this.world) {
      this.world.update(deltaTime);
    }
    
    // Render scene
    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }
  
  onWindowResize() {
    if (this.camera && this.renderer) {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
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
      this.eventListeners[event].forEach(callback => callback(data));
    }
  }
  
  // Player management
  addPlayer(playerId, playerData) {
    const player = new Player();
    player.initialize(this.scene, this.physics, null, playerData);
    this.players.set(playerId, player);
  }
  
  removePlayer(playerId) {
    const player = this.players.get(playerId);
    if (player) {
      player.destroy();
      this.players.delete(playerId);
    }
  }
  
  updatePlayer(playerId, playerData) {
    const player = this.players.get(playerId);
    if (player) {
      player.updateFromNetwork(playerData);
    }
  }
  
  // Cleanup
  destroy() {
    if (this.renderer) {
      this.renderer.dispose();
    }
    if (this.physics) {
      this.physics.destroy();
    }
    if (this.inputManager) {
      this.inputManager.destroy();
    }
    if (this.player) {
      this.player.destroy();
    }
    if (this.world) {
      this.world.destroy();
    }
  }
}
