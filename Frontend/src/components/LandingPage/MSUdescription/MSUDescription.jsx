import React from 'react'
import techo from '../../../assests/techo-home1.jpg';

import './MSUdescription.css';


const MSUDescription = () => {
  return (
    <div className='container-desc'>
      <h2 className='desc-head'>ABOUT US</h2>
    <div className="container-om grid grid-two-column">
      
      <div className="desc-image">
        <img src={techo} alt="techo image" className='techo-img'/>
      </div>

      <div className="desc-data">
        <p className='desc-para'>
        At DISSERTATION HUB, we’re dedicated to supporting postgraduate students in their dissertation journey. Founded by a team of experienced academics, our platform offers a range of resources, including guides, templates, and expert advice, to help you navigate the complexities of dissertation writing. Our mission is to provide accessible, high-quality support and foster a community where students can connect and thrive. Whether you're seeking practical tools or insightful tips, we’re here to assist you every step of the way.
        {/* Initially the idea was to teach drawing, bleaching, dyeing, calico printing and carpentry, thus starting the School of Weaving in the year 1897 which subsequently expanded to  a course on dyeing. Prof. T. K. Gajjar was the first Principle of KBTI who built it with passion. */}
          </p>
          {/* <button className='trview_moreee'>
            <a href="https://msubaroda.ac.in/academics/FTE" target='_blank'>Read More</a>
          </button> */}
      </div>
    </div>
    </div>
  )
}

export default MSUDescription;
