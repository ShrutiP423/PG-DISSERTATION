import React from 'react';
import './ReferenceBookPage.css'
import { Link } from 'react-router-dom';
const ReferenceBookPage = () => {
    return (
        <div className='refBook_main'>
            <div className='refBook_above'>
                <div className='refBook_head'>
                    <h2>Reference Books</h2>
                </div>
                <div className='refBook_search'>
                    <form action="">
                        <input type="search" placeholder='Search' className='refBook_search_input' />
                        <button className='refBook_search_btn'>Search</button>
                    </form>
                </div>
            </div>
            <div className="refBook_container">
                <div className="refBook_card">
                    <div className="refBook_img">
                        <img src="https://tse1.mm.bing.net/th?id=OIP.ft1i1xOnOGNmUvSZ4RAaJgHaJU&pid=Api&P=0&h=180" alt="" />
                    </div>
                    <div className="refBook_content">
                        <h3>Name</h3>
                        <p>Author</p>
                        <p><Link>Link to book</Link></p>
                        <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Accusamus recusandae quidem architecto rerum voluptatibus officiis iure architecto....<Link>more</Link></p>
                    </div>
                </div>
                <div className="refBook_card">
                    <div className="refBook_img">
                        <img src="https://tse1.mm.bing.net/th?id=OIP.ft1i1xOnOGNmUvSZ4RAaJgHaJU&pid=Api&P=0&h=180" alt="" />
                    </div>
                    <div className="refBook_content">
                        <h3>Name</h3>
                        <p>Author</p>
                        <p><Link>Link to book</Link></p>
                        <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Accusamus recusandae quidem architecto rerum voluptatibus officiis iure architecto....<Link>more</Link></p>
                    </div>
                </div>
                <div className="refBook_card">
                    <div className="refBook_img">
                        <img src="https://tse1.mm.bing.net/th?id=OIP.ft1i1xOnOGNmUvSZ4RAaJgHaJU&pid=Api&P=0&h=180" alt="" />
                    </div>
                    <div className="refBook_content">
                        <h3>Name</h3>
                        <p>Author</p>
                        <p><Link>Link to book</Link></p>
                        <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Accusamus recusandae quidem architecto rerum voluptatibus officiis iure architecto....<Link>more</Link></p>
                    </div>
                </div>
                <div className="refBook_card">
                    <div className="refBook_img">
                        <img src="https://tse1.mm.bing.net/th?id=OIP.ft1i1xOnOGNmUvSZ4RAaJgHaJU&pid=Api&P=0&h=180" alt="" />
                    </div>
                    <div className="refBook_content">
                        <h3>Name</h3>
                        <p>Author</p>
                        <p><Link>Link to book</Link></p>
                        <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Accusamus recusandae quidem architecto rerum voluptatibus officiis iure architecto....<Link>more</Link></p>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default ReferenceBookPage;
