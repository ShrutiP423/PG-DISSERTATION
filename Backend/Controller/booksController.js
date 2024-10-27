const pool = require('../config/dbconnection');
const axios = require('axios')

exports.getRecommendations = async (req, res) => {
    const { userId, searchby, searchtext, departmentName } = req.body;

// Fetch user interactions from the database
pool.query('SELECT * FROM UserBookInteractions WHERE userId = ?', [userId], (err, user) => {
    if (err) {
        return res.status(500).send('Error fetching user interactions from the database');
    }

    console.log('User:', user);

    // Case 1: Handle search queries
    if ((searchby === 'title' || searchby === 'author' || searchby === 'domain') && searchtext !== '') {
        let searchPayload = {};

        if (searchby === 'title') {
            searchPayload.title = searchtext;  // Send title if searchby is 'title'
        } else if (searchby === 'author') {
            searchPayload.author = searchtext;  // Send author if searchby is 'author'
        } else if (searchby === 'domain') {
            searchPayload.domain = searchtext;  // Send domain if searchby is 'domain'
        }

        axios.post('http://127.0.0.1:5001/books', searchPayload)
            .then(response => {
                console.log(searchPayload);  // Log search payload for debugging
                res.status(200).json(response.data);
            })
            .catch(err => {
                console.error('Error fetching recommendations from Python:', err);  // Log the error
                res.status(500).send(`Error fetching recommendations from Python: ${err}`);
            });
    }

    // Case 2: Handle department-based recommendations
    else if (user && user.length === 0) {
        axios.post('http://127.0.0.1:5001/books', { departmentName })
            .then(response => {
                res.status(200).json(response.data);
            })
            .catch(err => {
                res.status(500).send(`Error fetching recommendations from Python: ${err}`);
            });
    }

    // Case 3: Handle user preferences from the database
    else {
        const query = `SELECT title, author, domain FROM UserBookInteractions WHERE userId = ?`;
        pool.query(query, [userId], (err, results) => {
            if (err) {
                return res.status(500).send('Error fetching preferences');
            }

            // Extract user preferences from the database results
            let titles = results.map(r => r.title);
            let authors = results.map(r => r.author);
            let domains = results.map(r => r.domain);
            console.log(titles, authors, domains);

            // Send user preferences to Python for recommendations
            axios.post('http://127.0.0.1:5001/books', { titles, authors, domains })
                .then(response => {
                    res.status(200).json(response.data);
                })
                .catch(err => {
                    res.status(500).send(`Error fetching recommendations from Python: ${err}`);
                });
        });
    }
});

}

exports.savePrefer = async (req, res) => {
    const { title, domain, author } = req.body;
    const { userId } = req.params
    const query = 'INSERT INTO UserBookInteractions (userId, title, author, domain) VALUES (?, ?, ?, ?)';
    pool.query(query, [userId, title, author, domain], (err, result) => {
        if (err) {
            console.log(err)
            return res.status(500).send('Error storing preferences');
        }
        res.status(200).send('Preferences saved');
    });

}