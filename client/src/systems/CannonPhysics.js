import * as CANNON from "cannon-es";

export class CannonPhysics {
  constructor() {
    this.world = null;
    this.bodies = new Map();
    this.materials = new Map();
    this.contactMaterials = new Map();
  }
  
  initialize() {
    // Create physics world
    this.world = new CANNON.World({
      gravity: new CANNON.Vec3(0, -9.82, 0)
    });
    
    // Set solver iterations
    this.world.solver.iterations = 10;
    this.world.defaultContactMaterial.friction = 0.3;
    
    // Create materials
    this.createMaterials();
    
    console.log("Physics system initialized");
  }
  
  createMaterials() {
    // Ground material
    const groundMaterial = new CANNON.Material("ground");
    this.materials.set("ground", groundMaterial);
    
    // Player material
    const playerMaterial = new CANNON.Material("player");
    this.materials.set("player", playerMaterial);
    
    // Create contact materials
    const groundPlayerContact = new CANNON.ContactMaterial(
      groundMaterial,
      playerMaterial,
      {
        friction: 0.3,
        restitution: 0.0
      }
    );
    
    this.world.addContactMaterial(groundPlayerContact);
    this.contactMaterials.set("groundPlayer", groundPlayerContact);
  }
  
  createGroundBody() {
    const groundShape = new CANNON.Plane();
    const groundBody = new CANNON.Body({
      mass: 0,
      material: this.materials.get("ground")
    });
    
    groundBody.addShape(groundShape);
    groundBody.quaternion.setFromAxisAngle(
      new CANNON.Vec3(1, 0, 0),
      -Math.PI / 2
    );
    
    this.world.addBody(groundBody);
    this.bodies.set("ground", groundBody);
    
    return groundBody;
  }
  
  createPlayerBody(position) {
    const playerShape = new CANNON.Capsule(0.5, 1.5, 4, 8);
    const playerBody = new CANNON.Body({
      mass: 70,
      material: this.materials.get("player"),
      position: new CANNON.Vec3(position.x, position.y, position.z)
    });
    
    playerBody.addShape(playerShape);
    playerBody.linearDamping = 0.9;
    playerBody.angularDamping = 0.9;
    
    this.world.addBody(playerBody);
    this.bodies.set("player", playerBody);
    
    return playerBody;
  }
  
  update(deltaTime) {
    if (this.world) {
      this.world.step(1 / 60, deltaTime, 3);
    }
  }
  
  getBody(id) {
    return this.bodies.get(id);
  }
  
  removeBody(id) {
    const body = this.bodies.get(id);
    if (body) {
      this.world.removeBody(body);
      this.bodies.delete(id);
    }
  }
  
  destroy() {
    if (this.world) {
      this.bodies.forEach(body => {
        this.world.removeBody(body);
      });
      this.bodies.clear();
      this.world = null;
    }
  }
}
