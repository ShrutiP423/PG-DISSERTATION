import React, { useState, useEffect } from 'react';
import './Statistics.css';
import CountUp from 'react-countup';
import Confetti from 'react-confetti';
import axios from 'axios';

const Statistics = () => {
  const [showConfetti, setShowConfetti] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [dissertations, setDissertations] = useState(0);
  const [guides, setGuides] = useState(0);
  const [students, setStudents] = useState(0);

  const handleAnimationEnd = () => {
    setShowConfetti(true);
    setTimeout(() => {
      setShowConfetti(false);
      setResetKey(prevKey => prevKey + 1);
    }, 4000);
  };

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        // Fetch total number of completed dissertations
        const dissertationsResponse = await axios.get('http://localhost:5000/show/dissertations');
        setDissertations(dissertationsResponse.data.length);

        // Fetch total number of guides
        const guidesResponse = await axios.get('http://localhost:5000/show/guides');
        setGuides(guidesResponse.data.length);

        // Fetch total number of students
        const studentsResponse = await axios.get('http://localhost:5000/show/students');
        setStudents(studentsResponse.data.length);

      } catch (error) {
        console.log('Error fetching statistics:', error);
      }
    };

    fetchStatistics();
  }, []); // This will run once when the component mounts

  return (
    <div className='stat-main'>
      <h3 className='heading-expert'>Statistics</h3>

      <div className='stat-bg'>
        {/* {showConfetti && <Confetti />} */}

        <div className='stat-card'>
          <CountUp
            key={resetKey + 'reset-1'}
            className='statfont'
            start={0}
            end={dissertations}
            duration={1}
            onEnd={handleAnimationEnd}
          />
          <span className='statfont'>+</span>
          <p className='statfont1'>Dissertations Approved</p>
        </div>

        <div className='stat-card'>
          <CountUp
            key={resetKey + 'reset-2'}
            className='statfont'
            start={0}
            end={guides}
            duration={1}
            onEnd={handleAnimationEnd}
          />
          <span className='statfont'>+</span>
          <p className='statfont1'>Experts and Mentors</p>
        </div>

        <div className='stat-card'>
          <CountUp
            key={resetKey + 'reset-3'}
            className='statfont'
            start={0}
            end={students}
            duration={1}
            onEnd={handleAnimationEnd}
          />
          <span className='statfont'>+</span>
          <p className='statfont1'>Students</p>
        </div>
      </div>
    </div>
  );
};

export default Statistics;
