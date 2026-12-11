FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy source code
COPY . .

# Build the Next.js app
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Install only production dependencies.
# --ignore-scripts avoids the patch-package postinstall, which is a devDependency.
COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts
# Keep the patch-package-patched player from the build stage.
COPY --from=builder /app/node_modules/strataplayer ./node_modules/strataplayer

# Copy built app from builder
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.ts ./next.config.ts
COPY --from=builder /app/tsconfig.json ./tsconfig.json
# Loaded at runtime by the source-pack scraper (not bundled by webpack).
COPY --from=builder /app/src/server/source-pack ./src/server/source-pack

# Expose port
EXPOSE 3038

# Start the app
CMD ["npm", "start"]
