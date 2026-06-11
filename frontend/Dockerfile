# Stage 1 - Build React app
FROM node:20 AS build
WORKDIR /app

ARG VITE_MODE=production

# Install build dependencies for native modules
RUN apt-get update && apt-get install -y python3 make g++ && rm -rf /var/lib/apt/lists/*

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --legacy-peer-deps

# Install platform-specific binaries
RUN npm install @rollup/rollup-linux-x64-gnu @swc/core-linux-x64-gnu --save-dev

COPY . .

# Force rebuild of native modules
RUN npm rebuild @swc/core

RUN npx vite build --mode $VITE_MODE

# Stage 2 - Serve with Nginx
FROM nginx:alpine

# Copy React build
COPY --from=build /app/dist /usr/share/nginx/html

# Copy custom Nginx config (overwrites default)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
