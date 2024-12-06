import React, { useEffect, useState } from 'react';
import './StudentMentored.css';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react';
import { useAuth } from '../../../AuthContext';

const StudentMentored = () => {
   const [dissertation, setDissertations] = useState([]);
   const [students, setStudents] = useState({});
   const [loading, setLoading] = useState(true);
   const {userId} = useAuth()
   const [image, setImage] = useState();

   useEffect(() => {
      const fetchData = async () => {
         setLoading(true);
         try {
            const response = await axios.get(`http://localhost:5000/guideId/${userId}/dissertations`);
            const fetchedDissertations = response.data.filter(dissertation => (dissertation.status).toUpperCase() === 'COMPLETED') || [];
            setDissertations(fetchedDissertations);
            console.log("Dissertations", dissertation);

            const studentPromises = fetchedDissertations.map(async (dissertation) => {
               try {
                  const studentResponse = await axios.get(`http://localhost:5000/${dissertation.studentId}/student`);
                  console.log("Diss.stuId", dissertation.studentId);
                  console.log("student", studentResponse.data);
                  setImage(studentResponse.data[0].image)
                  return { studentId: dissertation.studentId, data: studentResponse.data };
               } catch (error) {
                  if (error.response && error.response.status === 404) {
                     console.log(`Student not found for studentId: ${dissertation.studentId}`);
                     return { studentId: dissertation.studentId, data: [] };
                  } else {
                     console.error(`Error fetching student for studentId: ${dissertation.studentId}`, error);
                     return { studentId: dissertation.studentId, data: [] };
                  }
               }
            });

            const studentResults = await Promise.all(studentPromises);
            const studentData = studentResults.reduce((acc, result) => {
               acc[result.studentId] = result.data || [];
               return acc;
            }, {});

            setStudents(studentData);
            console.log("students", students);
         } catch (error) {
            console.error("Error fetching dissertation: ", error);
         }
         setLoading(false);
      };
      fetchData();
   }, []);


   const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });
    
   const img = cld
     .image(`${image}`)
     .format('auto') 
     .quality('auto')
     .resize(auto().gravity(autoGravity()).width(500).height(500)); 
   return (
      <div className='common-pg-contents'>
      <div className="student_mentored">
         <h2>Student Mentored</h2>
         {dissertation.length === 0 ? (
            <p>No past student found</p>
         ) : (
            <div className="student_mentored_container">
               {dissertation.map((dissertation) => (
                  <div key={dissertation.studentId} className="student_mentored_card" >
                     {Array.isArray(students[dissertation.studentId]) && students[dissertation.studentId].length > 0 ? (
                        <div>
                           {students[dissertation.studentId].map((student, index) => (
                              <div key={index}>
                                 <div className="student_mentored_img">
                                    {/* <img src='https://thumbs.dreamstime.com/b/portrait-female-student-standing-college-building-portrait-female-student-standing-college-building-104866088.jpg' alt="" /> */}
                                    <AdvancedImage cldImg={img}/>
                                 </div>
                                 <div className="student_mentored_detail">
                                    <h3>{student.name}</h3>
                                    <p>Branch: {student.branch}</p>
                                    <p>Topic: {dissertation.topic}</p>
                                 </div>
                                 <div className="student_mentored_button">
                                    <Link to={`/${userId}/mentorprofile/past-dissertations/${student.userId}/pastwork`}><button>View More</button></Link>
                                 </div>
                              </div>
                           ))}

                        </div>
                     ) : (
                        <p>No students Data found for this id.</p>
                     )}
                  </div>
               ))}
            </div>
         )}
      </div></div>
   );
};

export default StudentMentored;
