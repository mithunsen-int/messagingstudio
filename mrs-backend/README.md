# To deploy the backend to nodejs server
# Login to the machine e.g.
ssh mvlenovo@192.168.2.38
sudo su
su webOtm
cd /app/projects/mrm-staging/mobucksrmstudio/mrs-backend/
git pull
npm run build
exit
systemctl restart mrs-backend-staging
journalctl -u mrs-backend-staging -f -n 1000
