const pool = require('../config/dbconnection');
const axios = require('axios')

exports.getRecommendations = async (req,res)=>{
    const { userId, title, domain, author } = req.body;

    if (title || domain || author) {
        // If a search query is provided, send it directly to Python
        axios.post('http://127.0.0.1:5001', {
            title: title || '',
            domain: domain || '',
            author: author || ''
        })
        .then(response => {
            console.log(title, domain, author);  // Log Python response for debugging
            res.status(200).json(response.data);
        })
        .catch(err => {
            console.error('Error fetching recommendations from Python:', err);  // Log the error
            res.status(500).send(`Error fetching recommendations from Python, , ${err}`);
        });
        
    } else {
        // If no search query, fetch user preferences from the database
        const query = `SELECT title, author, domain  FROM User_prefer_book WHERE userId = ?`;
        pool.query(query, [userId], (err, results) => {
            if (err) {
                return res.status(500).send('Error fetching preferences');
            }

            // Extract user preferences from the database results
            let titles = results.map(r => r.title).join(' ');
            let domains = results.map(r => r.domain).join(' ');
            let authors = results.map(r => r.author).join(' ');

            // Send user preferences to Python for recommendations
            axios.post('http://127.0.0.1:5001', {
                title: titles,
                domain: domains,
                author: authors
            })
            .then(response => {
                res.status(200).json(response.data);
            })
            .catch(err => {
                res.status(500).send(`Error fetching recommendations from Python, ${err}`);
            });
        });
    }
}

exports.savePrefer =async(req, res)=>{
    const { user_id, title, domain, author } = req.body;

    const query = `INSERT INTO User_prefer_book (userId, title, author, domain) VALUES (?, ?, ?, ?)`;
    pool.query(query, [user_id, title, author, domain], (err, result) => {
        if (err) {
            return res.status(500).send('Error storing preferences');
        }
        res.status(200).send('Preferences saved');
    });
}