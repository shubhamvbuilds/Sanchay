FROM node:20-alpine
# Prisma's query engine needs OpenSSL on Alpine.
RUN apk add --no-cache openssl && npm install -g pnpm@9.15.4
WORKDIR /app

# Skip the husky git hook installer (no .git in the image).
ENV HUSKY=0

# Workspace manifests first so the dependency layer caches.
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/api/package.json ./apps/api/
COPY packages/config/package.json ./packages/config/
COPY packages/db/package.json ./packages/db/
COPY packages/types/package.json ./packages/types/
COPY packages/validators/package.json ./packages/validators/
RUN pnpm install --frozen-lockfile --filter @sanchay/api...

COPY packages ./packages
COPY apps/api ./apps/api

# Generate the Prisma client, then bundle the API (workspace packages are
# inlined by tsup, so Node never has to load their TypeScript source).
RUN pnpm --filter @sanchay/db db:generate && pnpm --filter @sanchay/api build

ENV NODE_ENV=production
EXPOSE 3001

# Apply pending migrations, then start. The prisma CLI stays installed for this.
CMD ["sh", "-c", "pnpm --filter @sanchay/db db:migrate && node apps/api/dist/index.js"]
