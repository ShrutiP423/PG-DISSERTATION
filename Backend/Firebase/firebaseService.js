// firebaseService.js
const admin = require('firebase-admin');
require('dotenv').config();

// Initialize Firebase Admin
admin.initializeApp({
    credential: admin.credential.cert(require('../serviceAccountKey.json')),
});

// Function to create a custom token
const createCustomToken = async (uid) => {
    try {
        const customToken = await admin.auth().createCustomToken(uid);
        return customToken;
    } catch (error) {
        console.error('Error creating custom token:', error);
        throw new Error('Could not create custom token');
    }
};

module.exports = { createCustomToken };
