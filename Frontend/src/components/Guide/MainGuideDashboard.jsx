import React, { useEffect, useState } from 'react'
import GuideDashboard from './GuideDashboard/GuideDashboard';
import { Routes, Route, useParams } from 'react-router-dom';
import NewRequest from './NewGuideRequest/NewRequest';
import OngoingGuideDissertation from './OngoingGuideDissertation/OngoingGuideDissertation';
import StudentMentored from './StudentMentored/StudentMentored';
import EditGuide from './EditGuide';
import AllotTask from './AllotTask/AllotTask';
import AllotedTasks from './AllotTask/AllotedTasks';
import UpdateAllotedTask from './AllotTask/UpdateAllotedTask';
// import Sidebar from '../CommonPage/UI/Sidebar/Sidebar';
import "./GuideDashboard.css"
import Sidebar from '../Layout/Sidebar/Sidebar';
import { guidebardata } from '../Layout/Sidebar/sidebardata';
import '../Layout/Navbar/navbar.css'
import Schedule from '../Schedule/Schedule';
import ChatBox from '../ChatBot/ChatBox';
import MyContacts from '../ChatBot/MyContacts';
import MyGuideContacts from '../ChatBot/MyGuideContacts';
import Meeting from '../Meetings/Meeting';
import ShowMeetings from '../Meetings/ShowMeetings';
import Zoom from '../Meetings/Zoom';
import Template from '../Template/Template';
import PastWork from '../PastWork/PastWorkMainPage'
import RequestGuide from '../RequestConnection/RequestGuide';
import PastDissertation from '../PastWork/PastDissertation';
import Document from '../Template/Document';
import ReferenceBookPage from '../LandingPage/ReferenceBooks/ReferenceBookPage';
import TopicsDisplay from '../Topics/TopicsDisplay';

const MainGuideDashboard = () => {

  const [guides, setGuides] = useState(null);
  const [image, setImage] = useState()
  const { guideId, userId } = useParams();
  //const {authenticated, useremail}=useAuth();



  return (
    <div>
      <div className='d-flex'>
        {/* <SidebarOm sidebarData={GuideSidebar} /> */}
        {/* <SidebarG/> */}
        <Sidebar sidebarData={guidebardata} />

        <div>
          <Routes>
            <Route path="/" element={<GuideDashboard />} />

            <Route path={`/request`} element={<NewRequest />} />
            <Route path={`/ongoing/*`}>
              <Route path='' element={<OngoingGuideDissertation />}></Route>
              <Route path={`allottask/:studentId`} element={<AllotedTasks />}></Route>
              <Route path={`allottask/:studentId/addTask`} element={<AllotTask />}></Route>
              <Route path={`allottask/:studentId/update/:taskId`} element={<UpdateAllotedTask />}></Route>
            </Route>
            <Route path={'schedule'} element={<Schedule />}></Route>
            <Route path={`/studentMentored`} element={<StudentMentored />} />
            <Route path="edit" element={<EditGuide />} />


            <Route path={`/chats/*`}>
              <Route index element={<MyContacts />} />
              <Route path=':receiverId' element={<ChatBox />} />

              <Route path={`guide/guides/*`}>
                <Route index element={<MyGuideContacts type='Guide' />}></Route>
                <Route path=':receiverId' element={<ChatBox type='Guide' />} />
              </Route>

              <Route path={`student/students/*`} >
                <Route index element={<MyGuideContacts type='Student' />}></Route>
                <Route path=':receiverId' element={<ChatBox type='Student' />} />
              </Route>
            </Route>

            <Route path="/meetings/*" >
              <Route path='' element={<ShowMeetings />} />
              <Route path={`schedule-meeting`} element={<Meeting />} />
              <Route path={'zoom'} element={<Zoom />} />
            </Route>

            <Route path='templates/*' >
              <Route path='' element={<Template />} />
              <Route path="document/:templateId" element={<Document />} />
            </Route>
            <Route path='past-dissertations/*' >
              <Route path='' element={<PastWork />}></Route>
              <Route path=':studentId/pastwork' element={<PastDissertation />}></Route>
            </Route>
            <Route path={`requestguidepage`} element={<RequestGuide />} />
            <Route path='books' element={<ReferenceBookPage/>}></Route>

            <Route path={`/topics`} element={<TopicsDisplay/>}></Route>

          </Routes>
        </div>
      </div>
    </div>
  )
}

export default MainGuideDashboard;
