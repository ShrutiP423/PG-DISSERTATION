import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StudentCard from '../../CommonCard/StudentCard'; // Assuming StudentCard is in the same directory
import './PastWork.css';
import axios from 'axios'
import { useAuth } from '../../AuthContext';
import { IoIosArrowBack } from 'react-icons/io';

const PastWork = () => {
    const [dissertations, setDissertations] = useState([])
    const { userId, userRole } = useAuth()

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

    const handleBack = ()=>{
        window.history.back()
    }

    return (
        <div className='common-pg-contents'>
            <div className="back-arrow-div" >
                <span onClick={handleBack} className='back-arrow-span'><IoIosArrowBack className="back-arrow" />Back</span></div>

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
                        pg={'main'}
                    />
                ))}
            </div>

        </div>

    );
};

export default PastWork;
