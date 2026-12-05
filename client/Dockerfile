FROM node:22-bookworm-slim AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-bookworm-slim AS builder
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY package.json package-lock.json ./
COPY . .

ARG NEXT_PUBLIC_BASE_URL=http://localhost:5001/api
ARG NEXT_PUBLIC_SOCKET_URL=http://localhost:5001
ARG NEXT_PUBLIC_STUN_URL=stun:stun.l.google.com:19302
ARG NEXT_PUBLIC_TURN_URL_1
ARG NEXT_PUBLIC_TURN_USERNAME_1
ARG NEXT_PUBLIC_TURN_CREDENTIAL_1
ARG NEXT_PUBLIC_TURN_URL_2
ARG NEXT_PUBLIC_TURN_USERNAME_2
ARG NEXT_PUBLIC_TURN_CREDENTIAL_2
ARG NEXT_PUBLIC_FLASK_API_URL
ARG NEXT_PUBLIC_JWT_SECRET=local-only-change-me

ENV NEXT_PUBLIC_BASE_URL=$NEXT_PUBLIC_BASE_URL \
    NEXT_PUBLIC_SOCKET_URL=$NEXT_PUBLIC_SOCKET_URL \
    NEXT_PUBLIC_STUN_URL=$NEXT_PUBLIC_STUN_URL \
    NEXT_PUBLIC_TURN_URL_1=$NEXT_PUBLIC_TURN_URL_1 \
    NEXT_PUBLIC_TURN_USERNAME_1=$NEXT_PUBLIC_TURN_USERNAME_1 \
    NEXT_PUBLIC_TURN_CREDENTIAL_1=$NEXT_PUBLIC_TURN_CREDENTIAL_1 \
    NEXT_PUBLIC_TURN_URL_2=$NEXT_PUBLIC_TURN_URL_2 \
    NEXT_PUBLIC_TURN_USERNAME_2=$NEXT_PUBLIC_TURN_USERNAME_2 \
    NEXT_PUBLIC_TURN_CREDENTIAL_2=$NEXT_PUBLIC_TURN_CREDENTIAL_2 \
    NEXT_PUBLIC_FLASK_API_URL=$NEXT_PUBLIC_FLASK_API_URL \
    NEXT_PUBLIC_JWT_SECRET=$NEXT_PUBLIC_JWT_SECRET

RUN npm run build

FROM node:22-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=builder --chown=node:node /app/.next ./.next
COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/next.config.ts ./next.config.ts
USER node
EXPOSE 3000
CMD ["npm", "run", "start", "--", "--hostname", "0.0.0.0"]
