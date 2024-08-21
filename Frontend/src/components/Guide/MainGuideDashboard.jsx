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
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react';

const MainGuideDashboard = () => {

  const [guides, setGuides] = useState(null);
  const [image, setImage] = useState()
  const { guideId } = useParams();
  //const {authenticated, useremail}=useAuth();
  useEffect(() => {
    const fetchData = async () => {
      // setLoading(true)
      try {
        const response = await axios.get(`http://localhost:5000/guide/${guideId}`)
        setImage(response.data[0].image)
      } catch (error) {
        console.log(error)
      }
      // setLoading(false);
    };
    fetchData();
  }, []);

  const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

  const img = cld
    .image(`${image}`)
    .format('auto') 
    .quality('auto')
    .resize(auto().gravity(autoGravity()).width(500).height(500)); 


  return (
    <div>
      <div className='d-flex'>
        {/* <SidebarOm sidebarData={GuideSidebar} /> */}
        {/* <SidebarG/> */}
        <Sidebar sidebarData={guidebardata} />

        <div>
          <div className="profile_guide">
            <div className="img_guide">
              {/* <img src="https://tse4.mm.bing.net/th?id=OIP.mKLX1KVGstNfbArqJQLh9gHaHa&pid=Api&P=0&h=180" alt="" /> */}
              <AdvancedImage cldImg={img}/>
            </div>
            <div className="name_guide"><h3>{userId}</h3></div>
          </div>
          <Routes>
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
    </div>
  )
}

export default MainGuideDashboard;
