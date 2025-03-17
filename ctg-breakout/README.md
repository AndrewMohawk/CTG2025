# CTG Breakout Scoreboard

A web application to track and display comprehensive scoreboard data for the Breakout game in Crypto The Game (CTG). This dashboard shows total scores, average scores for all players, active player counts, and identifies players who have achieved the maximum possible score, providing a complete statistical overview of the game's competitive landscape.

## Features

- View average scores by tribe
- View detailed player rankings within each tribe
- Auto-refresh data every 5 minutes
- Manual refresh option

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ctg-breakout
```

2. Install dependencies:
```bash
npm install
```

3. Start the application:
```bash
npm start
```

The application will be available at [http://localhost:3000](http://localhost:3000).

## Development

For development with auto-restart:
```bash
npm run dev
```

## API

The application fetches data from the CTG Breakout API and processes it to display:
- Average scores by tribe
- Individual player scores within tribes

## License

This project is licensed under the ISC License. 