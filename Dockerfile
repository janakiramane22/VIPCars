FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG VITE_APP_NAME="VIP CARS"
ARG VITE_APP_ENV=production
ARG VITE_API_BASE_URL=""
ARG VITE_DATA_SOURCE=static
ARG VITE_DEMO_MECHANIC_VERIFIED=false

ENV VITE_APP_NAME=${VITE_APP_NAME} \
    VITE_APP_ENV=${VITE_APP_ENV} \
    VITE_API_BASE_URL=${VITE_API_BASE_URL} \
    VITE_DATA_SOURCE=${VITE_DATA_SOURCE} \
    VITE_DEMO_MECHANIC_VERIFIED=${VITE_DEMO_MECHANIC_VERIFIED}

RUN npm run build

FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
