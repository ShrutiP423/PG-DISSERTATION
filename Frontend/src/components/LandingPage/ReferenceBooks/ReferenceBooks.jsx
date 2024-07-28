import React from 'react';
import { Link } from 'react-router-dom';
import './ReferenceBooks.css';
import { Form, Input, Button, Upload, message, Row, Col, Select, Checkbox } from 'antd';

const books = [
  {
    title: 'Effective Java',
    author: 'Joshua Bloch',
    description: 'A comprehensive guide to best practices in Java programming.',
    imgSrc: 'https://images-na.ssl-images-amazon.com/images/I/618YQosPQTL.jpg',
    publicationDate: 'May 28, 2008',
    publisher: 'Addison-Wesley Professional'
  },
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    description: 'A handbook of agile software craftsmanship.',
    imgSrc: 'https://tse4.mm.bing.net/th?id=OIP.7uz7Tf_X-d2EpGgifES9UgHaIC&pid=Api&P=0&h=180',
    publicationDate: 'August 11, 2008',
    publisher: 'Prentice Hall'
  },
  {
    title: 'Design Patterns',
    author: 'Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides',
    description: 'Elements of reusable object-oriented software.',
    imgSrc: 'https://tse1.mm.bing.net/th?id=OIP.ft1i1xOnOGNmUvSZ4RAaJgHaJU&pid=Api&P=0&h=180',
    publicationDate: 'October 31, 1994',
    publisher: 'Addison-Wesley Professional'
  },
  {
    title: 'The Pragmatic Programmer',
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
      <div class="refBooks_container">
        <div class="refBooks_info">
          <h2>Reference Books</h2>
        </div>
        <div className="refBooks_main">
          {books.map((book, index) => (
            <div class="refBooks_layout" key={index}>

              <div class="refBooks_cover">
                <div className="refBooks_top">
                  <img src={book.imgSrc} alt={book.title} />
                </div> <img class="refBooks_side" src="https://raw.githubusercontent.com/atomic-variable/images-repo/e37f432405904a280858e5437ce1960753bc78a3/book-side.svg" alt="book-side" />
              </div>
              <div class="refBooks_preface">
                <div class="refBooks_content">
                  <div class="refBooks_header">
                    <div class="refBooks_title">{book.title}</div>
                  </div>
                  <div class="refBooks_author">by {book.author}</div>
                  <div class="refBooks_body">
                    <p>
                      {book.description}
                    </p>
                    <p>
                      Published: {book.publicationDate}
                    </p>
                    <p>Publisher: {book.publisher}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div style={{alignSelf: 'flex-end', width: '100%'}}>
          <button className="faqs-more-faqs">
            <Link to="/">View More</Link>
          </button>
        </div>
      </div>
    </div>

  );
};

export default ReferenceBooks;
