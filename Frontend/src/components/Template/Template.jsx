import React from 'react';
import { Link } from 'react-router-dom';
import './template.css';

const Template = () => {
  // Sample data for demonstration
  const researchData = [
    {
      id: 1,
      image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
      author: "Soumya Sharma",
      guide: "Abhishek Patel",
      publication: "original"
    },
    {
      id: 2,
      image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
      author: "Soumya Sharma",
      guide: "Abhishek Patel",
      publication: "original"
    },
    {
      id: 3,
      image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
      author: "Soumya Sharma",
      guide: "Abhishek Patel",
      publication: "online"
    },
    {
      id: 4,
      image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
      author: "Soumya Sharma",
      guide: "Abhishek Patel",
      publication: "online"
    },
    {
      id: 5,
      image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
      author: "Soumya Sharma",
      guide: "Abhishek Patel",
      publication: "original"
    },
    {
      id: 6,
      image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
      author: "Soumya Sharma",
      guide: "Abhishek Patel",
      publication: "online"
    }
  ];

  return (
    <div className="more-templates">

      <div className='templates-above'>
        <div className='templates-head'>
          <h2>Templates</h2>
        </div>
        <div className='templates-search'>
          <form action="">
            <input type="search" placeholder='Search' className='template-search-input' />
            <button className='template-search-btn'>Search</button>
          </form>
        </div>
      </div>
      <div className='templates-below'>
        <div className="templates">


          <div className="template-contents">
            {researchData.map((research) => (
              <div className="template-content" key={research.id}>
                {/* <a download="" href="/src/assests/sampleTemplate"> */}
                <Link to={'/Document'}>
                  <img src={research.image} alt={`Research ${research.id}`} className="template-image" />
                  <p>Lorem ipsum dolor sit amet consectetur adipisicing elit.</p>
                </Link>
              </div>

            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Template;
