import React from 'react'
import {Link} from 'react-router-dom'
import './head.css';

const Head = () => {
  return (
    <div className="banner-container">
      <div className="banner-jumbotron">
        <div className="banner-container">
          <div className="banner-main">
            <h1>DissertationHub</h1>
            <p>Your Partner in Crafting Exceptional Dissertations</p>
            <Link to={'/signup'}><button className='banner-get-start'>Get Started</button></Link>
          </div>
        </div>
        <div className="image">
          <div className="box"></div>
        </div>
        
      </div>
    </div>
  )
}

export default Head;





