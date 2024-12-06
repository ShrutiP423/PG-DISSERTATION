
import React, { useEffect, useState } from "react";
import "./StudentDashboard.css";
import axios from "axios";
import { Link } from 'react-router-dom';
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react';
import PublishModal from "./PublishModal";
import { useAuth } from "../../AuthContext";
import {IoIosAddCircle, IoIosInformationCircle, IoIosMore, IoIosPin, IoIosReturnRight} from 'react-icons/io'
import { FaCaretRight } from "react-icons/fa";
import { ClipLoader } from "react-spinners";

const StudentDashboard = () => {
  const [showCalendar, setShowCalendar] = useState(true);
  const [notify, setNotify] = useState([]);
  const [events, setEvents] = useState([]);
  const [studentDetails, setstudentDetails] = useState();
  const [dissertation, setDissertation] = useState();
  const [image, setImage] = useState();
  const [greeting, setGreeting] = useState();
  const [notification, setNotification] = useState();
  const [t1, setT1] = useState(0);
  const [t2, setT2] = useState(0);
  const [t3, setT3] = useState(0);
  const [t4, setT4] = useState(0);
  const [college, setCollege] = useState({})
  const [department, setDepartment] = useState({})
  const [tasks, setTasks] = useState([]);
  const [publish, setPublish] = useState({})
  const [isModalOpen, setModalOpen] = useState(false);
  const [loadingTool, setLoadingTool] = useState(true);

  const openModal = () => setModalOpen(true);
  const closeModal = () => setModalOpen(false);

  // const { studentId } = useParams();
  // console.log(studentId);
  const { userId } = useAuth()
  const hideCalendar = () => {
    setShowCalendar(false);
  };
  const today = new Date();
  const showCalendarAgain = () => {
    setShowCalendar(true);
  };
  let count = 0;
 

//   useEffect(() => {
//     const fetchStudentDetails = async () => {
//       try {
//         const response = await axios.get(`http://localhost:5000/${userId}/student`);
//         setstudentDetails(response.data[0]);
//         setImage(response.data[0].image);

//         console.log(studentDetails)

//         const collegeId = response.data[0].collegeId;
//         const departmentId = response.data[0].departmentId

//         const collegeResponse = await axios.get(`http://localhost:5000/show/colleges/${collegeId}`);
//         setCollege(collegeResponse.data[0]);

//         console.log(college)

//         const departmentResponse = await axios.get(`http://localhost:5000/${collegeId}/departments/${departmentId}`);
//         setDepartment(departmentResponse.data[0]);
//         console.log(department)
//         // Fetching dissertation details
//         const dissertationResponse = await axios.get(`http://localhost:5000/${userId}/dissertation`);
//         const dissertationData = dissertationResponse.data[0];
//         setDissertation(dissertationData);
// setLoadingTool(false)
//         // Step 1: Guide assigned
//         if (dissertationData?.guideId) {
//           setT1(1);
//         }

//         // Step 2: Submission done
//         // const submissionResponse = await axios.get(`http://localhost:5000/${userId}/submissions`);
//         // console.log(submissionResponse)
//         // if (submissionResponse.data && submissionResponse.data.length > 0) {
//         //   setT2(1);
//         // }

//         // // Step 3: Halfway through dissertation time
//         // const startDate = new Date(dissertationData.startDate);
//         // const endDate = new Date(dissertationData.endDate); // Assuming you have an end date
//         // const currentDate = new Date();

//         // const totalDuration = endDate - startDate;
//         // const elapsedDuration = currentDate - startDate;

//         // if (elapsedDuration >= totalDuration / 2) {
//         //   setT3(1);
//         // }

//         // // Step 4: Dissertation completed
//         // if (dissertationData.status === "Complete") {
//         //   setT4(1);
//         // }

//       } catch (error) {
//         console.error(error);
//       }
//     };

//     fetchPublish()

//     fetchStudentDetails();
//     fetchEvents(formatDate(new Date()));
//   }, [userId]);

useEffect(() => {
  const fetchStudentDetails = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/${userId}/student`);
      setstudentDetails(response.data[0]);
      setImage(response.data[0].image);

      const collegeId = response.data[0].collegeId;
      const departmentId = response.data[0].departmentId;

      // Fetch college details
      const collegeResponse = await axios.get(`http://localhost:5000/show/colleges/${collegeId}`);
      setCollege(collegeResponse.data[0]);

      // Fetch department details
      const departmentResponse = await axios.get(`http://localhost:5000/${collegeId}/departments/${departmentId}`);
      setDepartment(departmentResponse.data[0]);

      // Fetch dissertation details
      const dissertationResponse = await axios.get(`http://localhost:5000/${userId}/dissertation`);
      const dissertationData = dissertationResponse.data[0];
      setDissertation(dissertationData);

      // Step 1: Guide assigned
      if (dissertationData?.guideId) {
        setT1(1);
      }
    } catch (error) {
      console.error("Error fetching student details:", error);
    } finally {
      decrementLoading();
    }
  };

  const fetchPublish = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/${userId}/publish`);
      setPublish(response.data);
    } catch (error) {
      console.error("Error fetching publish data:", error);
    } finally {
      decrementLoading();
    }
  };

  const fetchEvents = async (day) => {
    const date = formatDate(day);
    try {
      const response = await axios.get(`http://localhost:5000/${userId}/schedule/${date}`);
      setTasks(response.data);
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      decrementLoading();
    }
  };

  // Helper function to manage loading state
  const decrementLoading = () => {
    loadingCount -= 1;
    if (loadingCount === 0) {
      setLoadingTool(false);
    }
  };

  let loadingCount = 3; // Adjust based on the number of fetch calls
  fetchStudentDetails();
  fetchPublish();
  fetchEvents(formatDate(new Date()));
}, [userId]);



  const formatDate = (date) => {
    if (!(date instanceof Date)) {
      date = new Date(date)
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-indexed
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // const fetchEvents = async (day) => {
  //   const date = formatDate(day)
  //   try {
  //     const response = await axios.get(`http://localhost:5000/${userId}/schedule/${date}`);
  //     setTasks(response.data)
  //     console.log(response.data)
  //   } catch (error) {
  //     message.error('Error fetching day data:', error);
  //   }
  // };

  // const fetchPublish = async () => {
  //   try {
  //     const response = await axios.get(`http://localhost:5000/${userId}/publish`)
  //     setPublish(response.data)
  //   } catch (error) {
  //     message.error({ content: 'Error fetching day data:', duration: 3 });
  //   }
  // }


  const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

  const img = cld
    .image(`${image}`)
    .format('auto')
    .quality('auto')
    .resize(auto().gravity(autoGravity()).width(500).height(500));


  return (
    <div className="common-pg-contents">
     
      {loadingTool ? (
                <>
                    <ClipLoader color="var(--secondary-color-1)" loading={loadingTool} size={50} className="loader" />
                    <p>Loading...</p>
                </>
            ) : (<>
        <div className="sd-main-bg"> 
          <section className="sd-addressing">
          <div className="common-pg-profile-img">
            <AdvancedImage cldImg={img} id='navbar-profile' /></div>
          <h2>Hello {studentDetails ? studentDetails.name : "Student"}, {greeting}</h2>
        </section>

        <div
          className="sd-main-content">
          <div className="sd-task-status">
            <div className="sd-status">
              <ul className="sd-step-wizard-list">
                <li className={`sd-step-wizard-item ${t1 === 0 ? 'sd-current-item' : ''}`}>
                  <span className="sd-progress-count">1</span>
                  <span className="sd-progress-label">Guide Assigned</span>
                </li>

                <li className={`sd-step-wizard-item ${t2 === 0 ? 'sd-current-item' : ''}`}>
                  <span className="sd-progress-count">2</span>
                  <span className="sd-progress-label">Started Working</span>
                </li>

                <li className={`sd-step-wizard-item ${t3 === 0 ? 'sd-current-item' : ''}`}>
                  <span className="sd-progress-count">3</span>
                  <span className="sd-progress-label">Dissertation Halfway</span>
                </li>

                <li className={`sd-step-wizard-item ${t4 === 0 ? 'sd-current-item' : ''}`}>
                  <span className="sd-progress-count">4</span>
                  <span className="sd-progress-label">Approved by Guide</span>
                </li>
              </ul>
            </div>

            <div className="common-pg-todays-task">
              <h6>Todays Schedule</h6>
              {tasks.events?.length > 0 || tasks.notes?.length > 0 ? (
                <ul className='common-pg-today-task-ul'>
                  {/* Render events if they exist */}
                  {tasks.events && tasks.events.map((event) => (
                    <li key={event.eventId}>
                      <FaCaretRight />
                      <span>
                        {event.event}, {event.description} &nbsp;&nbsp;
                        {new Date(event.from).toISOString().slice(11, 16)} to {new Date(event.to).toISOString().slice(11, 16)}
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
                <Link to={`schedule`}><button className="common-pg-view-all">View all <IoIosReturnRight /></button></Link>
              )}
            </div>
          </div>
          <hr></hr>
          <h4 className="sd-dhead"></h4>

          <div className="sd-current-publish">
            {publish.publish === 1 ? (<>
              {/* <button>Publish</button> */}
              <button onClick={openModal}>Publish</button>
              <PublishModal isOpen={isModalOpen} closeModal={closeModal} id={userId} name={studentDetails?.name || null} />
            </>
            ) : (
              <div></div>
            )}

            <section className="sd-currently-working">
              <div className="sd-notititle">{dissertation?.topic || "About"}</div>
              <br />
              <div className="sd-notibody">Name :  &nbsp;<span>{studentDetails?.name || "Student Name"}</span></div>
              <br />
              <div className="sd-notibody">PRN : &nbsp;<span>{studentDetails?.prn || "prn"}</span></div>
              <br />
              <div className="sd-notibody">Department :  &nbsp;<span>{department?.departmentName || "depart"}</span></div>
              <br />
              <div className="sd-notibody">College :  &nbsp;<span>{college.collegeName || "clg"}</span></div>
              <br />
              <div className="sd-notibody">Status :  &nbsp;<span>{dissertation?.status || "status of dissertation"}</span></div>

              <br />

            </section>
          </div>
          {/* {!showCalendar && (
          <button className="sd-bring-back-btn" onClick={showCalendarAgain}>
            Notifications
          </button>
        )}
      </div>

      {showCalendar && (
        <div className="sd-calendar">
          <h5>
            Notifications
            <button className="sd-close-btn" onClick={hideCalendar}>
              ×
            </button>
          </h5> */}

          {/* {notification && notification.length > 0 ? (
  notification.map((message, index) => (
    <div className="sd-card" key={index}>
      <div className="sd-img"></div>
      <div className="sd-textBox">
        <div className="sd-textContent">
          <p className="sd-h1">{message.sender}</p>
          <span className="sd-span">{message.time} ago</span>
        </div>
        <p className="sd-p">{message.type}</p>
        <div></div>
      </div>
    </div>
  ))
) : (
  <div>
    <p>No Notifications</p>
  </div> */}

          {/* )} */}



        </div>
        {/* )} */}  </div></>)}
    
    </div>
  );
};

export default StudentDashboard;
