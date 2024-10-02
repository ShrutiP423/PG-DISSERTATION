import React from 'react';
import { Link } from 'react-router-dom';
import './ReferenceBooks.css';
import { Form, Input, Button, Upload, message, Row, Col, Select, Checkbox } from 'antd';

const books = [
  {
    index:1,
    title: 'Effective Java',
    author: 'Joshua Bloch',
    description: 'A comprehensive guide to best practices in Java programming.',
    imgSrc: 'https://images-na.ssl-images-amazon.com/images/I/618YQosPQTL.jpg',
    publicationDate: 'May 28, 2008',
    publisher: 'Addison-Wesley Professional'
  },
  { index:2,
    title: 'Clean Code',
    author: 'Robert C. Martin',
    description: 'A handbook of agile software craftsmanship.',
    imgSrc: 'https://tse4.mm.bing.net/th?id=OIP.7uz7Tf_X-d2EpGgifES9UgHaIC&pid=Api&P=0&h=180',
    publicationDate: 'August 11, 2008',
    publisher: 'Prentice Hall'
  },
  { index:3,
    title: 'Design Patterns',
    author: 'Erich Gamma, Richard Helm',
    description: 'Elements of reusable object-oriented software.',
    imgSrc: 'https://tse1.mm.bing.net/th?id=OIP.ft1i1xOnOGNmUvSZ4RAaJgHaJU&pid=Api&P=0&h=180',
    publicationDate: 'October 31, 1994',
    publisher: 'Addison-Wesley Professional'
  },
  { index:4,
    title: 'The Programmer',
    author: 'Andrew Hunt, David Thomas',
    description: 'Your journey to mastery.',
    imgSrc: 'https://tse4.mm.bing.net/th?id=OIP.VaRPe46wPM5m_BLXOskkDgHaJb&pid=Api&P=0&h=180',
    publicationDate: 'October 30, 1999',
    publisher: 'Addison-Wesley Professional'
  }
  // Add more books as needed
];

const ReferenceBooks = () => {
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
                  <img src={book.imgSrc} alt="" id='refBook_img_home' />
                  {/* <div style={{ fontSize: 'small' }}>ISBN: {book.ISBN}</div> */}
                </div>
                <div className="refBook_content_home">
                  <h5>{book.title}</h5>
                  <p>By:  {book.author}</p>
                  <p style={{textAlign:'center'}}>{book.description}</p>
                  <p><a href={book["Link to Read"]} target='_blank' alt="No image available">Read</a></p>
                </div>
              </div>
            ))) : (
            <p>No books found</p>
          )}
        </div>
        <div style={{ alignSelf: 'flex-end', width: '100%' }}>

          <Link to="/referenceBooks" className='faqs-more-faqs'>View More</Link>
        </div>
      </div>
    </div>

  );
};

export default ReferenceBooks;
