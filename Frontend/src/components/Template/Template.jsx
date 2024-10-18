import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Fuse from 'fuse.js';
import './template.css';
import { message } from 'antd';
import axios from 'axios';
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react'
import { ClipLoader } from 'react-spinners';
import { IoIosArrowBack } from 'react-icons/io';

const Template = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]); // To store the results after clicking search
  const [researchData, setResearchDate] = useState([]);
  const [loading, setLoading] = useState(true)
  // Sample data for demonstration
  // const researchData = [
  //   {
  //     id: 1,
  //     image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
  //     author: "Soumya Sharma",
  //     guide: "Abhishek Patel",
  //     publication: "original",
  //     domain: "Data science"
  //   },
  //   {
  //     id: 2,
  //     image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
  //     author: "Soumya Sharma",
  //     guide: "Abhishek Patel",
  //     publication: "original",
  //     domain: "ML"
  //   },
  //   {
  //     id: 3,
  //     image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
  //     author: "Soumya Sharma",
  //     guide: "Abhishek Patel",
  //     publication: "online",
  //     domain: "Data science"
  //   },
  //   {
  //     id: 4,
  //     image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
  //     author: "Soumya Sharma",
  //     guide: "Abhishek Patel",
  //     publication: "online",
  //     domain: "Semiconductors"
  //   },
  //   {
  //     id: 5,
  //     image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
  //     author: "Soumya Sharma",
  //     guide: "Abhishek Patel",
  //     publication: "original",
  //     domain: "AI"
  //   },
  //   {
  //     id: 6,
  //     image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
  //     author: "Soumya Sharma",
  //     guide: "Abhishek Patel",
  //     publication: "online",
  //     domain: "Cybersecurity"
  //   }
  // ];

  const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

  useEffect(() => {
    fetchTemplate()
  })

  const fetchTemplate = async (req, res) => {
    try {
      const template = await axios.get('http://localhost:5000/show/templates')
      setResearchDate(template.data)
    } catch (error) {
      console.log(error)
    }
    setLoading(false)
  }

  // Fuzzy search options
  const fuse = new Fuse(researchData, {
    keys: ['domain'],
    threshold: 0.4, // Controls fuzzy matching; lower value = stricter match
  });

  const handleSearch = (e) => {
    e.preventDefault(); // Prevent form submission behavior
    const results = fuse.search(searchTerm).map(result => result.item);
    setSearchResults(results); // Update the state with search results
  };

  const handleViews = async (templateId) => {
    try {
      const templates = await axios.put(`http://localhost:5000/${templateId}/views`)
      if (templates.status === 200) {
        console.log('Updated views')
      }
    } catch (error) {

      console.log(error)
    }
  }

  const handleBack = ()=>{
    window.history.back()
  }

  return (
    <div className="common-pg-contents more-templates">
      <div className="back-arrow-div" >
        <span onClick={handleBack} className='back-arrow-span'><IoIosArrowBack className="back-arrow" />Back</span>
      </div>
      {loading ? (<>
        <ClipLoader color='var(--secondary-color-1)' loading={loading} size={50} className='loader' />
        <p>Loading...</p>
      </>) : (<>
        <div className='templates-above'>
          <div className='templates-head'>
            <h2>Templates</h2>
          </div>
          <div className='templates-search'>
            <form onSubmit={handleSearch}>
              <input
                type="search"
                placeholder="Search"
                className="template-search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button type="submit" className="template-search-btn">Search</button>
            </form>
          </div>
        </div>

        <div className='templates-below'>
          <div className="templates">
            <div className="template-contents">
              {(searchResults.length > 0 ? searchResults : researchData).map((research) => (
                <div className="template-content" key={research.templateId}>
                  <Link to={`document/${research.templateId}`} onClick={() => handleViews(research.templateId)}>
                    <AdvancedImage cldImg={cld
                      .image(`${research.image}`)
                      .format('auto')
                      .quality('auto')
                      .resize(auto().gravity(autoGravity()).width(300).height(300))}
                      className='template-image' />
                    <p>{research.title}</p>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div></>)}

    </div>
  );
};

export default Template;
