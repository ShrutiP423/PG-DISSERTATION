const pool = require('../config/dbconnection');
const axios = require('axios')

exports.getTopics = async (req, res) => {
    const { query } = req.body;
    const inputText = 'Give dissertation topics related to ' + query;
    try {
        // Call the Python service
        await axios.post('http://127.0.0.1:5001/get-topics', { inputText })
            .then(response => {
                res.status(200).json(response.data);
            })
            .catch(err => {
                res.status(500).send(`Error fetching recommendations from Python: ${err}`);
            });
    } catch (error) {
        console.error('Error fetching topics:', error);
        res.status(500).json({ message: 'Failed to fetch topics.' });
    }
}

exports.getMoreTopics = async (req, res) => {
    const { query, seen_titles } = req.body;
    console.log(query)
    const inputText = 'Give dissertation topics related to  ' + query + 'other than ' + seen_titles;
    console.log('hiii from more topics')
    try {
        // Call the Python service
        await axios.post('http://127.0.0.1:5001/get-topics/more', { inputText })
            .then(response => {
                res.status(200).json(response.data);
            })
            .catch(err => {
                res.status(500).send(`Error fetching recommendations from Python: ${err}`);
            });
    } catch (error) {
        console.error('Error fetching more topics:', error);
        res.status(500).json({ message: 'Failed to fetch more topics.' });
    }
}