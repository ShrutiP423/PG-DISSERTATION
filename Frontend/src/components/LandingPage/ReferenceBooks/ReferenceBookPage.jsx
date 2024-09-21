import React, { useEffect, useState } from 'react';
import './ReferenceBookPage.css';
import { message } from 'antd'
import axios from 'axios';
import { Link } from 'react-router-dom';
import Title from 'antd/es/skeleton/Title';
const ReferenceBookPage = () => {
    const [references, setReferences] = useState([])
    const [form, setFormData] = useState({
        search: ''
    });
    const domain = ''
    const title = ''
    const author = ''
    const userId = ''

    useEffect(() => {
        fetchBooks()
    }, [])

    const fetchBooks = async () => {
        try {
            const responseData = await axios.post('http://localhost:5000/api/getRecommendations', { userId, title, domain, author })
            const bookData = responseData.data
            setReferences(bookData)
        } catch (error) {
            console.log(error)
        }
    }

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };


    const reference = [
        {
            Title: 'Effective Java',
            Authors: 'Joshua Bloch',
            Domain: 'A comprehensive guide to best practices in Java programming.',
            Image: 'https://images-na.ssl-images-amazon.com/images/I/618YQosPQTL.jpg',
            publicationDate: 'May 28, 2008',
            publisher: 'Addison-Wesley Professional'
        },
        {
            Title: 'Effective Java',
            Authors: 'Joshua Bloch',
            Domain: 'A comprehensive guide to best practices in Java programming.',
            Image: 'https://images-na.ssl-images-amazon.com/images/I/618YQosPQTL.jpg',

            publicationDate: 'August 11, 2008',
            publisher: 'Prentice Hall'
        },
        {
            Title: 'Effective Java',
            Authors: 'Joshua Bloch',
            Domain: 'A comprehensive guide to best practices in Java programming.',
            Image: 'https://images-na.ssl-images-amazon.com/images/I/618YQosPQTL.jpg',
            publicationDate: 'October 31, 1994',
            publisher: 'Addison-Wesley Professional'
        },
        {
            Title: 'Effective Java',
            Authors: 'Joshua Bloch',
            Domain: 'A comprehensive guide to best practices in Java programming.',
            Image: 'https://images-na.ssl-images-amazon.com/images/I/618YQosPQTL.jpg',
            publicationDate: 'October 30, 1999',
            publisher: 'Addison-Wesley Professional'
        }
        // Add more books as needed
    ];

    return (
        <div className='refBook_main'>
            <div className='refBook_above'>
                <div className='refBook_head'>
                    <h2>Reference Books</h2>
                </div>
                <div className='refBook_search'>
                    <form action="" onSubmit={fetchBooks}>
                        <input type="search" placeholder='Search' name='search' className='refBook_search_input' onChange={handleChange} />
                        <button className='refBook_search_btn'>Search</button>
                    </form>
                </div>
            </div>
            <div className="refBook_container">
                {reference.length > 0 ? (
                    reference.map((book) => (
                        <div className="refBook_card">
                            <div className="refBook_img">
                                <img src={book.Image} alt="" id='refBook_img' />
                                <div style={{ fontSize: 'small' }}>ISBN: {book.ISBN}</div>
                            </div>
                            <div className="refBook_content">
                                <h5>{book.Title}</h5>
                                <p>By:  {book.Authors}</p>
                                <p>{book.Domain}</p>
                                <p><a href={book["Link to Read"]} target='_blank' alt="No image available">Read</a></p>
                            </div>
                        </div>
                    ))) : (
                    <p>No books found</p>
                )}
            </div>
        </div>
    );
}

export default ReferenceBookPage;
