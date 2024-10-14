import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Fuse from 'fuse.js';
import './template.css';
import { message } from 'antd';
import axios from 'axios';
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react';
import { useAuth } from '../../AuthContext';  // Import useAuth to get the adminId

const Template = () => {
  const { userId } = useAuth();  // Assuming userId corresponds to adminId
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]); // To store the results after clicking search
  const [researchData, setResearchDate] = useState([]);
  const [filteredData, setFilteredData] = useState([]);

  const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

  useEffect(() => {
    fetchTemplate();
  }, [userId]);  // Fetch templates based on adminId

  const fetchTemplate = async () => {
    try {
      const response = await axios.get('http://localhost:5000/show/templates');
      const allTemplates = response.data;

      // Filter templates by adminId (userId)
      const filteredTemplates = allTemplates.filter(template => template.adminId === userId);
      setResearchDate(filteredTemplates);
      setFilteredData(filteredTemplates);  // Set initial filtered data to display
    } catch (error) {
      message.error(error);
    }
  };

  // Fuzzy search options
  const fuse = new Fuse(filteredData, {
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
              <div className="template-content" key={research.templateId}>
                <Link to={`/Document/${research.templateId}`}>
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
      </div>
    </div>
  );
};

export default Template;
