# CTG At Risk Tracker

A web application for monitoring and displaying an organized scoreboard of at-risk players in Crypto The Game, with a focus on the Aqua tribe. The application provides a comprehensive and structured view of player statuses, highlighting those who are currently at risk of elimination, and showing an organized scoreboard of player standings.

## Features

- Real-time player data from Crypto The Game
- Tracking of players who should be at risk
- Visualization of player status (at risk, safe, eliminated, moved to resurrection)
- Mobile-friendly UI with dark mode support
- Raw data viewer for debugging

## Docker Environments

This project includes Docker configurations for both development and production environments.

### Prerequisites

- Docker and Docker Compose installed on your system
- Git (to clone this repository)

### Using the Environment Script

We provide a convenient script to manage Docker environments:

```bash
# Make the script executable (first time only)
chmod +x run.sh

# Start development environment (default)
./run.sh dev up
# or simply
./run.sh

# Start production environment
./run.sh prod up

# Stop development environment
./run.sh dev down

# Stop production environment
./run.sh prod down

# View logs for development environment
./run.sh dev logs

# View logs for production environment
./run.sh prod logs

# Rebuild development environment
./run.sh dev build

# Rebuild production environment
./run.sh prod build
```

### Manual Docker Compose Commands

If you prefer not to use the script, you can use Docker Compose directly:

```bash
# Development environment
docker-compose up -d
docker-compose down
docker-compose logs -f

# Production environment
docker-compose -f docker-compose.production.yml up -d
docker-compose -f docker-compose.production.yml down
docker-compose -f docker-compose.production.yml logs -f
```

## Development vs Production

### Development Environment

- Hot-reloading enabled
- Source code is mounted into the container
- Changes to code are reflected immediately
- Better for active development

### Production Environment

- Optimized build size
- Better performance
- Static assets are pre-built and optimized
- Use this for deployment or testing production builds

## Environment Variables

Environment variables are defined in the Docker Compose files. You can modify them as needed:

- `NODE_ENV`: Development or production mode
- `NEXT_PUBLIC_API_URL`: The API URL for Crypto The Game
- `PORT`: The port the application listens on (default: 3000)
- `HOSTNAME`: The hostname to bind to (default: 0.0.0.0)

## Accessing the Application

Once running, the application is available at:

- https://ctg-atrisk.andrewmohawk.xyz

## Technology Stack

- **Next.js**: React framework for server-rendered applications
- **TypeScript**: For type safety and better developer experience
- **Tailwind CSS**: For styling
- **Server-side API Proxy**: To avoid CORS issues when fetching game data

## Local Development

1. Clone the repository
2. Install dependencies:
   ```
   npm install
   ```
3. Start the development server:
   ```
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Production Deployment with Docker

This project is configured to be deployed using Docker and Traefik as a reverse proxy.

### Prerequisites

- Docker and Docker Compose installed
- Traefik v3 set up as a reverse proxy with SSL support

### Deployment Steps

1. Clone this repository
2. Ensure Traefik is running with the `traefik-v3-public` network created
3. Run the deployment script:
   ```
   ./deploy.sh
   ```
   
The application will be available at https://ctg-atrisk.andrewmohawk.xyz

### Manual Deployment

If you prefer to deploy manually:

1. Build the Docker image:
   ```
   docker-compose build
   ```

2. Start the container:
   ```
   docker-compose up -d
   ```

### Configuration

You can modify the domain name by updating the `HOST` values in the `docker-compose.yml` file.

## API Integration

The application connects to the Crypto The Game API to fetch player data:
- Players who are at risk in the current voting
- Detailed player information including usernames and profile images
- Tribe information and voting progress

## Special Conditions

The application tracks specific player conditions:
- Players who should be at risk but aren't (potential rogue votes)
- Protected players who somehow ended up at risk
- Updates in near real-time to reflect changes in voting

## License

MIT 