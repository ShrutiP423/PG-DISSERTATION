import React, { useState, useEffect } from 'react';
import './GuideDashboard.css';
import { ProgressBar } from 'react-bootstrap';
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react';
import { useAuth } from '../../../AuthContext';
import axios from 'axios';

const GuideDashboard = () => {
  const [students, setStudents] = useState([]); // Single useState for all student info (names and progress)
  const [totalStudents, setTotalStudents]=useState({});
  const [image, setImage] = useState();
  const [Gname,setGname]=useState({});
  const { userId } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`http://localhost:5000/${userId}`);
        const name=response.data[0].name;
        setGname(name)
        setImage(response.data[0].image);

        const studentResponse = await axios.get(`http://localhost:5000/guideId/${userId}/dissertations`);
        const total= (studentResponse.data.length);
        //console.log(total)
        setTotalStudents(total)
        //console.log(totalStudents)
        
        const fetchedStudents = studentResponse.data.filter(student => (student.status).toUpperCase() !== 'COMPLETED') || [];

        // Fetch student details (name) and progress for each student
        const studentPromises = fetchedStudents.map(async (student) => {
          try {
            // Fetch student name
            const studentDetailsResponse = await axios.get(`http://localhost:5000/${student.studentId}/student`);
            const studentName = studentDetailsResponse.data[0].name;
            

            // Fetch student progress
            const progressResponse = await axios.get(`http://localhost:5000/progress/${student.studentId}`);
            const { creditsAchievedSum, totalCreditsSum } = progressResponse.data[0];
            const progress = totalCreditsSum > 0 ? (creditsAchievedSum / totalCreditsSum) * 100 : 0;

            return {
              studentId: student.studentId,
              name: studentName, // Include name
              progress: progress.toFixed(2), // Include progress
            };
          } catch (error) {
            console.error(`Error fetching details for studentId: ${student.studentId}`, error);
            return null; // In case of an error, return null
          }
        });

        const studentResults = await Promise.all(studentPromises);
        const validStudents = studentResults.filter(student => student !== null); // Filter out any null results
        setStudents(validStudents); // Set combined student data

      } catch (error) {
        console.error(error);
      }
      setLoading(false);
    };

    fetchData();
  }, [userId]);

  const workingStudentsCount = students.filter((student) => student.status !== 'Completed').length;

  const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

  const img = cld
    .image(`${image}`)
    .format('auto')
    .quality('auto')
    .resize(auto().gravity(autoGravity()).width(500).height(500));

  return (
    <div className='common-pg-contents'>
      <div className="Guide_Dashboard">
        <h2>Guide Dashboard</h2>
        {loading ? (
          <p>Loading...</p> // Show loading message
        ) : (
          <>
            <div className="profile_guide">
              <div className="img_guide">
                <AdvancedImage cldImg={img} />
              </div>
              <div className="name_guide">
                <h3>{Gname}</h3>
              </div>
            </div>

            <div className="Guide_Dashboard_overview">
              <div className="Guide_Dashboard_item">
                <h3>Total Students mentored</h3>
                <p>{totalStudents}</p>
              </div>
              <div className="Guide_Dashboard_item">
                <h3>Currently Working Students</h3>
                <p>{workingStudentsCount}</p>
              </div>
            </div>

            <div className="Guide_Dashboard_progress_section">
              <h2>Student Progress</h2>
              {students.length === 0 ? (
                <p>No students currently working</p>
              ) : (
                students.map((student) => (
                  <div key={student.studentId} className="Guide_Dashboard_student_progress">
                    <h4>{student.name || student.studentId}</h4> {/* Display student name */}
                    <ProgressBar now={student.progress || 0} label={`${student.progress || 0}%`} />
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default GuideDashboard;
