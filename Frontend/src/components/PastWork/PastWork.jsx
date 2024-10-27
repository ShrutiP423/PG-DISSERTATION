import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StudentCard from '../../CommonCard/StudentCard'; // Assuming StudentCard is in the same directory
import './PastWork.css';
import axios from 'axios'
import { useAuth } from '../../AuthContext';

const StudentCardList = () => {
  const [dissertations, setDissertations] = useState([])
  const { userId, userRole } = useAuth()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDissertation()
  }, [])

  const fetchDissertation = async () => {
    try {
      const dissertationsRes = await axios.get(`http://localhost:5000/max/dissertations`)
      const dissertation = dissertationsRes.data
      setDissertations(dissertation)
    } catch (error) {
      console.error('Error in getDissertations:', error);
    }
    setLoading(false)
  }

  return (<>
    {loading ? (
      <p>Loading...</p>
    ) : (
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
              pg={'home'}
            />
          ))}
        </div>
        <div style={{ alignSelf: 'flex-end', width: '100%' }}>
          {userRole === 'Guide' ? (
            <Link to={`${userId}/mentorprofile/past-dissertations`} className='faqs-more-faqs'>View More</Link>
          ) : (
            <Link to={`${userId}/studentdashboard/past-dissertations`} className='faqs-more-faqs'>View More</Link>
          )}
        </div>
      </div>
    )}

  </>
  );
};

export default StudentCardList;
