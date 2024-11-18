import React, { useEffect, useState } from 'react'
import StudentDashboard from './StudentDashBoard';
import { Routes, Route, useParams } from 'react-router-dom';
// import Sidebar from '../CommonPage/UI/Sidebar/Sidebar';
import Sidebar from '../Layout/Sidebar/Sidebar';
import { studentbardata } from '../Layout/Sidebar/sidebardata';
import '../Layout/Navbar/navbar.css'
import Schedule from '../Schedule/Schedule';
import ChatBox from '../ChatBot/ChatBox';
import MyContacts from '../ChatBot/MyContacts';
import Meeting from '../Meetings/Meeting';
import ShowMeetings from '../Meetings/ShowMeetings';
import Zoom from '../Meetings/Zoom';
import ReqGuide from '../RequestConnection/RequestGuide'
import ResearchWorkForm from '../CommonPage/pages/ResearchWorkForm/ResearchWorkForm';
import SubmitFor from '../CommonPage/pages/ResearchWorkForm/Submitfor';
import UpdateForm from '../CommonPage/pages/ResearchWorkForm/UpdateForm'
import Submissions from '../CommonPage/pages/Submissions/Submissions';
import LatestDetailedSubmission from '../CommonPage/pages/Submissions/LatestDetailedSubmission';
import PastDetailedSubmission from '../CommonPage/pages/Submissions/PastDetailedSubmission';
import Dashboard from '../CommonPage/pages/Dashboard/Dashboard'
import ReqForm from '../RequestConnection/RequestForm';
import ReservationForm from '../Reservation/ReservationForm'
import ReserveTools from '../Reservation/ReserveTools'
import SuccessfulPayment from '../Reservation/SuccessfulPayment'
import UnsuccessfulPayment from '../Reservation/UnsuccessfulPayment'
import Tools from '../Reservation/Tools'
import ToolAvailabilityCalendar from '../Reservation/ToolAvailabilityCalendar';
import Template from '../Template/Template';
import PastWorkMainPage from '../PastWork/PastWorkMainPage'
import Document from '../Template/Document';
import PastDissertation from '../PastWork/PastDissertation'
import ReferenceBookPage from '../LandingPage/ReferenceBooks/ReferenceBookPage';
import TopicsDisplay from '../Topics/TopicsDisplay'


const StudentMainDashboard = () => {

    const [guides, setGuides] = useState(null);
    const [image, setImage] = useState()
    const { guideId, userId } = useParams();
    //const {authenticated, useremail}=useAuth();



    return (
        <div>
            <div className='d-flex'>
                <Sidebar sidebarData={studentbardata} />

                <div>
                    <Routes>
                        <Route path="/" element={<StudentDashboard />} />

                        <Route path={`requestguidepage`} element={<ReqGuide />} />

                        <Route path='/submit-for/:taskId/add-work' element={<ResearchWorkForm />} />

                        <Route path='requestform' element={<ReqForm />}></Route>

                        <Route path='/submit-for' element={<SubmitFor />} />
                        {/* <Route path='/submissions' element={<Submissions />} />
                        <Route path='/submissions/:taskId/:submissionId/update' element={<UpdateForm />} />
                        <Route path='/submissions/:taskId/:submissionId/latest' element={<LatestDetailedSubmission />} />
                        <Route path='/submissions/:taskId/:submissionId/past' element={<PastDetailedSubmission />} /> */}

                        <Route path='studentguide' element={<Dashboard />}></Route>
                        <Route path={'schedule'} element={<Schedule />}></Route>

                        <Route path={`/chats/*`}>
                            <Route index element={<MyContacts />} />
                            <Route path=':receiverId' element={<ChatBox />} />
                        </Route>

                        <Route path="/meetings/*" >
                            <Route path='' element={<ShowMeetings />} />
                            <Route path={`schedule-meeting`} element={<Meeting />} />
                            <Route path={'zoom'} element={<Zoom />} />
                        </Route>

                        <Route path="/reserve/*" >
                            <Route path='' element={<ReserveTools />} />
                            <Route path={`showTools/:toolId/reserve-tool`} element={<ReservationForm />} />
                            <Route path={'showTools/toolCalendar'} element={<ToolAvailabilityCalendar />} />
                            <Route path={'showTools'} element={<Tools />} />
                            <Route path={'payment/success'} element={<SuccessfulPayment />}></Route>
                            <Route path={'payment/unsuccess'} element={<UnsuccessfulPayment />}></Route>
                        </Route>

                        <Route path='templates/*' >
                            <Route path='' element={<Template />} />
                            <Route path="document/:templateId" element={<Document />} />
                        </Route>
                        <Route path='past-dissertations/*' >
                            <Route path='' element={<PastWorkMainPage />}></Route>
                            <Route path=':studentId/pastwork' element={<PastDissertation />}></Route>
                        </Route>

                        <Route path='books' element={<ReferenceBookPage/>}></Route>

                        <Route path={`/topics`} element={<TopicsDisplay/>}></Route>
                    </Routes>
                </div>
            </div>
        </div>
    )
}

export default StudentMainDashboard;
