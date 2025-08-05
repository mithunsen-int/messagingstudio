# React + TypeScript + Vite
For local
npm run dev

For staging
Changes to firebase.json so that the public element to point to staging build.
"public": "dist/staging"

firebase use mrmstaging-bd413
npm run build-staging
firebase deploy

mongodump --uri="mongodb://192.168.2.38:27017/mobucksStaging" --out=/home/mv/mongodump/staging/
mongodump --uri="mongodb://192.168.2.38:27017/mobucks" --out=/home/mv/mongodump/production/

mongorestore --uri="mongodb://192.168.2.38:27017/mobucksStaging" /home/mv/mongodump/production/mobucks --drop


For production
Changes to firebase.json so that the public element to point to production build.
    "public": "dist/production"

Connect firebase to the correct project
    firebase use mobucksrcsstudio

Build the project
    npm run build

Deploy
    firebase deploy


Create a new key and upload to github
    ssh-keygen -t ed25519 -C "your_email@example.com"

Edit hosts and add a new host in this case github.com-ms
    vi .ssh/config and add:

    Host github.com-ms
    HostName github.com
    IdentityFile ~/.ssh/id_ed25519_mrm.pub

Use the newly added host for adding the remote.
git remote add github git@github.com-ms:outtheremedia/messaginstudio.git
