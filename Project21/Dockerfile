FROM node:18-alpine

WORKDIR /app

COPY package.json ./

RUN npm install --production

COPY . .

RUN mkdir -p server/data

EXPOSE 3000

CMD ["node", "server/app.js"]
