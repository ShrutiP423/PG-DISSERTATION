require('dotenv').config();
const jwt = require('jsonwebtoken');


const requireAuth = (req, res, next) => {
    const token = req.cookies.jwt; // Access the JWT from cookies

    if (token) {
        jwt.verify(token, process.env.JWT_SECRET, (err, decodedToken) => {
            if (err) {
                console.log('JWT Verification Error:', err.message);
                return res.redirect('/login'); // Redirect if token is invalid
            } else {
                req.user = decodedToken; // Attach decoded token to the request
                next(); // Proceed to the next middleware or route handler
            }
        });
    } else {
        console.log('No token found, redirecting to login.');
        res.redirect('/login'); // Redirect if no token is found
    }
};

module.exports = { requireAuth }; // Ensure you're exporting the middleware correctly
