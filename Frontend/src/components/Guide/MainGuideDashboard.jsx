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

import SidebarG from './SidebarG';

import Sidebar from '../CommonPage/UI/Sidebar/Sidebar';
import { guidebardata } from '../CommonPage/UI/Sidebar/sidebardata';




import axios from 'axios';
import { useAuth } from '../../AuthContext';
import Navbar from '../Layout/Navbar/navbar';
import '../Layout/Navbar/navbar.css'
import NewSBar from '../CommonPage/UI/Sidebar/NewSBar';

const MainGuideDashboard = () => {
  const userId = localStorage.getItem('userId')
  console.log(userId)
  const [guides, setGuides] = useState(null);
  //const {authenticated, useremail}=useAuth();
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const response = await axios.get(`http://localhost:8080/api/auth/guide/guideEmail/${useremail}`)
        setGuides(response.data);
        console.log(response);
      } catch (error) {
        console.log(error)
      }
      setLoading(false);
    };
    fetchData();
  }, []);
  return (
    <div>
        {/* <SidebarOm sidebarData={GuideSidebar} /> */}
        {/* <SidebarG/> */}
        <Sidebar sidebarData={guidebardata} />

        <div>
          {/*<div className="profile_guide">
            <div className="img_guide">
              <img src="https://tse4.mm.bing.net/th?id=OIP.mKLX1KVGstNfbArqJQLh9gHaHa&pid=Api&P=0&h=180" alt="" />
            </div>
            <div className="name_guide"><h3>{userId}</h3></div>
          </div>
          */}<Routes>
            <Route path="/" element={<GuideDashboard />} />

            <Route path={`/request/${userId}`} element={<NewRequest />} />
            <Route path={`/ongoing/${userId}`} element={<OngoingGuideDissertation />} />
            <Route path={`/studentMentored/${userId}`} element={<StudentMentored />} />
            <Route path="/edit" element={<EditGuide />} />
            <Route path={`/ongoing/allottask/:studentId/addTask`} element={<AllotTask />}></Route>
            <Route path={`/ongoing/allottask/:studentId`} element={<AllotedTasks />}></Route>
            <Route path={`/ongoing/allottask/:studentId/update/:taskId`} element={<UpdateAllotedTask />}></Route>
          </Routes>
        </div>
      

    </div>
  )
}

export default MainGuideDashboard;
