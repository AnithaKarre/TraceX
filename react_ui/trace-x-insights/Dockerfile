# build stage
FROM node:lts AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm install
COPY . .
RUN npm run build

# production stage
FROM nginx:alpine

# Copy build output to Nginx html directory
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom Nginx config to listen on port 8080
# Create a file named default.conf alongside your Dockerfile:
# server {
#   listen 8080;
#   server_name  localhost;
#   root   /usr/share/nginx/html;
#   index  index.html index.htm;
#   location / {
#     try_files $uri $uri/ =404;
#   }
# }
COPY default.conf /etc/nginx/conf.d/default.conf

EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
