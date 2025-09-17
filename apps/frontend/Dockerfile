FROM node:18-alpine

WORKDIR /app

COPY package.json package-lock.json* ./

RUN npm install

COPY . .

EXPOSE ${FRONTEND_PORT:-3000}

CMD ["npm", "run", "build"]
