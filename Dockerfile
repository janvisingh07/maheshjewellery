FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json server.js database.js store.js backup.js ./
COPY public ./public
RUN mkdir /data && chown node:node /data
ENV HOST=0.0.0.0 PORT=3002 DATA_DIR=/data
USER node
EXPOSE 3002
CMD ["node","server.js"]
