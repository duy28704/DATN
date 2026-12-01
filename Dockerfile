# Stage 1: Build React assets
FROM node:20-alpine AS build
WORKDIR /app

# Copy dependency configs and install
COPY package*.json ./
RUN npm install

# Copy source files
COPY . .

# Set environment arguments during build (written to .env.production.local to override .env)
ARG VITE_API_URL=""
ARG VITE_CLOUDFLARE_TURNSTILE_SITE_KEY="0x4AAAAAADwNsSvJ_osyapea"
RUN printf "VITE_API_URL=%s\nVITE_CLOUDFLARE_TURNSTILE_SITE_KEY=%s\n" "$VITE_API_URL" "$VITE_CLOUDFLARE_TURNSTILE_SITE_KEY" > .env.production.local && npm run build

# Stage 2: Host via Nginx
FROM nginx:1.25-alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
