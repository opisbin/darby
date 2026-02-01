# Bug Shooter Game

A fun web-based shooting game built with React where you control a character at the bottom of the screen to shoot bugs falling from above.

## Features

- Move left/right with Arrow Keys or A/D
- Shoot bullets with Spacebar or mouse click
- Score tracking with high score saved locally
- Lives system
- Particle effects
- Animated starfield background
- Game over screen with restart option

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm start
```

3. Open [http://localhost:3000](http://localhost:3000) to play the game in your browser.

## Game Controls

- **Move Left**: Arrow Left or A
- **Move Right**: Arrow Right or D
- **Shoot**: Spacebar or Click on canvas

## Customization

You can easily replace the placeholder graphics with your own images:

- Player image: Modify the `drawPlayer` function in `src/components/Game.js`
- Bug image: Modify the `drawBugs` function in `src/components/Game.js`

Enjoy the game!
