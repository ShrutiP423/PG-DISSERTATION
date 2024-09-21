// config/zoomConfig.js
require('dotenv').config();

module.exports = {
    clientId: process.env.ZOOM_CLIENT_ID,
    clientSecret: process.env.ZOOM_CLIENT_SECRET,
    redirectURI: process.env.REDIRECT_URI,
    accessToken: process.env.ZOOM_ACCESS_TOKEN,
    refreshToken: process.env.ZOOM_REFRESH_TOKEN
};
