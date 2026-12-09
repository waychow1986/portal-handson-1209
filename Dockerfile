FROM node:22-alpine
WORKDIR /app
COPY src ./src
COPY public ./public
ENV NODE_ENV=production PORT=8080
USER 10001
EXPOSE 8080
CMD ["node", "src/server.js"]
