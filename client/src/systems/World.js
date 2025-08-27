import * as THREE from "three";

export class World {
  constructor() {
    this.scene = null;
    this.physics = null;
    this.terrain = null;
    this.objects = [];
    this.spawnPoints = [];
    this.dayNightCycle = 0;
  }
  
  async initialize(scene, physics) {
    this.scene = scene;
    this.physics = physics;
    
    await this.createTerrain();
    this.createEnvironment();
    this.createSpawnPoints();
    
    console.log("World initialized");
  }
  
  async createTerrain() {
    // Create ground plane
    const groundGeometry = new THREE.PlaneGeometry(200, 200);
    const groundMaterial = new THREE.MeshLambertMaterial({ 
      color: 0x3a5f3a,
      side: THREE.DoubleSide
    });
    
    this.terrain = new THREE.Mesh(groundGeometry, groundMaterial);
    this.terrain.rotation.x = -Math.PI / 2;
    this.terrain.receiveShadow = true;
    this.scene.add(this.terrain);
    
    // Add physics body for ground
    if (this.physics) {
      this.physics.createGroundBody();
    }
    
    // Create some hills and valleys
    this.createHills();
  }
  
  createHills() {
    // Simple heightmap-based terrain
    const segments = 50;
    const geometry = new THREE.PlaneGeometry(200, 200, segments, segments);
    const material = new THREE.MeshLambertMaterial({ 
      color: 0x3a5f3a,
      wireframe: false
    });
    
    // Modify vertices to create hills
    const vertices = geometry.attributes.position.array;
    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i];
      const z = vertices[i + 2];
      
      // Create multiple hills
      let height = 0;
      height += Math.sin(x * 0.02) * 5;
      height += Math.sin(z * 0.03) * 3;
      height += Math.sin(x * 0.01 + z * 0.01) * 2;
      
      vertices[i + 1] = height;
    }
    
    geometry.attributes.position.needsUpdate = true;
    geometry.computeVertexNormals();
    
    const terrain = new THREE.Mesh(geometry, material);
    terrain.rotation.x = -Math.PI / 2;
    terrain.receiveShadow = true;
    this.scene.add(terrain);
  }
  
  createEnvironment() {
    // Add trees
    this.createTrees();
    
    // Add rocks
    this.createRocks();
    
    // Add water
    this.createWater();
    
    // Add skybox
    this.createSkybox();
  }
  
  createTrees() {
    const treeCount = 20;
    
    for (let i = 0; i < treeCount; i++) {
      const tree = this.createTree();
      
      // Random position
      const x = (Math.random() - 0.5) * 180;
      const z = (Math.random() - 0.5) * 180;
      const y = this.getTerrainHeight(x, z);
      
      tree.position.set(x, y, z);
      tree.rotation.y = Math.random() * Math.PI * 2;
      
      this.scene.add(tree);
      this.objects.push(tree);
    }
  }
  
  createTree() {
    const treeGroup = new THREE.Group();
    
    // Trunk
    const trunkGeometry = new THREE.CylinderGeometry(0.3, 0.5, 3);
    const trunkMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.y = 1.5;
    trunk.castShadow = true;
    treeGroup.add(trunk);
    
    // Leaves
    const leavesGeometry = new THREE.SphereGeometry(2, 8, 6);
    const leavesMaterial = new THREE.MeshLambertMaterial({ color: 0x228B22 });
    const leaves = new THREE.Mesh(leavesGeometry, leavesMaterial);
    leaves.position.y = 4;
    leaves.castShadow = true;
    treeGroup.add(leaves);
    
    return treeGroup;
  }
  
  createRocks() {
    const rockCount = 15;
    
    for (let i = 0; i < rockCount; i++) {
      const rock = this.createRock();
      
      const x = (Math.random() - 0.5) * 180;
      const z = (Math.random() - 0.5) * 180;
      const y = this.getTerrainHeight(x, z);
      
      rock.position.set(x, y, z);
      rock.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );
      
      this.scene.add(rock);
      this.objects.push(rock);
    }
  }
  
  createRock() {
    const geometry = new THREE.DodecahedronGeometry(0.5 + Math.random() * 0.5);
    const material = new THREE.MeshLambertMaterial({ color: 0x696969 });
    const rock = new THREE.Mesh(geometry, material);
    rock.castShadow = true;
    return rock;
  }
  
  createWater() {
    const waterGeometry = new THREE.PlaneGeometry(100, 100);
    const waterMaterial = new THREE.MeshLambertMaterial({ 
      color: 0x006994,
      transparent: true,
      opacity: 0.6
    });
    
    const water = new THREE.Mesh(waterGeometry, waterMaterial);
    water.rotation.x = -Math.PI / 2;
    water.position.y = -0.5;
    this.scene.add(water);
  }
  
  createSkybox() {
    // Simple skybox using a large sphere
    const skyGeometry = new THREE.SphereGeometry(500, 32, 32);
    const skyMaterial = new THREE.MeshBasicMaterial({ 
      color: 0x87CEEB,
      side: THREE.BackSide
    });
    
    const skybox = new THREE.Mesh(skyGeometry, skyMaterial);
    this.scene.add(skybox);
  }
  
  getTerrainHeight(x, z) {
    // Simple height calculation based on the hill function
    let height = 0;
    height += Math.sin(x * 0.02) * 5;
    height += Math.sin(z * 0.03) * 3;
    height += Math.sin(x * 0.01 + z * 0.01) * 2;
    return height;
  }
  
  createSpawnPoints() {
    // Create spawn points around the map
    const spawnPositions = [
      { x: 0, z: 0 },
      { x: 50, z: 50 },
      { x: -50, z: -50 },
      { x: 50, z: -50 },
      { x: -50, z: 50 }
    ];
    
    spawnPositions.forEach(pos => {
      const y = this.getTerrainHeight(pos.x, pos.z);
      this.spawnPoints.push(new THREE.Vector3(pos.x, y + 1, pos.z));
    });
  }
  
  getRandomSpawnPoint() {
    if (this.spawnPoints.length === 0) {
      return new THREE.Vector3(0, 5, 0);
    }
    
    const randomIndex = Math.floor(Math.random() * this.spawnPoints.length);
    return this.spawnPoints[randomIndex].clone();
  }
  
  update(deltaTime) {
    // Update day/night cycle
    this.dayNightCycle += deltaTime * 0.1;
    if (this.dayNightCycle > Math.PI * 2) {
      this.dayNightCycle = 0;
    }
    
    // Update water animation
    this.updateWater();
  }
  
  updateWater() {
    // Simple water wave effect
    this.objects.forEach(obj => {
      if (obj.material && obj.material.color.getHex() === 0x006994) {
        // This is water
        obj.material.opacity = 0.6 + Math.sin(Date.now() * 0.001) * 0.1;
      }
    });
  }
  
  destroy() {
    // Remove all objects from scene
    this.objects.forEach(obj => {
      if (obj.parent) {
        obj.parent.remove(obj);
      }
    });
    
    if (this.terrain && this.terrain.parent) {
      this.terrain.parent.remove(this.terrain);
    }
    
    this.objects = [];
  }
}
