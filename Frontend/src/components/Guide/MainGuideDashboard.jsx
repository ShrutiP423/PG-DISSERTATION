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
import Sidebar from '../CommonPage/UI/Sidebar/Sidebar';
import { guidebardata } from '../CommonPage/UI/Sidebar/sidebardata';
import '../Layout/Navbar/navbar.css'
import Schedule from '../CommonPage/pages/Schedule/Schedule';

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
            <Route path={'schedule'} element={<Schedule/>}></Route>
            <Route path={`/studentMentored`} element={<StudentMentored />} />
            <Route path="edit" element={<EditGuide />} />

          </Routes>
        </div>
      </div>
    </div>
  )
}

export default MainGuideDashboard;
