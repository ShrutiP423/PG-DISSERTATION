

import { BrowserRouter as Router, Route, Routes } from "react-router-dom";

import './App.css'
import { useState } from "react";
import Navbar from './components/Layout/Navbar/navbar';
import { Navigate } from "react-router-dom";
import Home from './screens/home';
// import Chatbox from "./components/CommonPage/pages/Chat/chatbox";
import MainSignUp from './components/Regsiter/SignupPage/MainSignUp';
import Login from './components/Regsiter/LoginPage/Login';
import GuideSignUp from './components/Regsiter/SignupPage/GuideSignUp';
import StuGuideDashboard from './components/CommonPage/StuGuideDashboard';
import { useAuth } from './AuthContext';
import MainGuideDashboard from './components/Guide/MainGuideDashboard';
import StudentMainDashBoard from './components/Student/StudentMainDashboard'
import WebTeamMain from "./components/WebTeam/WebTeamMain";
// import Form from "./components/CommonPage/pages/ResearchWorkForm/Form";
// import Experts from "./components/PastWork/Experts";
import Template from "./components/Template/Template";
import Document from './components/Template/Document';
import StudentSignUp from "./components/Regsiter/SignupPage/StudentSignUp";
import ReferenceBookPage from "./components/LandingPage/ReferenceBooks/ReferenceBookPage";
import Faqs from './components/LandingPage/FAQS/Faqs';
import RequestGuide from './components/RequestConnection/RequestGuide'
import 'bootstrap/dist/css/bootstrap.min.css';
import AddTools from "./components/admin/AddTools";
import Tools from "./components/Reservation/Tools";
import ReservationForm from "./components/Reservation/ReservationForm";
import ReserveTools from "./components/Reservation/ReserveTools";
import RequestForm from './components/RequestConnection/RequestForm'
// import Profile from "./components/Layout/Profile";
import EditGuide from "./components/Guide/EditGuide";
import UserProfile from "./components/Layout/UserProfile";
import Plagiarism from "./components/Plagiarism/Plagiarism";
import Marksheet from "./components/CommonPage/pages/Marksheet/Marksheet";
import GuideProfile from './components/Guide/GuideProfile';
import React, { useEffect } from "react";
// import io from "socket.io-client";
import { ToastContainer, toast } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import TemplateForm from "./components/Template/TemplateForm";
import DepartmentForm from "./components/Forms/DepartmentForm";
import PastDissertation from "./components/PastWork/PastDissertation";
import AdminDashboard from "./components/admin/AdminDashboard";
import ToolsTable from "./components/admin/ToolsTable";
import AddedTemplates from "./components/admin/AddedTemplates";
import ToolAvailabilityCalendar from './components/Reservation/ToolAvailabilityCalendar'
import SuccessfulPayment from "./components/Reservation/SuccessfulPayment";
import UnsuccessfulPayment from "./components/Reservation/UnsuccessfulPayment";
import PaymentHistory from "./components/Reservation/PaymentHistory";
import AdminMainDashboard from './components/admin/AdminMainDashboard'
import AddedDepartments from "./components/admin/AddedDepartments";
import AddDepartments from "./components/admin/AddDepartments";
import TopicsDisplay from './components/Topics/TopicsDisplay'
import UpdateTools from "./components/admin/UpdateTools";
// import { useEffect, useState } from "react";
// import { ToastContainer, toast } from "react-toastify";
import io from "socket.io-client";


const App = () => {
  const [user, setUser] = useState();
  const { authenticated, userRole, useremail, userId, admin, loading } = useAuth();
  const [socket, setSocket] = useState(null);

  if (loading) {
    return <div>Loading...</div>; // Show loading while fetching user role
  }

  useEffect(() => {
    // Initialize socket connection
    const newSocket = io("http://localhost:3000"); // Adjust the URL based on your backend setup
    setSocket(newSocket);
  
    // Listen for "newNotification" event
    newSocket.on("newNotification", (notification) => {
      toast.info(`Upcoming Deadline: ${notification.message}`, {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    });
  
    return () => {
      // Cleanup on unmount
      newSocket.disconnect();
    };
  }, []);
  useEffect(() => {
    // Fetch initial notifications if authenticated
    if (authenticated && userId) {
      fetch(`/api/notifications/${userId}`)  // Adjust API endpoint as necessary
        .then(response => response.json())
        .then(data => {
          data.notifications.forEach(notification => {
            toast.info(`Upcoming Deadline: ${notification.message}`, {
              position: "top-right",
              autoClose: 5000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
            });
          });
        })
        .catch(err => console.error("Error fetching notifications", err));
    }
  }, [authenticated, userId]);


  return (
    <Router>
      <Navbar />
      <ToastContainer />

      <Routes>
        <Route path="/:toolid/editTools" element={<UpdateTools/>}/>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/allTools" element={<ToolsTable />} />
        <Route exact path="/addTools" element={<AddTools />} />
        <Route exact path="/templates" element={<Template />} ></Route>
        <Route path="/admin/addedTemplates" element={<AddedTemplates />} />
        <Route path='/:adminId/templates/add' element={<TemplateForm />}> </Route>
        <Route path='/department_form' element={<DepartmentForm />}></Route>
        {/* <Route path='/topics' element={<TopicsDisplay/>}></Route> */}

        {authenticated && userRole === 'Guide' ? (
          <Route path="/signup/guide/:userId" element={<GuideSignUp />} />
        ) : (
          <Route path="/signup/guide/:userId" element={<Navigate to="/login" />} />
        )}

        {authenticated && userRole === 'Student' ? (
          <Route path="/signup/student/:userId" element={<StudentSignUp />} />
        ) : (
          <Route path="/signup/student/:userId" element={<Navigate to="/login" />} />
        )}

        <Route exact path={`/:userId/admin/*`} element={<AdminMainDashboard />} />

        {authenticated && admin ? (
          <Route exact path={`/:userId/admin/*`} element={<AdminMainDashboard />} />
        ) : (
          <Route path="/:userId/admin/*" element={<Navigate to="/login" />} />
        )}

        {authenticated && userRole === 'Guide' ? (
          <Route exact path={`/:userId/mentorprofile/*`} element={<MainGuideDashboard />} />
        ) : (
          <Route path="/:userId/mentorprofile/*" element={<Navigate to="/login" />} />
        )}

        {authenticated && userRole === 'Student' ? (
          <Route exact path={"/:userId/studentdashboard/*"} element={<StudentMainDashBoard />} ></Route>
        ) : (
          <Route path="/:userId/studentdashboard/*" element={<Navigate to="/login" />} />
        )}



        {authenticated ? (
          <>
            <Route exact path={`/:userId`} element={<Home />} />
            <Route path="/:userId/studentdashboard/studentguide/*" element={<StuGuideDashboard />} />
            {/* <Route exact path={`/reservedTools/:userId`} element={<ReserveTools />} />
            <Route exact path="/showTools" element={<Tools />} />
            <Route exact path={`/:toolId/reserve`} element={<ReservationForm />} /> */}
            {/* <Route exact path="/document/:templateId" element={<Document />} ></Route>
            <Route path='/toolCalendar' element={<ToolAvailabilityCalendar />}></Route>
            <Route path='/payment/success' element={<SuccessfulPayment />}></Route>
            <Route path='/payment/unsuccess' element={<UnsuccessfulPayment />}></Route>
            <Route path="/signup/guide/:userId" element={<GuideSignUp />} />
            <Route path='/payment-history/:pi' element={<PaymentHistory />}></Route> */}
            <Route path="/faqs" element={<Faqs />} />
            <Route exact path="/webteam" element={<WebTeamMain />} ></Route>
            {/* <Route exact path="/:userId/requestguidepage" element={<RequestGuide />} ></Route>
            <Route exact path="/document" element={<Document />} ></Route>
            <Route exact path='/profile' element={<UserProfile />} />
            <Route exact path="/edit" element={<EditGuide />} /> */}
            {/* <Route exact path="/experts" element={<Experts />} ></Route> */}
            {/* <Route path="/refBooks" element={<ReferenceBookPage />} /> */}


            {/* <Route exact path='/marksheet' element={<Marksheet />} />
            <Route path='/:userId/guideprofile' element={<GuideProfile />}></Route>
            <Route path='/:userId/pastwork' element={<PastDissertation />}></Route> */}
            <Route path="/plagiarism" element={<Plagiarism />} />
          </>
        ) : (
          <>
            <Route exact path={`/:userId`} element={<Navigate to='/login' />} />
            <Route path="/:userId/studentdashboard/studentguide/*" element={<Navigate to="/login" />} />
            <Route exact path="/showTools" element={<Navigate to="/login" />} />
            <Route exact path={`/:toolId/reserve`} element={<Navigate to="/login" />} />
            <Route exact path={`/reservedTools/:userId`} element={<Navigate to="/login" />} />
            <Route path="/faqs" element={<Navigate to="/login" />} />
            <Route exact path="/webteam" element={<Navigate to="/login" />} ></Route>
            <Route exact path="/:userId/requestguidepage" element={<Navigate to="/login" />} ></Route>
            <Route exact path="/document" element={<Navigate to="/login" />} ></Route>
            <Route exact path='/profile' element={<Navigate to="/login" />} />
            <Route exact path="/edit" element={<Navigate to="/login" />} />
            {/* <Route exact path="/experts" element={<Navigate to="/login" />} ></Route> */}
            {/* <Route path="/refBooks" element={<Navigate to="/login" />} /> */}
            {/* <Route exact path="/templates" element={<Navigate to="/login" />} ></Route> */}
            <Route exact path="/document/:templateId" element={<Navigate to="/login" />} ></Route>
            <Route exact path='/marksheet' element={<Navigate to="/login" />} />
            <Route path='/:userId/guideprofile' element={<Navigate to="/login" />}></Route>
            <Route path='/:userId/pastwork' element={<Navigate to={'/login'} />}></Route>
            <Route path="/plagiarism" element={<Plagiarism />} />

          </>
        )}

        {authenticated && admin === 'Admin' ? (
          <>
          </>
        ) : (
          <>
            <Route exact path="/addTools" element={<Navigate to="/login" />} />
            <Route exact path="/:adminId/templates/add" element={<Navigate to="/login" />} ></Route>

          </>
        )}

        {/* <Route exact path={"/:userId/studentdashboard/*"} element={<StudentMainDashBoard />} ></Route> */}
        {/* <Route path="/:userId/studentdashboard/studentguide/*" element={< StuGuideDashboard />}></Route> */}
        {/* <Route path="/:userId/studentdashboard/studentguide" element={<StuGuideDashboard />} /> */}

        {/* <Route path="/chatlogin" element={<AuthPage onAuth={(user) => setUser(user)} />} /> */}
        {/* <Route path="/chatroom" element={<ChatsPage/>} /> */}
        {/* <Route path="/chatroom" element={<Chatbox />} /> */}
        <Route path="/signup" element={<MainSignUp />} />
        <Route path="/login" element={<Login />} />

        {/* {authenticated && userRole === 'guide' ? (
          <Route path="/signup/guide" element={<GuideSignUp />} />
        ) : (
          <Route path="/signup/guide" element={<Navigate to="/login" />} />
        )}
        {authenticated && userRole === 'student' ? (
          <Route path="/signup/student" element={<Signup />} />
        ) : (
          <Route path="/signup/student" element={<Navigate to="/login" />} />
        )}
        <Route path="/studentguide/*" element={<StuGuideDashboard />} />
        <Route path="/faqs" element={<Faqs />} />
        <Route path="/trending" element={<MainLayout />} />
        {authenticated && userRole === 'guide' && useremail? (
          <Route path={`/mentorprofile/:userId`} element={<MainGuideDashboard />} />
        ) : (
          <Route path="/mentorprofile" element={<Navigate to="/login" />} />
        )}
        {authenticated && userRole === 'student' ? (
          <Route exact path="/studentdashboard" element={<StudentDashBoard />} ></Route>
        ) : (
          <Route path="/studentdashboard" element={<Navigate to="/login" />} />
        )}  */}



        {/* <Route path="/guide" element={<GuideDashboard />} />
        <Route path="/studentguide/*" element={< StuGuideDashboard />}></Route>
        <Route path="/studentguide" element={<StuGuideDashboard />} /> */}
        {/* <Route path="/signup/guide/:userId" element={<GuideSignUp />} />
        <Route path="/signup/student/:userId" element={<StudentSignUp />} /> */}
        {/* <Route path="/studentguide/*" element={<StuGuideDashboard />} />*/}

        {/* <Route path="/trending" element={<MainLayout />} /> */}
        {/**<Route exact path="/requestform/:studentId" element={<RequestForm />}></Route> */}

        {/* <Route exact path="/chatroom" element={<ChatRoom />}></Route> */}

        {/* <Route exact path="/referenceBooks" element={<ReferenceBookPage />}></Route> */}
        {/* <Route exact path="/rdfActions/viewrdf/:studentId" element={<ViewRDF />} ></Route>
        <Route exact path="/editprofilepage" element={<ProfilePage />} ></Route> */}

        {/* <Route exact path="/paststudentdata" element={<PastStudentData />} ></Route>
        <Route exact path="/ourguidedata" element={<OurGuideData />} ></Route>
        <Route exact path="/pastpage" element={<PastPage />} ></Route> */}


        {/* <Route exact path='/profile' element={<UserProfile />} />
        <Route exact path="/edit" element={<EditGuide />} /> */}
        {/**<Route exact path="/templates" element={<Template />} ></Route> */}


      </Routes>
    </Router>
  );
};

// const ChatRoomPage = () => {
//   let { username } = useParams();

//   return <ChatsPage user={username} />;
// };

export default App;


