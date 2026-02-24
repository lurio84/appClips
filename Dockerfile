FROM node:20-alpine AS base
# Instalar FFmpeg para el procesamiento de clips
RUN apk add --no-cache ffmpeg

FROM base AS builder
WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma/
RUN npm ci
COPY . .
RUN npm run build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma
# Prisma necesita openssl
RUN apk add --no-cache openssl

EXPOSE 3000
ENV PORT=3000
CMD ["node", "server.js"]
