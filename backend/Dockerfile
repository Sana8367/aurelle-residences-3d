FROM oven/bun:1.2-alpine

WORKDIR /app

COPY package.json bun.lock* ./
RUN bun install --production

COPY tsconfig.json ./
COPY src ./src

EXPOSE 4000

CMD ["bun", "run", "src/index.ts"]
