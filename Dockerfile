FROM node:24-alpine
WORKDIR /app
COPY server.mjs sheets.mjs bridge.mjs database.mjs ./
COPY viewer/index.html ./viewer/
COPY ["分享會完整原始碼-v25/event-portal/receipt.js", "./分享會完整原始碼-v25/event-portal/receipt.js"]
COPY ["分享會完整原始碼-v25/event-portal/index.html", "./分享會完整原始碼-v25/event-portal/index.html"]
USER node
ENV PORT=3000
ENV WORKSHOP_SUPABASE_PROJECT=xwpwqsktyrrilaazhevq
ENV WORKSHOP_SCRIPT_ID=AKfycbypX7BpZ0YKz7c9KS6u-nqME_aLRQvYqXkD8hjarYaAwNMQlnl6hpOKhhyReLs7dJ_l
EXPOSE 3000
CMD ["node", "server.mjs"]
