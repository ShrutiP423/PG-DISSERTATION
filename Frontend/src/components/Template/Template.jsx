import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Fuse from 'fuse.js';
import './template.css';

const Template = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]); // To store the results after clicking search

  // Sample data for demonstration
  const researchData = [
    {
      id: 1,
      image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
      author: "Soumya Sharma",
      guide: "Abhishek Patel",
      publication: "original",
      domain: "Data science"
    },
    {
      id: 2,
      image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
      author: "Soumya Sharma",
      guide: "Abhishek Patel",
      publication: "original",
      domain: "ML"
    },
    {
      id: 3,
      image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
      author: "Soumya Sharma",
      guide: "Abhishek Patel",
      publication: "online",
      domain: "Data science"
    },
    {
      id: 4,
      image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
      author: "Soumya Sharma",
      guide: "Abhishek Patel",
      publication: "online",
      domain: "Semiconductors"
    },
    {
      id: 5,
      image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
      author: "Soumya Sharma",
      guide: "Abhishek Patel",
      publication: "original",
      domain: "AI"
    },
    {
      id: 6,
      image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
      author: "Soumya Sharma",
      guide: "Abhishek Patel",
      publication: "online",
      domain: "Cybersecurity"
    }
  ];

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

  return (
    <div className="more-templates">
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
              <div className="template-content" key={research.id}>
                <Link to={'/Document'}>
                  <img src={research.image} alt={`Research ${research.id}`} className="template-image" />
                  <p>{research.domain}</p>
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
