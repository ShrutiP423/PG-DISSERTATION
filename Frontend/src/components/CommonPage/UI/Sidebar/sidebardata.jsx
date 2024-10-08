// sidebardata.js
import * as FaIcons from 'react-icons/fa'
import { SiGoogleforms } from "react-icons/si";
import { FaLaptopFile } from "react-icons/fa6";
import { IoMdMenu, IoMdClose, IoMdCalendar, IoMdBook, IoIosArrowDropright, IoIosArrowDropleftCircle, IoIosChatbubbles, IoIosPodium, IoIosStats, IoIosAdd, IoIosAddCircle, IoIosAddCircleOutline, IoMdAddCircleOutline, IoMdAddCircle, IoMdPeople, IoMdVideocam } from "react-icons/io";
import { MdDashboard } from 'react-icons/md'
const userId = localStorage.getItem('userId')
export const sidebardata = [
  { path: "", text: "Dashboard", icon: <MdDashboard /> },
  { path: "submissions", text: "Submissions", icon: <IoMdBook /> },
  { path: "progress", text: "Progress", icon: <IoIosStats /> }
];


export const guidebardata = [

  { path: "", text: "Dashboard", icon: <MdDashboard /> },
  { path: `ongoing`, text: "Mentoring", icon: <FaIcons.FaChartBar /> },
  { path: `studentMentored`, text: "Mentored", icon: <FaIcons.FaUsers /> },
  { path: `request`, text: "Request", icon: <FaIcons.FaUser /> },
  { path: 'chats', text: "Chat", icon: <IoIosChatbubbles /> },
  { path: "schedule", text: "Schedule", icon: <IoMdCalendar /> },
  { path: "meetings", text: "Meetings", icon: <IoMdVideocam /> }
  // { path: "/mentorprofile/ongoing", text: "Ongoing ", icon: <FaIcons.FaChartBar /> },
  // { path: "/studentguide/edit", text: "edit", icon: <FaIcons.FaCalendar /> }

];

export const studentbardata = [
  { path: 'submit-for', text: "Add Work", icon: <IoMdAddCircle style={{ width: '25', height: '25' }} /> },
  { path: "", text: "Dashboard", icon: <MdDashboard  style={{ width: '25', height: '25' }} /> },
  { path: "requestguidepage", text: "Request Guides", icon: <FaIcons.FaChalkboardTeacher style={{ width: '25', height: '25' }} /> },
  { path: "requestform", text: "Dissertation Form", icon: <SiGoogleforms style={{ width: '25', height: '25' }} /> },
  { path: "studentguide", text: "My Dissertation", icon: <FaLaptopFile style={{ width: '25', height: '25' }} /> },
  { path: 'chats', text: "Chat", icon: <IoIosChatbubbles style={{ width: '25', height: '25' }} /> },
  { path: "schedule", text: "Schedule", icon: <IoMdCalendar style={{ width: '25', height: '25' }} /> },
  // { path: "/editprofilepage", text: "Edit Student Profile", icon: <FaIcons.FaUserEdit /> },
  { path: "meetings", text: "Meetings", icon: <IoMdVideocam style={{ width: '25', height: '25' }} /> }
];


