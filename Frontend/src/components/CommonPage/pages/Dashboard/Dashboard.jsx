import { Link, useParams } from "react-router-dom";
// import 'bootstrap/dist/css/bootstrap.min.css'
import './dashboard.css'
import CircularProgressBar from "../Progress/CircularProgressBar";
import { FaChevronRight, FaCaretRight } from "react-icons/fa";
import Photo1 from '../../../RequestConnection/face.jpg';
import Lottie from 'react-lottie';
import animationData from './Student.json';
import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from '../../../../AuthContext';

const Profile = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState([]);
  const [completeTasks, setCompleteTasks] = useState(0);
  const [totalTasks, setTotalTasks] = useState(0);
  const [credits, setCredits] = useState(0);
  const [totalCredits, setTotalCredits] = useState(0);
  const [studentDetails, setStudentDetails] = useState({});

  const { studentid } = useParams();
  const { userRole } = useAuth();
  console.log("Role : ", userRole);
  console.log("student id coming from dashboard : ", studentid);
  useEffect(() => {
    fetchStudent();
  }, [studentid]);

  const fetchStudent = async () => {
    try {
      console.log("Checking id : ", studentid);
      const dissresp = await axios.get(`http://localhost:8080/api/auth/dissertations/getmydissertation/${studentid}`);
      console.log(dissresp.data);

      const studentval = dissresp.data.studentId;
      console.log("STUDENT FROM DISSERTATION : ", studentval);

      const stdresp = await axios.get(`http://localhost:8080/api/auth/student/getmongoid/${studentval}`);
      console.log(stdresp.data);



      // Calculate end date
      const endDate = new Date(
        new Date(studentDetails.dstart).getTime() + 365 * 24 * 60 * 60 * 1000
      );

      // Calculate difference in milliseconds between end date and today's date
      const timeDifference = endDate.getTime() - new Date().getTime();

      // Convert milliseconds to days
      const daysRemaining = Math.ceil(timeDifference / (1000 * 60 * 60 * 24));
      console.log("TIME : ", daysRemaining);

      setStudentDetails({
        name: stdresp.data.name,
        branch: stdresp.data.branch,
        dname: dissresp.data.dissertationName,
        ddesc: dissresp.data.dissertationDesc,
        dstart: dissresp.data.drtstartDate,
        dend: endDate,
        drem: daysRemaining,
        image: stdresp.data.image_url
      });

    }
    catch (error) {
      console.log("Error while fetching student details in common page dashboard :", error);
    }
  };


  const day = 75;
  const totalDays = 300;

  const fetchEvents = async () => {
    try {
      const currentDate = new Date(); // Get the current date
      const response = await fetch(`http://localhost:8080/${studentid}/studentguide/schedule`);
      const data = await response.json();

      const formattedDate = currentDate.toLocaleDateString('en-GB', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).replace(/\//g, '-');
      console.log(formattedDate)

      const formattedDateForComparison = formattedDate.split('-').reverse().join('-');

      if (data) {
        const filteredEvents = data.filter(item => {
          if (item.event && item.from && item.to) {
            const eventFromDate = new Date(item.from);
            const eventToDate = new Date(item.to);
            return formattedDateForComparison >= eventFromDate.toISOString().slice(0, 10) &&
              formattedDateForComparison <= eventToDate.toISOString().slice(0, 10);
          }
          return false;
        }).slice(0, 3); // Limit the number of events to 3

        const filteredNotes = data.filter(item => {
          if (item.notes) {
            // const noteDate = new Date(item.date);
            // return formattedDateForComparison === noteDate.toISOString().slice(0, 10);
            const noteDate = new Date(item.date);
            noteDate.setDate(noteDate.getDate() - 1); // Subtract one day
            eventDates.push(noteDate.toDateString());
          }
          return false;
        }).slice(0, 3);

        const filteredTasks = [...filteredEvents, ...filteredNotes];

        if (filteredTasks.length > 0) {
          console.log('Tasks from API:', filteredTasks); // Log the tasks if they exist
          setTasks(filteredTasks);
        } else {
          console.log('No tasks found for the selected day');
          setTasks([]);
        }
      } else {
        console.log('No events or notes found in the response');
        setTasks([]);
      }
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);



  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await fetch(`http://localhost:8080/${studentid}/progress`);
        if (!response.ok) {
          throw new Error('Failed to fetch tasks');
        }
        const progresses = await response.json();
        setProgress(progresses);
      } catch (error) {
        console.error('Error fetching tasks:', error);
      }
    };

    fetchTasks();
  }, [studentid]);
  useEffect(() => {
    let total = progress.length;

    let complete = 0;
    let credit = 0;
    let totalCredit = 0
    tasks.forEach(task => {
      if (task.approvalStage === 'Approved') {
        complete++;
      }
      credit += task.revCredits;
      totalCredit += task.maxCredits;
      setTotalCredits(totalCredit);
      setCredits(credit);
      setCompleteTasks(complete);
      setTotalTasks(total);
    });
  })

  const pendingTasks = totalTasks - completeTasks;
  const completeProgress = (completeTasks / totalTasks) * 100 || 0;
  const pendingProgress = (pendingTasks / totalTasks) * 100 || 0;
  const creditProgress = (credits / totalCredits) * 100 || 0;
  const overallProgress = (((completeProgress) + (pendingProgress * 0.5) + (creditProgress * 2)) / 3).toFixed(2);

  return (
    <div className="common-pg-contents">
      <div className="common-pg-dashboard-nav">
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              {/* <Link to={`/studentdashboard/${studentid}`}>Student</Link> */}
              {userRole === 'guide' ? (
                <Link to="#">Student</Link>

              ) : (
                <Link to={`/studentdashboard/${studentid}`}>Student</Link>

              )}
            </li>
            <li className="breadcrumb-item active" aria-current="page">Dissertation</li>
          </ol>
        </nav></div>
      <div className="common-pg-dashboard-content row">

        <div className=' common-pg-project-div col-xl-6 col-lg-6 col-sm-12 col-xs-12'>
          <div className=" common-pg-student-name">
            <div className="common-pg-profile-img"><img src={Photo1} alt="" className="common-pg-profile-pic" /></div>
            <div className="common-pg-profile-detail">
              <h4>name</h4>
              <p id="common-pg-field">branch</p>
              <p id="common-pg-college">Maharaja Sayajirao University</p>
            </div>

          </div>

          <div className=" common-pg-project-details">
            <h4>Title</h4>
            <p style={{ fontWeight: "bold" }}>Description </p>
            <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Et iusto amet architecto officia atque maxime tempore, repellat eius vitae pariatur temporibus maiores aspernatur, nesciunt quia velit itaque a quisquam consectetur recusandae similique consequuntur! Quaerat tempora fugiat omnis et facere fuga ullam, accusamus enim tempore in qui debitis reprehenderit recusandae cupiditate. Lorem, ipsum dolor sit amet consectetur adipisicing elit. Libero dolorum, vel quia quod recusandae blanditiis ex a adipisci obcaecati ipsa laborum, reiciendis error aperiam labore voluptatibus saepe architecto eum quasi ullam incidunt magnam dicta cumque sed inventore. Eos vero quo aliquid a fuga itaque nihil voluptatum quisquam eaque, laborum excepturi doloribus neque sunt in. Distinctio, debitis? Temporibus dignissimos dolor exercitationem accusamus culpa! Voluptatum provident delectus libero numquam corporis dolores sint debitis voluptatem, dignissimos aliquid cupiditate maiores quo nam eligendi quas impedit nemo laudantium, adipisci iste et totam accusamus? Nihil aliquid maxime ea quibusdam ipsam voluptates libero inventore vel excepturi dolores. Lorem ipsum dolor sit amet consectetur adipisicing elit. Deleniti aliquid sunt numquam blanditiis eius dicta sed quo ex temporibus asperiores, cupiditate unde eos, non quia. Soluta cupiditate voluptatum, sequi tenetur eaque aperiam obcaecati a atque nemo nam id? Minima sapiente dolores eligendi! Dolorum, commodi nisi incidunt quod quis eligendi ab!</p>
            <p><span style={{ fontWeight: "bold" }}>Start Date:</span> <span>{new Date(studentDetails.dstart).toLocaleDateString('en-US', {
              day: 'numeric',
              month: 'long',
              year: 'numeric'
            })}&nbsp;&nbsp;&nbsp;</span> <span style={{ fontWeight: "bold" }}>End Date: </span>{" "}
              <span>
                {new Date(
                  new Date(studentDetails.dstart).getTime() + 365 * 24 * 60 * 60 * 1000
                ).toLocaleDateString("en-US", {
                  day: "numeric",
                  month: "long",
                  year: "numeric"
                })}
              </span></p>
          </div>

          <div className="common-pg-todays-task">
            <h6>Todays Schedule</h6>
            {tasks.length > 0 ? (
              <ul className='common-pg-today-task-ul'>
                {tasks.map((task) => (
                  task.event ? (
                    <li key={task.id}><FaCaretRight /><span>task.event, task.description &nbsp; &nbsp; {new Date(task.from).toISOString().slice(11, 16)} to {new Date(task.to).toISOString().slice(11, 16)}</span></li>
                  ) : (
                    <li key={task.id}><FaCaretRight /><span>task.notes</span></li>
                  )
                ))}
              </ul>
            ) : (
              <p>No events for today</p>
            )}
            {tasks.length > 0 && (
              <Link to={`schedule`}><button className="common-pg-view-all">View all <FaChevronRight /></button></Link>
            )}
          </div>

          {/* <div className="common-pg-project-overviews col-sm-12 col-md-2 col-lg-2">Project: <p id="common-pg-project-name">{studentDetails.dname}</p></div> */}
          {/* <div className="common-pg-project-overviews col-sm-12 col-md-2 col-lg-2">
            <div className="common-pg-calender-icon">
              <span className="common-pg-handle-one"></span>
              <span className="common-pg-handle-two"></span>
              <div className="common-pg-block"></div>
              <div className="common-pg-day-left">{studentDetails.drem}</div>
            </div>
            <p>days remaining</p>
          </div>
 */}

        </div>
        <div className='common-pg-additional-div col-lg-6 col-sm-12 col-xs-12 col-xl-6'>
          <div className="common-pg-progress-block" id='common-pg-progress-block-1'>Lorem ipsum dolor, sit amet consectetur adipisicing elit. Ratione, perferendis. Lorem ipsum dolor sit, amet consectetur adipisicing elit. Impedit, cumque vero. Maiores, omnis! Officia ea, labore vitae nesciunt qui iure repudiandae velit eius repellendus at accusamus consequuntur vero mollitia hic?</div>
          <div className="common-pg-progress-block" id='common-pg-progress-block-2'>Lorem ipsum dolor sit amet, consectetur adipisicing elit. Explicabo, fugiat. Lorem ipsum, dolor sit amet consectetur adipisicing elit. Labore necessitatibus ea consequatur fugit quis dolor quo. Distinctio velit quibusdam totam facere ab voluptate dolores dicta, quae molestiae deserunt et obcaecati.</div>
          <div className="common-pg-progress-block" id='common-pg-progress-block-3'>Lorem ipsum dolor sit amet consectetur adipisicing elit. Tempore, est? Lorem ipsum, dolor sit amet consectetur adipisicing elit. Labore necessitatibus ea consequatur fugit quis dolor quo. Distinctio velit quibusdam totam facere ab voluptate dolores dicta, quae molestiae deserunt et obcaecati.</div>
          {/* <div className="common-pg-task-details row">
            <div className=" common-pg-overall-progress col-sm-12 col-md-6 col-lg-6">
              <div class="common-pg-wrapper">
                <div class="common-pg-lid one"></div>
                <div class="common-pg-lid two"></div>
                <div class="common-pg-envelope">Overall Progress</div>
                <div class="common-pg-letter">

                  <p style={{ display: 'flex', justifyContent: 'center' }}><CircularProgressBar percentage={overallProgress} /></p>

                </div>
              </div>
            </div>
            <div className="common-pg-todays-task col-sm-12 col-md-6 col-lg-6">
              <h6>Todays Schedule</h6>
              {tasks.length > 0 ? (
                <ul className='common-pg-today-task-ul'>
                  {tasks.map((task) => (
                    task.event ? (
                      <li key={task.id}><FaCaretRight /><span>task.event, task.description &nbsp; &nbsp; {new Date(task.from).toISOString().slice(11, 16)} to {new Date(task.to).toISOString().slice(11, 16)}</span></li>
                    ) : (
                      <li key={task.id}><FaCaretRight /><span>task.notes</span></li>
                    )
                  ))}
                </ul>
              ) : (
                <p>No events for today</p>
              )}
              {tasks.length > 0 && (
                <Link to={`schedule`}><button className="common-pg-view-all">View all <FaChevronRight /></button></Link>
              )}
            </div>

          </div> */}
        </div>
      </div>
    </div>)
};

export default Profile;
