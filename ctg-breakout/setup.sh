#!/bin/bash

echo "Setting up CTG Breakout..."

# Clean installation
echo "Removing node_modules if exists..."
rm -rf node_modules

# Install dependencies
echo "Installing dependencies..."
npm install

# Check if ejs is properly installed
echo "Verifying EJS installation..."
npm list ejs

echo "Setup complete! Run 'npm run dev' to start the development server." 