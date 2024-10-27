import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './ReferenceBooks.css';
import { Form, Input, Button, Upload, message, Row, Col, Select, Checkbox } from 'antd';
import { useAuth } from '../../../AuthContext';

// const books = [
//   {
//     index: 1,
//     title: 'Effective Java',
//     author: 'Joshua Bloch',
//     description: 'A comprehensive guide to best practices in Java programming.',
//     imgSrc: 'https://images-na.ssl-images-amazon.com/images/I/618YQosPQTL.jpg',
//     publicationDate: 'May 28, 2008',
//     publisher: 'Addison-Wesley Professional'
//   },
//   {
//     index: 2,
//     title: 'Clean Code',
//     author: 'Robert C. Martin',
//     description: 'A handbook of agile software craftsmanship.',
//     imgSrc: 'https://tse4.mm.bing.net/th?id=OIP.7uz7Tf_X-d2EpGgifES9UgHaIC&pid=Api&P=0&h=180',
//     publicationDate: 'August 11, 2008',
//     publisher: 'Prentice Hall'
//   },
//   {
//     index: 3,
//     title: 'Design Patterns',
//     author: 'Erich Gamma, Richard Helm',
//     description: 'Elements of reusable object-oriented software.',
//     imgSrc: 'https://tse1.mm.bing.net/th?id=OIP.ft1i1xOnOGNmUvSZ4RAaJgHaJU&pid=Api&P=0&h=180',
//     publicationDate: 'October 31, 1994',
//     publisher: 'Addison-Wesley Professional'
//   },
//   {
//     index: 4,
//     title: 'The Programmer',
//     author: 'Andrew Hunt, David Thomas',
//     description: 'Your journey to mastery.',
//     imgSrc: 'https://tse4.mm.bing.net/th?id=OIP.VaRPe46wPM5m_BLXOskkDgHaJb&pid=Api&P=0&h=180',
//     publicationDate: 'October 30, 1999',
//     publisher: 'Addison-Wesley Professional'
//   }
//   // Add more books as needed
// ];

const ReferenceBooks = () => {
  const { userId, userRole } = useAuth()
  const [books, setBooks] = useState([])


  const fetchBooks = async (e) => {
    if (e) e.preventDefault(); // Prevent form submission refresh

    const searchby = ''
    const searchtext = ''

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
      message.error('Error fetching recommendations');
    }
  };

  useEffect(() => {
    fetchBooks()
  }, [])

  return (
    <div className="refBooks">
      <div className="refBooks_container">
        <div className="refBooks_info">
          <h2>Reference Books</h2>
        </div>
        <div className="refBook_container_home">
          {books.length > 0 ? (
            books.map((book) => (
              <div className="refBook_card_home" key={book.index}>
                <div className="refBook_img_home">
                  <img src={book.Image} alt="" id='refBook_img_home' />
                  {/* <div style={{ fontSize: 'small' }}>ISBN: {book.ISBN}</div> */}
                </div>
                <div className="refBook_content_home">
                  <h5>{book.title}</h5>
                  <p>By:  {book.author}</p>
                  <p style={{ textAlign: 'center' }}>{book.Description}</p>
                  <p><a href={book["Link to Read"]} target='_blank' alt="No image available">Read</a></p>
                </div>
              </div>
            ))) : (
            <p>No books found</p>
          )}
        </div>
        <div style={{ alignSelf: 'flex-end', width: '100%' }}>
          {userRole === 'Guide' ? (
            <Link to={`${userId}/mentorprofile/books`} className='faqs-more-faqs'>View More</Link>
          ) : (
            <Link to={`${userId}/studentdashboard/books`} className='faqs-more-faqs'>View More</Link>
          )}
        </div>
      </div>
    </div>

  );
};

export default ReferenceBooks;
