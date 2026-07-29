FROM node:20-alpine

WORKDIR /app

# Copy package files first for docker layer caching
COPY package*.json ./

# Install npm dependencies using layer cache
RUN npm ci || npm install

# Copy source files
COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "3000"]
