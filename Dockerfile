FROM node:24-alpine
WORKDIR /app
COPY server.mjs sheets.mjs bridge.mjs ./
COPY ["分享會完整原始碼-v25/event-portal/receipt.js", "./分享會完整原始碼-v25/event-portal/receipt.js"]
COPY ["分享會完整原始碼-v25/event-portal/index.html", "./分享會完整原始碼-v25/event-portal/index.html"]
USER node
ENV PORT=3000
EXPOSE 3000
CMD ["node", "server.mjs"]
