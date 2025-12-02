# Stage 1: Build the frontend
FROM node:22-alpine AS builder

# Enable pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

# Copy dependency definitions
COPY package.json pnpm-lock.yaml ./

# Install dependencies (including devDependencies for building)
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build the Vite app (outputs to /app/dist)
RUN pnpm run build

# Stage 2: Production Server
FROM node:22-alpine AS runner

# Install Perl (required for texcount.pl)
RUN apk add --no-cache perl

# Enable pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

# Copy dependency definitions
COPY package.json pnpm-lock.yaml ./

# Install only production dependencies
RUN pnpm install --prod --frozen-lockfile

# Copy backend files
COPY server.js texcount.pl ./

# Copy built frontend assets from builder stage
COPY --from=builder /app/dist ./dist

# Environment variables
ENV NODE_ENV=production
ENV PORT=3001
ENV MAX_POST_SIZE=5mb

EXPOSE 3001

CMD ["node", "server.js"]
