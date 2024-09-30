import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StudentCard from '../../CommonCard/StudentCard'; // Assuming StudentCard is in the same directory
import './PastWork.css';
import axios from 'axios'
const DummyData = [
  {
    profile: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
    name: 'Title',
    desc: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
    link1: '/',
    link2: '/',
    img: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
  },
  {
    profile: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
    name: 'Title',
    desc: 'Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    link1: '/',
    link2: '/',
    img: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
  },
  {
    profile: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
    name: 'Title',
    desc: 'Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    link1: '/',
    link2: '/',
    img: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
  },
  {
    profile: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
    name: 'Title',
    desc: 'Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    link1: '/',
    link2: '/',
    img: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
  },
  // Add more dummy data as needed
];

const StudentCardList = () => {
  const [dissertations, setDissertations] = useState([])

  useEffect(() => {
    fetchDissertation()
  }, [])

  const fetchDissertation = async () => {
    try {
      const dissertationsRes = await axios.get(`http://localhost:5000/show/all/dissertations`)
      const dissertation = dissertationsRes.data
      setDissertations(dissertation)
    } catch (error) {
      console.error('Error in getDissertations:', error);
    }
  }

  return (
    <div className='main-bobwork'>
      <h2>Top Researches</h2>
      <div className='main_class'>
        {dissertations.map((data, index) => (
          <StudentCard
            key={index}
            id={data.studentId}
            profile={data.coverImg}
            name={data.name}
            title={data.topic}
            desc={data.description}
            link1={data.link1}
            link2={data.link2}
            img={data.image}
            views={data.views}
          />
        ))}
      </div>
      <div style={{ alignSelf: 'flex-end', width: '100%' }}>

        <Link to="/" className='faqs-more-faqs'>View More</Link>
      </div>
    </div>

  );
};

export default StudentCardList;
