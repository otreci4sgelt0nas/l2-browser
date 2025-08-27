# Lineage 2 Browser

A simplified browser-based port of Lineage 2 MMORPG built with modern web technologies.

## Features

- **3D Graphics**: Built with Three.js for immersive 3D gameplay
- **Multiplayer**: Real-time multiplayer using Socket.IO
- **Physics**: Realistic physics simulation with Cannon.js
- **Modern UI**: Clean, responsive interface built with Vue.js
- **Real-time Combat**: Turn-based combat system
- **Inventory System**: Item management and equipment
- **Chat System**: In-game communication
- **Party System**: Group formation and management
- **Guild System**: Clan organization (planned)

## Technology Stack

- **Frontend**: Vue.js 3, Three.js, Cannon.js
- **Backend**: Node.js, Express, Socket.IO
- **Build Tool**: Vite
- **Physics**: Cannon.js
- **Styling**: CSS3 with modern design principles

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd lineage2-browser
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

This will start both the backend server (port 5000) and frontend client (port 3000).

### Production Build

```bash
npm run build
npm start
```

## Game Controls

- **WASD**: Move character
- **Mouse**: Look around
- **Space**: Jump
- **E**: Interact with objects/NPCs
- **I**: Open inventory
- **C**: Open character panel
- **Enter**: Open chat

## Game Features

### Character System
- Level progression
- Experience points
- Health and mana management
- Skill trees (planned)

### Combat System
- Real-time combat
- Multiple weapon types
- Magic spells
- Critical hits and damage calculation

### World
- Procedurally generated terrain
- Dynamic day/night cycle
- Weather effects (planned)
- Multiple zones and dungeons (planned)

### Social Features
- Global and local chat
- Party system
- Guild system
- Trading between players

## Project Structure

```
lineage2-browser/
├── client/                 # Frontend application
│   ├── src/
│   │   ├── components/    # Vue components
│   │   ├── systems/       # Game systems
│   │   ├── App.vue        # Main application
│   │   └── main.js        # Entry point
│   ├── public/            # Static assets
│   └── index.html         # HTML template
├── server/                 # Backend server
│   └── index.js           # Server entry point
├── package.json            # Dependencies and scripts
└── README.md              # This file
```

## Development

### Adding New Features

1. **Game Systems**: Add new systems in `client/src/systems/`
2. **Components**: Create Vue components in `client/src/components/`
3. **Server Logic**: Extend server functionality in `server/index.js`

### Code Style

- Use ES6+ features
- Follow Vue.js best practices
- Maintain consistent naming conventions
- Add JSDoc comments for complex functions

## Performance Considerations

- Implement object pooling for frequently created/destroyed objects
- Use Level of Detail (LOD) for distant objects
- Implement frustum culling
- Optimize network updates (only send changed data)

## Security

- Validate all client inputs on the server
- Implement rate limiting for chat and actions
- Use secure WebSocket connections in production
- Sanitize user-generated content

## Deployment

### Environment Variables

- `PORT`: Server port (default: 5000)
- `NODE_ENV`: Environment (development/production)

### Production Checklist

- [ ] Set NODE_ENV to production
- [ ] Configure proper CORS settings
- [ ] Set up SSL certificates
- [ ] Configure reverse proxy (nginx)
- [ ] Set up monitoring and logging

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Inspired by Lineage 2 by NCsoft
- Built with Three.js, Cannon.js, and Vue.js
- Community contributions welcome!

## Roadmap

### Phase 1 (Current)
- [x] Basic 3D world
- [x] Player movement and controls
- [x] Multiplayer foundation
- [x] Basic combat system

### Phase 2
- [ ] Advanced combat mechanics
- [ ] Skill system
- [ ] Quest system
- [ ] NPCs and monsters

### Phase 3
- [ ] Guild system
- [ ] Trading system
- [ ] Advanced world generation
- [ ] Mobile optimization

### Phase 4
- [ ] PvP arenas
- [ ] Raid dungeons
- [ ] Crafting system
- [ ] Economy system

---

**Note**: This is a simplified educational project and is not affiliated with NCsoft or Lineage 2.

