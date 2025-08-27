export class InputManager {
  constructor() {
    this.keys = {};
    this.mouse = {
      x: 0,
      y: 0,
      movementX: 0,
      movementY: 0,
      isLocked: false
    };
    this.bindings = {};
  }
  
  initialize() {
    this.setupEventListeners();
    this.setupPointerLock();
  }
  
  setupEventListeners() {
    // Keyboard events
    document.addEventListener("keydown", this.onKeyDown.bind(this));
    document.addEventListener("keyup", this.onKeyUp.bind(this));
    
    // Mouse events
    document.addEventListener("mousemove", this.onMouseMove.bind(this));
    document.addEventListener("click", this.onClick.bind(this));
    
    // Prevent context menu
    document.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  
  setupPointerLock() {
    const gameContainer = document.getElementById("game-container");
    
    if (gameContainer) {
      gameContainer.addEventListener("click", () => {
        if (!this.mouse.isLocked) {
          gameContainer.requestPointerLock();
        }
      });
      
      document.addEventListener("pointerlockchange", () => {
        this.mouse.isLocked = document.pointerLockElement !== null;
      });
    }
  }
  
  onKeyDown(event) {
    this.keys[event.code] = true;
    
    // Prevent default for game keys
    const gameKeys = ["KeyW", "KeyA", "KeyS", "KeyD", "Space", "KeyE", "KeyQ", "KeyR"];
    if (gameKeys.includes(event.code)) {
      event.preventDefault();
    }
  }
  
  onKeyUp(event) {
    this.keys[event.code] = false;
  }
  
  onMouseMove(event) {
    if (this.mouse.isLocked) {
      this.mouse.movementX = event.movementX;
      this.mouse.movementY = event.movementY;
    } else {
      this.mouse.x = event.clientX;
      this.mouse.y = event.clientY;
      this.mouse.movementX = 0;
      this.mouse.movementY = 0;
    }
  }
  
  onClick(event) {
    // Handle click events
  }
  
  isKeyPressed(keyCode) {
    return this.keys[keyCode] || false;
  }
  
  isAnyKeyPressed() {
    return Object.values(this.keys).some(pressed => pressed);
  }
  
  getMovementVector() {
    const movement = { x: 0, z: 0 };
    
    if (this.keys["KeyW"]) movement.z -= 1;
    if (this.keys["KeyS"]) movement.z += 1;
    if (this.keys["KeyA"]) movement.x -= 1;
    if (this.keys["KeyD"]) movement.x += 1;
    
    // Normalize diagonal movement
    if (movement.x !== 0 && movement.z !== 0) {
      const length = Math.sqrt(movement.x * movement.x + movement.z * movement.z);
      movement.x /= length;
      movement.z /= length;
    }
    
    return movement;
  }
  
  bindAction(keyCode, action) {
    this.bindings[keyCode] = action;
  }
  
  executeBindings() {
    Object.entries(this.bindings).forEach(([keyCode, action]) => {
      if (this.keys[keyCode]) {
        action();
      }
    });
  }
  
  destroy() {
    // Remove event listeners
    document.removeEventListener("keydown", this.onKeyDown);
    document.removeEventListener("keyup", this.onKeyUp);
    document.removeEventListener("mousemove", this.onMouseMove);
    document.removeEventListener("click", this.onClick);
  }
}
