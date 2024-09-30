import React, { useState, useEffect } from 'react';
import './GuideDashboard/GuideDashboard.css';
import { ProgressBar } from 'react-bootstrap';
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react';
import { useAuth } from '../../AuthContext';
import { FaChevronRight, FaCaretRight } from "react-icons/fa";
import axios from 'axios';
import { useParams,Link } from 'react-router-dom';
import { IoMdArrowBack } from 'react-icons/io';

const GuideProfile = () => {
  const [students, setStudents] = useState([]); // Single useState for all student info (names and progress)
  const [totalStudents, setTotalStudents] = useState('');
  const [image, setImage] = useState();
  const [guideDetails, setGuideDetails] = useState([]);
  const [college, setCollege] = useState({})
  const [department, setDepartment] = useState({})
  const {userRole} = useAuth()
  const { userId } = useParams();
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    fetchData();
    fetchEvents(formatDate(new Date()));
  }, [userId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/${userId}/guide`);
      const guide = response.data[0]


      const image = guide.image;

      setGuideDetails(guide)

      console.log('g', guideDetails)
      setImage(image);

      const { collegeId, departmentId } = guide;

      const collegeResponse = await axios.get(`http://localhost:5000/show/colleges/${collegeId}`);
      setCollege(collegeResponse.data[0]);

      const departmentResponse = await axios.get(`http://localhost:5000/${collegeId}/departments/${departmentId}`);
      setDepartment(departmentResponse.data[0]);

      const studentResponse = await axios.get(`http://localhost:5000/guideId/${userId}/dissertations`);
      const total = (studentResponse.data.length);
      //console.log(total)
      setTotalStudents(total)
      // console.log(totalStudents)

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

  const formatDate = (date) => {
    if (!(date instanceof Date)) {
      date = new Date(date)
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-indexed
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const fetchEvents = async (day) => {
    const date = formatDate(day)
    try {
      const response = await axios.get(`http://localhost:5000/${userId}/schedule/${date}`);
      setTasks(response.data)
      console.log(response.data)
    } catch (error) {
      message.error('Error fetching day data:', error);
    }
  };

  const workingStudentsCount = students.filter((student) => student.status !== 'Completed').length;

  const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

  const img = cld
    .image(`${image}`)
    .format('auto')
    .quality('auto')
    .resize(auto().gravity(autoGravity()).width(500).height(500));

  return (
 
      <div className="Guide_Dashboard guide-profile-req">
        
        <Link to={`/${userId}/studentdashboard/requestguidepage`}><IoMdArrowBack style={{left:0}}/></Link>
        <h3>About Guide {guideDetails.name}</h3>
        {loading ? (
          <p>Loading...</p> // Show loading message
        ) : (
          <>
            <div className="profile_guide">
              <div className="guide_details">
                <div className="common-pg-profile-img">
                  <AdvancedImage cldImg={img} /></div>
                <div className="common-pg-profile-detail">
                  <h4>{guideDetails.name}</h4>
                  <p id="common-pg-field">{department.departmentName}: &nbsp; {college.collegeName}</p>
                  <p id="common-pg-college">{guideDetails.about}</p>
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


            </div>

            <div className='guide-task-stud'>
              <div className="guide-todays-task">
                <h6>Todays Schedule</h6>
                {tasks.events?.length > 0 || tasks.notes?.length > 0 ? (
                  <ul className='common-pg-today-task-ul'>
                    {/* Render events if they exist */}
                    {tasks.events && tasks.events.map((event) => (
                      <li key={event.eventId}>
                        <FaCaretRight />
                        <span>
                          {event.event}, {event.description} &nbsp;&nbsp;
                          {event.from} to {event.to}
                        </span>
                      </li>
                    ))}

                    {/* Render notes if they exist */}
                    {tasks.notes && tasks.notes.map((note) => (
                      <li key={note.noteId}>
                        <FaCaretRight />
                        <span>{note.note}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No tasks available for today.</p>
                )}

                {tasks.events?.length > 0 || tasks.notes?.length > 0 && (
                  <Link to={`schedule`}><button className="common-pg-view-all">View all <FaChevronRight /></button></Link>
                )}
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
              </div></div>
          </>
        )}
      </div>
  );
};

export default GuideProfile;
