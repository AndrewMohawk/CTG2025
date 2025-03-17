# CTG Breakout - Setup Guide

## Local Development

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. The application will be available at http://localhost:3000

## Docker Setup

1. Build and start using docker-compose:
```bash
docker-compose up -d
```

2. The application will be available at https://ctg-breakout.andrewmohawk.xyz if properly configured with Traefik.

## Troubleshooting

If you encounter missing module errors:

1. Try removing node_modules and reinstalling:
```bash
rm -rf node_modules
npm install
```

2. Ensure all dependencies are correctly installed:
```bash
npm list ejs
```

3. For Docker issues, try rebuilding the image:
```bash
docker-compose down
docker-compose up -d --build
``` 