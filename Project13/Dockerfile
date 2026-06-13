FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production=false

COPY . .

RUN npm run init:db
RUN npm run build:signaling
RUN npm run build

EXPOSE 3000 3001

CMD ["npm", "run", "start"]
