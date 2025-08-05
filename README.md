# MobucksRMSTudio

MobucksRMSTudio is a tool to help you create and test your RCS messages, without having to write any code.
It sports 3 main features:

- A visual editor to create your messages and connect them in complex flows
- A simulator to test your messages
- A code generator to export your messages to code

## Stack

MobucksRMSTudio is a web application composed of two parts:

- A frontend written in React
- A backend written in NodeJS

In both cases, the code is written in Typescript.

The backend uses these two database systems:

- MongoDB
- Redis

MongoDB is used to store the messages and the users, while Redis is used to store the sessions.

## Concepts

The Studio is structured with flexibility and reusability in mind.
Each design is composed by:

- Design: A group of flows and edges.
- Flows: A group of messages that can be connected to other flows
- Edges: A connection between two flows
- Messages: The content of one message

### Design

A design is composed by a group of flows and edges. The design also contains additional fields related to the whole experience. Ideally, a design maps to a complete chatbot experience. It is called `design` and not `chatbot` because a design is potentially a draft (unpublished or unfinished) bot experience.

### Flows

Charactersitics:

- A flow is a group of messages. By default, a flow is composed by only one message. This limitation is enforced in the backend and frontend as of now. This may change in the future. If in the future the need to add multiple messages to the same flow arises, the backend and frontend will need to be updated to support this, but the database structure won't have to change
- A flow can have incoming and outgoing connections
- A flow has a name. The flow name is displayed in the visual editor

### Edges

Edges represent a connection between two flows. A connection

## Running the studio locally

It is recommended to run your studio locally while developing.

### Setting up your local variables

You will need to add a `.env` file to inside the `mrs-backend` subfolder. Check out the `.env.example` file for the required variables. For image upload to the Google Cloud, you will also need a service account file. They are usually called something like `otmgcloud-a4c3f3f3f3f3.json`. You can get one by asking the Mobucks team.

### Running locally with Docker

To run the code locally with Docker, you will need to have NodeJS 14+ and Docker installed on your machine.

To run docker, bash into the repo root and run:

```bash

docker-compose -f local.yml up

```

This will launch and expose MongoDB and Redis on your local machine.

To run the backend, first make sure you have the right version of NodeJS installed. Open another terminal window. If you are using nvm, you can move into the backend folder and use nvm to install the right version of NodeJS:

```bash
cd mrs-backend
nvm use
```

Now install the dependencies. The studios use pnpm as a package manager, so you will need to install it first:

```bash
npm install -g pnpm
```

Then install the dependencies:

```bash
pnpm install
```

Then you can launch the backend in dev mode by running:

````bash

Then you can launch the backend in dev mode by running:

```bash
npm run dev
````

If everything is ok, you should see an hello message in your browser if you visit `http://localhost:3000`

To run the frontend, open another terminal window and move into the frontend folder and use nvm here as well:

```bash
cd mrs-frontend
nvm use
```

Now install the dependencies:

```bash
pnpm install
```

You can now launch the frontend in dev mode like so:

```bash
pnpm run dev
```

Now if you visit `http://localhost:5173` you should see the frontend login page.

### Installing Chromium on a Mac

Chromium on Mac requires some additional steps: https://linguinecode.com/post/how-to-fix-m1-mac-puppeteer-chromium-arm64-bug

### Running locally without Docker

If you don't want to use Docker, you can install both MongoDB and Redis locally on your machine. As long as they are running, the backend will be able to connect to them. You can tweak the connection settings in the backend `.env` file.

## Production deployment

You will need:

- Redis
- MongoDB
- A Google Cloud Storage bucket
- For the frontend: A way to build and serve the static frontend files (see later chapters)
- For the backend: You can use the production.yml compose file into an instance with docker

(reminder: add something in the docs about chromium)

### Setting up the variables

You will need to add a `.env` file to inside the `mrs-backend` subfolder. Check out the `.env.example` file for the required variables. For image upload to the Google Cloud, you will also need a service account file. They are usually called something like `otmgcloud-a4c3f3f3f3f3.json`. You can get one by asking the Mobucks team.

NOTE: For prod and staging, you don't need to figure out the chromium path. The backend will automatically use the right path.

### Running the backend with docker

Running the backend on staging or production is fast with docker. The repo comes with a docker-compose file for staging and one for docker. Get this repo in a folder on your server and run the following.

For production:

```bash
git pull && docker-compose -f production.yml build && docker-compose -f production.yml down && docker-compose -f production.yml up -d
```

For staging:

```bash
git pull && docker-compose -f staging.yml build && docker-compose -f staging.yml down && docker-compose -f staging.yml up -d
```

### Running the frontend with Netlify

You can set up the frontend to be deployed on Netlify. For an example configuration, check out the effervescent-marzipan site settings. Note that you will need a publicly accessible, HTTPs'ed backend URL for the frontend to work. You can set up the backend URLS in the MrsApi.ts file on the frontend. The backend URL depends on the NODE_ENV env variable in the frontend. In Netlify, you can change it in the 'environment variables' section of the site settings.

### Running the frontend with Firebase

You can use firebase to deploy the frontend. Documentation: https://vitejs.dev/guide/static-deploy.html#google-firebase

### Setting up the backend server without docker (not recommended)

Install the dependencies:

```bash
yum install bash lcms2-dev libpng-dev gcc g++ make autoconf automake nasm ffmpeg
```

Then install nodejs with dns

```bash
yum install dnf
dnf module install nodejs:18/common
```

Then switch to the user you want the server to run as

```bash
PNPM_HOME="/root/.local/share/pnpm"
PATH="${PATH}:${PNPM_HOME}"
npm install -g pnpm

```

Then cd into the mrs-backend folder and install the dependencies:

```bash
pnpm install
```

Every time you get new code, don't forget to build:

```bash
pnpm run build
```

Then run the backend:

```bash
pnpm run start
```

## Check logs of a running instance

To check logs directly on the machine, ssh'ed into the machine where the backend is running. Then run:

```bash
docker logs -f mobucksrmstudio_local_backend
```

Where `mobucksrmstudio_local_backend` is the name of the docker container. If you are using `production.yml`, then it will indeed be `mobucksrmstudio_local_backend`. If you are using `staging.yml`, then it will be `mobucksrmstudio_staging_backend`.

### Check logs on GCloud using the dedicated driver

Change the yml docker file in order to add the Logging driver as described at: [https://docs.docker.com/config/containers/logging/gcplogs/](https://docs.docker.com/config/containers/logging/gcplogs/)

Then you can check the logs in the GCloud console.

## TODO

These features were left out for now:

- Forgot password: This may be implemented in different ways depending on Mobuck's authentication system
- Invite users to your team: Same as above

## Notes

Message types:

- What we call suggestions are called suggestion chip list https://developers.google.com/business-communications/rcs-business-messaging/guides/build/messages/send#chip-list
