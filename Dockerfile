FROM node:24-slim
WORKDIR /app
COPY package*.json ./
RUN NODE_ENV=development npm ci --include=dev
COPY . .
RUN npm run build
ENV NODE_ENV=production
EXPOSE 3001
CMD ["node", "server/index.mjs"]
