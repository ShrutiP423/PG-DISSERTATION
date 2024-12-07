import React, { useEffect, useState } from 'react';
import './ReferenceBookPage.css';
import { message } from 'antd';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../AuthContext';

const ReferenceBookPage = () => {
    const [references, setReferences] = useState([]);
    const [formData, setFormData] = useState({
        searchby: 'title', // Default value set to 'title'
        searchtext: ''
    });
    const { userId } = useAuth();

    const [expandedBooks, setExpandedBooks] = useState({});

    // Maximum number of characters to show initially
    const MAX_LENGTH = 150;

    const toggleExpansion = (index) => {
        setExpandedBooks((prevState) => ({
            ...prevState,
            [index]: !prevState[index]
        }));
    };

    useEffect(() => {
        fetchBooks(); // Fetch books initially
    }, []);

    const fetchBooks = async (e) => {
        if (e) e.preventDefault(); // Prevent form submission refresh

        const { searchby, searchtext } = formData; // Destructure formData

        try {
            const user = await axios.get(`http://localhost:5000/${userId}`)
            console.log(user.data)
            const departmentId = user.data[0].departmentId
            const collegeId = user.data[0].collegeId
            const departmentRes = await axios.get(`http://localhost:5000/${collegeId}/departments/${departmentId}`)
            const departmentName = departmentRes.data[0].departmentName
            const responseData = await axios.post('http://localhost:5000/api/getRecommendations', {
                userId,
                searchby,
                searchtext,
                departmentName
            });
            const bookData = responseData.data;
            setReferences(bookData);
        } catch (error) {
            console.log(error);
            message.error({content: 'Error fetching recommendations', duration: 3});
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleRead = async (title, author, domain) => {
        try {
            const res = await axios.post(`http://localhost:5000/${userId}/api/savePreferences`, {
                title,
                author,
                domain
            });
            if (!res) {
                message.error({content: 'Something went wrong', duration: 3});
            }
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <div className=' common-pg-contents'>
            <div className='refBook_above'>
                <div className='refBook_head'>
                    <h2>Reference Books</h2>
                </div>
                <div className='refBook_search'>
                    <form action="" onSubmit={fetchBooks}>
                        <select name="searchby" id="searchby" value={formData.searchby} onChange={handleChange}>
                            <option value="title">Title</option>
                            <option value="author">Author</option>
                            <option value="domain">Domain</option>
                        </select>
                        <input
                            type="text"
                            placeholder='Type here'
                            name="searchtext"
                            id="searchtext"
                            value={formData.searchtext}
                            onChange={handleChange}
                        />
                        <button className='refBook_search_btn'>Search</button>
                    </form>
                </div>
            </div>
            <div className="refBook_container">
                {references.length > 0 ? (
                    references.map((book, index) => {
                        // Truncate the description if it's too long
                        const truncatedDescription = book.Description
                            ? book.Description.slice(0, MAX_LENGTH)
                            : '';

                        return (
                            <div className="refBook_card" key={index}>
                                <div className="refBook_img">
                                    <img src={book.Image} alt="" id='refBook_img' />
                                    <div style={{ fontSize: 'small' }}>ISBN: {book.ISBN}</div>
                                </div>
                                <div className="refBook_content">
                                    <h5>{book.Title}</h5>
                                    <p>By: {book.Authors}</p>
                                    <p className='refBook-domain'>Domain: {book.Domain}</p>
                                    <span>
                                        {expandedBooks[index] ? book.Description : `${truncatedDescription}...`}
                                    </span>
                                    {/* Only show the button if the description exists and is longer than MAX_LENGTH */}
                                    {book.Description && book.Description.length > MAX_LENGTH && (
                                        <span id='refBook_readmore' onClick={() => toggleExpansion(index)}>
                                            {expandedBooks[index] ? 'Read less' : 'Read more'}
                                        </span>
                                    )}
                                    <p><a href={book["Link to Read"]} className='refBook-link' target='_blank' rel="noreferrer" onClick={() => handleRead(book.Title, book.Authors, book.Domain)}>Read</a></p>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <p>No books found</p>
                )}
            </div>
        </div>
    );
};

export default ReferenceBookPage;
