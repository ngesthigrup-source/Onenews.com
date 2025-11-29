# Use official Node.js runtime as base image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package.json files
COPY package.json ./
COPY backend/package.json ./backend/

# Install dependencies
RUN npm install --prefix backend

# Copy entire project
COPY . .

# Expose port
EXPOSE 5000

# Set environment
ENV NODE_ENV=production

# Start backend server
CMD ["node", "backend/server.js"]
