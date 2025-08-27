import * as THREE from "three";

export class Player {
  constructor() {
    this.mesh = null;
    this.body = null;
    this.camera = null;
    this.health = 100;
    this.maxHealth = 100;
    this.level = 1;
    this.experience = 0;
    this.inventory = [];
    this.position = new THREE.Vector3(0, 5, 0);
    this.rotation = new THREE.Euler(0, 0, 0);
    this.velocity = new THREE.Vector3(0, 0, 0);
    this.isOnGround = false;
    this.jumpCooldown = 0;
    this.animationMixer = null;
    this.animations = {};
    this.currentAnimation = null;
  }
  
  async initialize(scene, physics, camera, playerData = null) {
    // Create player mesh
    this.createPlayerMesh();
    
    // Create physics body
    this.createPhysicsBody(physics);
    
    // Set camera reference
    this.camera = camera;
    
    // Add to scene
    scene.add(this.mesh);
    
    // Apply player data if provided (for other players)
    if (playerData) {
      this.updateFromNetwork(playerData);
    }
    
    console.log("Player initialized");
  }
  
  createPlayerMesh() {
    // Create a simple character model
    const geometry = new THREE.CapsuleGeometry(0.5, 1.5, 4, 8);
    const material = new THREE.MeshLambertMaterial({ 
      color: 0x4CAF50,
      transparent: true,
      opacity: 0.8
    });
    
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    
    // Add name tag
    this.createNameTag();
  }
  
  createNameTag() {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    canvas.width = 256;
    canvas.height = 64;
    
    context.fillStyle = "rgba(0, 0, 0, 0.5)";
    context.fillRect(0, 0, canvas.width, canvas.height);
    
    context.fillStyle = "#ffffff";
    context.font = "24px Arial";
    context.textAlign = "center";
    context.fillText("Player", canvas.width / 2, 40);
    
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(material);
    sprite.position.y = 2.5;
    sprite.scale.set(2, 0.5, 1);
    
    this.mesh.add(sprite);
  }
  
  createPhysicsBody(physics) {
    if (physics) {
      this.body = physics.createPlayerBody(this.position);
    }
  }
  
  update(deltaTime, inputManager) {
    if (!this.mesh || !this.body) return;
    
    // Handle input
    this.handleInput(inputManager, deltaTime);
    
    // Update physics
    this.updatePhysics(deltaTime);
    
    // Update camera position
    this.updateCamera();
    
    // Update animations
    if (this.animationMixer) {
      this.animationMixer.update(deltaTime);
    }
    
    // Update jump cooldown
    if (this.jumpCooldown > 0) {
      this.jumpCooldown -= deltaTime;
    }
  }
  
  handleInput(inputManager, deltaTime) {
    if (!inputManager) return;
    
    const moveSpeed = 5;
    const jumpForce = 10;
    
    // Movement
    if (inputManager.keys.w) {
      this.velocity.z = -moveSpeed;
    } else if (inputManager.keys.s) {
      this.velocity.z = moveSpeed;
    } else {
      this.velocity.z = 0;
    }
    
    if (inputManager.keys.a) {
      this.velocity.x = -moveSpeed;
    } else if (inputManager.keys.d) {
      this.velocity.x = moveSpeed;
    } else {
      this.velocity.x = 0;
    }
    
    // Jumping
    if (inputManager.keys.space && this.isOnGround && this.jumpCooldown <= 0) {
      this.velocity.y = jumpForce;
      this.isOnGround = false;
      this.jumpCooldown = 0.5;
    }
    
    // Mouse look
    if (inputManager.mouse.movementX !== 0 || inputManager.mouse.movementY !== 0) {
      this.rotation.y -= inputManager.mouse.movementX * 0.002;
      this.rotation.x -= inputManager.mouse.movementY * 0.002;
      
      // Clamp vertical rotation
      this.rotation.x = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, this.rotation.x));
    }
    
    // Apply rotation to mesh
    this.mesh.rotation.y = this.rotation.y;
  }
  
  updatePhysics(deltaTime) {
    if (this.body) {
      // Update position from physics body
      const bodyPosition = this.body.position;
      this.position.set(bodyPosition.x, bodyPosition.y, bodyPosition.z);
      this.mesh.position.copy(this.position);
      
      // Update velocity from physics body
      const bodyVelocity = this.body.velocity;
      this.velocity.set(bodyVelocity.x, bodyVelocity.y, bodyVelocity.z);
      
      // Check if on ground
      this.isOnGround = bodyVelocity.y === 0 && this.position.y <= 1.1;
    } else {
      // Simple physics fallback
      this.velocity.y -= 9.8 * deltaTime; // Gravity
      this.position.add(this.velocity.clone().multiplyScalar(deltaTime));
      
      // Ground collision
      if (this.position.y <= 0.5) {
        this.position.y = 0.5;
        this.velocity.y = 0;
        this.isOnGround = true;
      }
      
      this.mesh.position.copy(this.position);
    }
  }
  
  updateCamera() {
    if (this.camera) {
      // Calculate camera position behind player
      const cameraDistance = 8;
      const cameraHeight = 3;
      
      const cameraOffset = new THREE.Vector3(
        Math.sin(this.rotation.y) * cameraDistance,
        cameraHeight,
        Math.cos(this.rotation.y) * cameraDistance
      );
      
      this.camera.position.copy(this.position).add(cameraOffset);
      this.camera.lookAt(this.position);
    }
  }
  
  updateFromNetwork(playerData) {
    if (playerData.position) {
      this.position.copy(playerData.position);
      if (this.mesh) {
        this.mesh.position.copy(this.position);
      }
    }
    
    if (playerData.rotation) {
      this.rotation.copy(playerData.rotation);
      if (this.mesh) {
        this.mesh.rotation.y = this.rotation.y;
      }
    }
    
    if (playerData.health !== undefined) {
      this.health = playerData.health;
    }
    
    if (playerData.level !== undefined) {
      this.level = playerData.level;
    }
  }
  
  takeDamage(damage) {
    this.health = Math.max(0, this.health - damage);
    return this.health <= 0;
  }
  
  heal(amount) {
    this.health = Math.min(this.maxHealth, this.health + amount);
  }
  
  addExperience(amount) {
    this.experience += amount;
    const requiredExp = this.level * 100;
    
    if (this.experience >= requiredExp) {
      this.levelUp();
    }
  }
  
  levelUp() {
    this.level++;
    this.experience = 0;
    this.maxHealth += 20;
    this.health = this.maxHealth;
    console.log(`Level up! You are now level ${this.level}`);
  }
  
  addItem(item) {
    this.inventory.push(item);
    console.log(`Added ${item.name} to inventory`);
  }
  
  removeItem(itemId) {
    const index = this.inventory.findIndex(item => item.id === itemId);
    if (index !== -1) {
      this.inventory.splice(index, 1);
    }
  }
  
  destroy() {
    if (this.mesh && this.mesh.parent) {
      this.mesh.parent.remove(this.mesh);
    }
    if (this.body) {
      // Remove physics body
    }
  }
}
