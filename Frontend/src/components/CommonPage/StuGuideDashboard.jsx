import React from 'react';
import './common.css';
import Sidebar from './UI/Sidebar/Sidebar';
import Dashboard from './pages/Dashboard/Dashboard';
import Progress from './pages/Progress/Progress';
import Schedule from '../Schedule/Schedule';
import { Routes, Route } from 'react-router-dom';
import ResearchWorkForm from './pages/ResearchWorkForm/ResearchWorkForm';
import Header from './UI/Header/Header'

import SubmitFor from './pages/ResearchWorkForm/Submitfor';
import UpdateForm from './pages/ResearchWorkForm/UpdateForm'
import Submissions from './pages/Submissions/Submissions';
import LatestDetailedSubmission from './pages/Submissions/LatestDetailedSubmission';
import PastDetailedSubmission from './pages/Submissions/PastDetailedSubmission';
import { sidebardata } from './UI/Sidebar/sidebardata';
import ChatBox from '../ChatBot/ChatBox';
import MyContacts from '../ChatBot/MyContacts';
import MyGuideContacts from '../ChatBot/MyGuideContacts';
import Meeting from '../Meetings/Meeting';
import ShowMeetings from '../Meetings/ShowMeetings';
import Zoom from '../Meetings/Zoom';
// import SidebarOm from './UI/Sidebar/SidebarOm';

const StuGuideDashboard = () => {
  return (
    <div>
      {/* <Header /> */}

      <div className='d-flex'>
        <Sidebar sidebarData={sidebardata} />
        <div>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/schedule" element={<Schedule />} />
            <Route path="/meetings/*" >
              <Route path='' element={<ShowMeetings />} />
              <Route path={`schedule-meeting`} element={<Meeting />} />
              <Route path={'zoom'} element={<Zoom/>}/>
            </Route>
            {/* <Route path='/chat' element={<ChatBox/>}/> */}

            <Route path='/submit-for/:taskId/add-work' element={<ResearchWorkForm />} />

            <Route path='/submit-for' element={<SubmitFor />} />
            <Route path='/submissions' element={<Submissions />} />
            <Route path='/submissions/:taskId/:submissionId/update' element={<UpdateForm />} />
            <Route path='/submissions/:taskId/:submissionId/latest' element={<LatestDetailedSubmission />} />
            <Route path='/submissions/:taskId/:submissionId/past' element={<PastDetailedSubmission />} />

            <Route path={`/chats/*`}>
              <Route path='' element={<MyContacts />} />
              <Route path={`:receiverId`} element={<ChatBox />} />
              <Route path={`guide/guides`} element={<MyGuideContacts type='Guide' />} />
              <Route path={`student/students`} element={<MyGuideContacts type='Student' />} />
            </Route>
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default StuGuideDashboard;
