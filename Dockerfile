FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

RUN cd admin && npm install && npm run build && rm -rf node_modules

EXPOSE 3000

ENV NODE_ENV=production

CMD ["node", "app.js"]