import React, { useEffect, useState } from 'react';
import './StudentMentored.css';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const StudentMentored = () => {
/**   const { authenticated, useremail } = useAuth();
   console.log("HELLO FROM SM : ",useremail);
   const navigate = useNavigate();
   const [studentsData, setStudentsData] = useState([]); */

 /**  const fetchDetails = async () => {
    try {
       const res = await axios.get(`http://localhost:8080/api/auth/guide/getidbymail/${useremail}`);
       const guideId = res.data;
 
       const ddata = await axios.get(`http://localhost:8080/api/auth/dissertations/getmyguidedissertation/${guideId}`);
       
       if (ddata.data !== "No Record Available Currently") {
          const studentIds = ddata.data.map(student => student.studentId);
          const studentsDetailsPromises = studentIds.map(id => axios.get(`http://localhost:8080/api/auth/student/${id}`));
          const studentsDetailsResponses = await Promise.all(studentsDetailsPromises);
          const studentsDetails = studentsDetailsResponses.map(response => response.data);
          setStudentsData(studentsDetails);
       }
       else {
          setStudentsData([]);
       }
    } catch (error) {
       console.error('Error fetching details:', error);
    }
 }; */
 const students = [
   { name: 'Student 1', thesis: 'Thesis Topic 1', branch:"CSE", email:'stu1@gmail.com',img:'https://thumbs.dreamstime.com/b/portrait-female-student-standing-college-building-portrait-female-student-standing-college-building-104866088.jpg' },
   { name: 'Student 2', thesis: 'Thesis Topic 2', branch:"Data Science", email:'stu2@gmail.com',img:'https://offertabs.s3.amazonaws.com/offer/qy9s4z/large/810_1920_6095afa41d80b-SeniorPic.JPG' },
   { name: 'Student 3', thesis: 'Thesis Topic 3', branch:"AL", email:'stu3@gmail.com',img:'https://purepng.com/public/uploads/large/purepng.com-female-studentstudenteducationalinstitutionstudentsuniversity-studentschoolfemale-student-142152692239821ad6.png' },
   { name: 'Student 1', thesis: 'Thesis Topic 1', branch:"AL", email:'stu1@gmail.com',img:'https://thumbs.dreamstime.com/b/portrait-female-student-standing-college-building-portrait-female-student-standing-college-building-104866088.jpg' },
   { name: 'Student 2', thesis: 'Thesis Topic 2', branch:"ML", email:'stu2@gmail.com',img:'https://offertabs.s3.amazonaws.com/offer/qy9s4z/large/810_1920_6095afa41d80b-SeniorPic.JPG' },
   { name: 'Student 3', thesis: 'Thesis Topic 3', branch:"CSE", email:'stu3@gmail.com',img:'https://purepng.com/public/uploads/large/purepng.com-female-studentstudenteducationalinstitutionstudentsuniversity-studentschoolfemale-student-142152692239821ad6.png' },
  
];
 return (
    <div className="student_mentored">
       <h2>Student Mentored</h2>
       <div className="student_mentored_container">
          {students.length > 0 ? (
             students.map((student, index) => (
                <div className="student_mentored_card" key={index}>
                   <div className="student_mentored_img">
                      <img src={student.img} alt="" />
                   </div>
                   <div className="student_mentored_detail">
                      <h3>{student.name}</h3>
                      <p>Branch: {student.branch}</p>
                      <p>Topic: {student.thesis}</p>
                      <p>Email: {student.email}</p>
                   </div>
                   <div className="student_mentored_button">
                      <button>View More</button>
                   </div>
                </div>
             ))
          ) : (
             <div className="default_values">
                <h3>No records available</h3>
                {/* <p>Add some default content here.</p> */}
             </div>
          )}
       </div>
    </div>
 );
 
};

export default StudentMentored;
