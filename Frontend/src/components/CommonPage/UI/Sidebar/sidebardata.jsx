// sidebardata.js
import * as FaIcons from 'react-icons/fa'
import { SiGoogleforms } from "react-icons/si";
import { FaLaptopFile } from "react-icons/fa6";
import {  IoMdMenu, IoMdClose, IoMdCalendar, IoMdBook, IoIosArrowDropright, IoIosArrowDropleftCircle, IoIosChatbubbles, IoIosPodium, IoIosStats, IoIosAdd, IoIosAddCircle, IoIosAddCircleOutline, IoMdAddCircleOutline, IoMdAddCircle, IoMdPeople } from "react-icons/io";
import { MdDashboard } from 'react-icons/md'
const userId=localStorage.getItem('userId')
export const sidebardata = [
  {path:'submit-for', text: "Add Work", icon: <IoMdAddCircle style={{width:'17', height:'17'}}/>},
  { path: "", text: "Dashboard", icon: <MdDashboard /> },
  { path: "submissions", text: "Submissions", icon: <IoMdBook /> },
  {
    path: 'chats', text: "Chat", icon: <IoIosChatbubbles />
  },
  { path: "progress", text: "Progress", icon: <IoIosStats /> },
  { path: "schedule", text: "Schedule", icon: <IoMdCalendar /> },
  { path: "meetings", text: "Meetings", icon: <IoMdPeople /> }
];


export const guidebardata = [
  
  { path: "", text: "Dashboard", icon: <MdDashboard /> },
  // {
  //   text: "student list", icon: <FaIcons.FaChalkboardTeacher />, subMenu: [
  //     {
  //       text: 'student mentored',
  //       path: '/mentorprofile/pastStudents',
  //       icon: <FaIcons.FaUsers />,
  //     },
  //     {
  //       text: 'new request',
  //       path: '/mentorprofile/request',
  //       icon: <FaIcons.FaUser />,
  //     },
  //   ],
  // },
  { path: `ongoing`, text: "Mentoring", icon: <FaIcons.FaChartBar /> },
  { path: `studentMentored`, text: "Mentored", icon: <FaIcons.FaUsers /> },
  { path: `request`, text: "Request", icon: <FaIcons.FaUser /> },
  { path: "schedule", text: "Schedule", icon: <IoMdCalendar /> }
 // { path: "/mentorprofile/ongoing", text: "Ongoing ", icon: <FaIcons.FaChartBar /> },
  // { path: "/studentguide/edit", text: "edit", icon: <FaIcons.FaCalendar /> }

];

export const studentbardata = [
  // { path: "/requestguidepage", text: "Request Guides", icon: <FaIcons.FaChalkboardTeacher /> },
  // { path: "/requestform/:sid", text: "Request Dissertation Form", icon: <SiGoogleforms /> },
  // { path: "/mentorprofile/", text: "Dashboard", icon: <FaIcons.FaFoursquare /> },
  // {
  //   text: "student list", icon: <FaIcons.FaChalkboardTeacher />, subMenu: [
  //     {
  //       text: 'student mentored',
  //       path: '/mentorprofile/pastStudents',
  //       icon: <FaIcons.FaUsers />,
  //     },
  //     {
  //       text: 'new request',
  //       path: '/mentorprofile/request',
  //       icon: <FaIcons.FaUser />,
  //     },
  //   ],
  // },
  // { path: "/mentorprofile/ongoing", text: "Ongoing ", icon: <FaIcons.FaChartBar /> },
  // { path: "/studentguide/edit", text: "edit", icon: <FaIcons.FaCalendar /> },


  { path: "/requestguidepage", text: "Request Guides", icon: <FaIcons.FaChalkboardTeacher /> },
  { path: "/requestform/:sid", text: "Request Dissertation Form", icon: <SiGoogleforms /> },
  { path: "/editprofilepage", text: "Edit Student Profile", icon: <FaIcons.FaUserEdit /> },
  { path: "/:studentid/studentguide", text: "My Dissertation", icon: <FaLaptopFile /> }

];


