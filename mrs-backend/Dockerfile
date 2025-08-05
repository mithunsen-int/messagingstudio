FROM node:18.16.0-alpine as base

## following lines are for installing ffmpeg. let's do this here so it's cached
RUN apk update
RUN apk add
RUN apk add --no-cache ffmpeg
RUN apk add --update \
    bash \
    lcms2-dev \
    libpng-dev \
    gcc \
    g++ \
    make \
    autoconf \
    automake \
    nasm \
  && rm -rf /var/cache/apk/*

WORKDIR /usr/src/app

#https://github.com/pnpm/pnpm/issues/4495
ENV PNPM_HOME="/root/.local/share/pnpm"
ENV PATH="${PATH}:${PNPM_HOME}"

RUN npm install -g pnpm

# RUN pnpm install -g nodemon

COPY ./package*.json ./

RUN pnpm install

COPY . .

EXPOSE 3000

RUN pnpm build

CMD [ "pnpm dev start" ]