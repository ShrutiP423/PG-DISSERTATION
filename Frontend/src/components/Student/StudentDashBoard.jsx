
import React, { useEffect, useState } from "react";
import "./StudentDashboard.css";
import img1 from "../../assests/techo-home.png";
import { FaChalkboardTeacher, FaUserEdit } from "react-icons/fa";
import { PiStudentFill } from "react-icons/pi";
import { HiTrendingUp } from "react-icons/hi";
import { GrTemplate } from "react-icons/gr";
import { SiGoogleforms } from "react-icons/si";
import axios from "axios";
import { Link } from 'react-router-dom';
import { useParams } from "react-router-dom";
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react';


import Sidebar from "../CommonPage/UI/Sidebar/Sidebar";
import { studentbardata } from "../CommonPage/UI/Sidebar/sidebardata";
import { useAuth } from "../../AuthContext";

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


  const { studentId } = useParams();
  console.log(studentId);
  const { userId } = useAuth()
  const hideCalendar = () => {
    setShowCalendar(false);
  };
  const today = new Date();
  const showCalendarAgain = () => {
    setShowCalendar(true);
  };
  let count = 0;
  /** useEffect(() => {
     const fetchNotification = async () => {
       try {
         const res = await axios.get('http://localhost:5000/xyz/studentguide/schedule/events');
         setEvents(res.data);
         console.log(events.length)
         events.forEach(async date => {
           const to = new Date(date.to);
           //const formattedDate = `${today.getFullYear()}-${(today.getMonth()+1) < 10 ? '0' : ''}${(today.getMonth()+1)}-${today.getDate() < 10 ? '0' : ''}${today.getDate()}`;
           if (today > to && !date.completionStatus && date.notify) {
             console.log(date.completionStatus)
             console.log(date.notify);
             console.log(date.event);
             count++;
             const notification = {
               senderId: 'xyz',
               receiverId: 'xyz',
               createdAt: today,
               type: `${date.event} date passed!!`,
               link: `Event added`
             }
 
     /**        try {
               const getNotification = async () => {
                 const res = await axios.get('http://localhost:8080/api/auth/notification/receiverId/abc@gmail.com');
                 setNotify(res.data);
                 console.log(notify);
                 notify.forEach(async send => {
                   console.log(send.type);
                 });
               }
               getNotification();
             } catch (error) {
               console.log(error)
             } */


  /**notify.forEach(async data=>{
     if(data.type==(`${date.event} date passes!!`)){
      const response=axios.post('http://localhost:8080/api/auth/notification',notification);
      console.log((await response).data);       
        console.log('notify!!');
     }
  }); 

}
console.log(count);
})
} catch (error) {
console.log(error);
}

};
fetchNotification();

}, []) */

  useEffect(() => {
    const fetchStudentDetails = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/${userId}/student`);
        setstudentDetails(response.data[0]);
        setImage(response.data[0].image);

        const collegeId = response.data[0].collegeId;
        const departmentId = response.data[0].departmentId

        const collegeResponse = await axios.get(`http://localhost:5000/show/colleges/${collegeId}`);
        setCollege(collegeResponse.data[0]);

        const departmentResponse = await axios.get(`http://localhost:5000/${collegeId}/departments/${departmentId}`);
        setDepartment(departmentResponse.data[0]);
        // Fetching dissertation details
        const dissertationResponse = await axios.get(`http://localhost:5000/${userId}/dissertation`);
        const dissertationData = dissertationResponse.data[0];
        setDissertation(dissertationData);

        // Step 1: Guide assigned
        if (dissertationData?.guideId) {
          setT1(1);
        }

        // Step 2: Submission done
        const submissionResponse = await axios.get(`http://localhost:5000/${userId}/submissions`);
        console.log(submissionResponse)
        if (submissionResponse.data && submissionResponse.data.length > 0) {
          setT2(1);
        }

        // Step 3: Halfway through dissertation time
        const startDate = new Date(dissertationData.startDate);
        const endDate = new Date(dissertationData.endDate); // Assuming you have an end date
        const currentDate = new Date();

        const totalDuration = endDate - startDate;
        const elapsedDuration = currentDate - startDate;

        if (elapsedDuration >= totalDuration / 2) {
          setT3(1);
        }

        // Step 4: Dissertation completed
        if (dissertationData.status === "Complete") {
          setT4(1);
        }

      } catch (error) {
        console.error(error);
      }
    };

    fetchStudentDetails();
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


  /* const fetchstudentDetails = async () => {
     try {
       console.log("Hello before api");
       const response = await axios.get(
         `http://localhost:8080/api/auth/dissertations/getmydissertation/${studentId}`
       );
       if (response.status === 200) {
         console.log("RESPONSE : ", response.data);
 
         const stdemail = await axios.get(
           `http://localhost:8080/api/auth/student/getuseremail/${studentId}`
         );
         console.log("EMAIL KE LIYE DATA : ", stdemail.data);
         const smail = stdemail.data;
 
         const std = await axios.get(
           `http://localhost:8080/api/auth/student/getstd/${smail}`
         );
         console.log("EMAIL SE FETCHED DATA : ", std.data);
 
         const name = std.data.name;
 
 
         const currentTime = new Date().getHours();
 
         if (currentTime >= 6 && currentTime < 12) {
           setGreeting('Good Morning!');
         } else if (currentTime >= 12 && currentTime < 18) {
           setGreeting('Good Afternoon!');
         } else {
           setGreeting('Good Evening!');
         }
 
 
         const dissresp = await axios.get(`http://localhost:8080/api/auth/dissertations/getmydissertation/${studentId}`)
         console.log(dissresp.data);
 
         setstudentDetails({
           ...response.data,
           stdname: name,
           dname: dissresp.data.dissertationName,
           dguide: dissresp.data.guideId,
           dstart: dissresp.data.drtstartDate,
           dstatus: dissresp.data.dissertationStatus,
           image: std.data.image_url
         });
 
         const email = await axios.get(`http://localhost:8080/api/auth/student/getstudentemail/for/${studentId}`);
         console.log("EMAIL : ", email.data);
 
         const notiresp = await axios.get(`http://localhost:8080/api/auth/notification/receiverId/${email.data}`);
         console.log("NOTIFICATION : ", notiresp.data);
         const val = notiresp.data.length;
 
         // Assuming `notificationTime` is the time when the notification was received
         const notificationTime = new Date(notiresp.data.createdAt); // Example notification time
 
         // Get the current time
         const currenttime = new Date();
 
         // Calculate the difference in milliseconds
         const timeDifference = currenttime - notificationTime;
 
         // Convert the time difference to minutes
         const minutesPassed = Math.floor(timeDifference / (1000 * 60)); // 1000 milliseconds = 1 second, 60 seconds = 1 minute
 
         console.log(`Time passed since notification: ${minutesPassed} minutes`);
 
 
         if (val != 0) {
           setNotification({
             sender: notiresp.data.senderId,
             type: notiresp.data.type,
             time: minutesPassed
           });
         }
         else {
           setNotification({
             ...notification,
             msg: "NO Notifications"
           })
         }
 
         console.log("in timeline");
         const diss = await axios.get(`http://localhost:8080/api/auth/dissertations/getmydissertation/${studentId}`);
         console.log("Timeline 1 : ", diss.data);
 
         const dissdata = diss.data;
 
         if (dissdata === "NO DISSERTATION") {
           setT1(0);
           setT2(1);
           setT3(1);
           setT4(1);
 
           // console.log("IN TIMELINE 1");
           // console.log("t1 : ",t1);
           // console.log("t2 : ",t2);
           // console.log("t3 : ",t3);
           // console.log("t4 : ",t4);
         }
         else {
           setT1(1);
           setT2(0);
           setT3(0);
           setT4(0);
         }
 
 
         const start = await axios.get(`http://localhost:8080/submissions/${studentId}`);
         console.log("Timeline 2 : ", start.data);
 
         const startdata = start.data;
 
         if (startdata === "Submission Exist") {
           setT1(1);
           setT2(1);
           setT3(0);
           setT4(0);
         }
         else {
           if (t1 === 1) {
             setT1(1);
             setT2(0);
             setT3(0);
             setT4(0);
           }
           else {
             setT1(0);
             setT2(1);
             setT3(1);
             setT4(1);
 
             // console.log("IN TIMELINE 2");
             // console.log("t1 : ",t1);
             // console.log("t2 : ",t2);
             // console.log("t3 : ",t3);
             // console.log("t4 : ",t4);
           }
         }
 
 
         const dateval = diss.data.drtstartDate;
         const sdate = new Date(dateval);
         const today = new Date();
         const checkdate = sdate - today;
         const monthsPassed = Math.floor(checkdate / (1000 * 60 * 60 * 24 * 30.436875));
         console.log("Timeline 3 : ", monthsPassed);
 
         if (monthsPassed >= 6) {
           setT1(1);
           setT2(1);
           setT3(1);
           setT4(0);
         }
         else {
           if (t1 === 1 && t2 === 1) {
             setT1(1);
             setT2(1);
             setT3(0);
             setT4(0);
           }
           else {
             setT1(0);
             setT2(1);
             setT3(1);
             setT4(1);
 
             // console.log("IN TIMELINE 3");
             // console.log("t1 : ",t1);
             // console.log("t2 : ",t2);
             // console.log("t3 : ",t3);
             // console.log("t4 : ",t4);
           }
         }
 
         const approval = await axios.get(`http://localhost:8080/${studentId}/progress`);
         console.log("Timeline 4 : ", approval.data);
 
         const size = approval.data.length;
         let count = 0;
 
         const approvaldata = approval.data;
 
         approvaldata.forEach(t => {
 
           if (t.approvalStage === "Approved") {
             count++;
           }
         });
 
         if (count > 0 && count == size) {
           setT1(1);
           setT2(1);
           setT3(1);
           setT4(1);
 
           const ans = await axios.put(`http://localhost:8080/api/auth/dissertations/`)
 
           //       console.log("IN TIMELINE 4");
           // console.log("t1 : ",t1);
           // console.log("t2 : ",t2);
           // console.log("t3 : ",t3);
           // console.log("t4 : ",t4);
         }
         else {
           if (t1 === 1 && t2 === 1 && t3 === 1) {
             setT1(1);
             setT2(1);
             setT3(1);
             setT4(0);
           }
           else {
             setT1(0);
             setT2(1);
             setT3(1);
             setT4(1);
 
             // console.log("IN TIMELINE 4");
             // console.log("t1 : ",t1);
             // console.log("t2 : ",t2);
             // console.log("t3 : ",t3);
             // console.log("t4 : ",t4);
           }
         }
 
         // setT1(0);
         // setT2(1);
         // setT3(1);
         // setT4(1);
 
       } else if (response.status === 404) {
         console.log(response.data);
         setstudentDetails(null); // or set empty object based on your requirements
       }
     } catch (error) {
       console.log("Error while fetching studentDetails in student dashboard:", error);
     }
   };
 */
  const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

  const img = cld
    .image(`${image}`)
    .format('auto')
    .quality('auto')
    .resize(auto().gravity(autoGravity()).width(500).height(500));


  return (
    <div className="common-pg-contents">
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
                <Link to={`schedule`}><button className="common-pg-view-all">View all <FaChevronRight /></button></Link>
              )}
            </div>
          </div>
          <hr></hr>
          <h4 className="sd-dhead"></h4>


          <section className="sd-currently-working">
            <div className="sd-notititle">{dissertation?.topic || "About"}</div>
            <br />
            <div className="sd-notibody">Name :  &nbsp;<span>{studentDetails?.name || "Student Name"}</span></div>
            <br />
            <div className="sd-notibody">PRN : &nbsp;<span>{studentDetails?.prn || "prn"}</span></div>
            <br />
            <div className="sd-notibody">Department :  &nbsp;<span>{department.departmentName || "depart"}</span></div>
            <br />
            <div className="sd-notibody">College :  &nbsp;<span>{college.collegeName || "clg"}</span></div>
            <br />
            <div className="sd-notibody">Status :  &nbsp;<span>{dissertation?.status || "status of dissertation"}</span></div>

            <br />

          </section>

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
        {/* )} */}
      </div>
    </div>
  );
};

export default StudentDashboard;
