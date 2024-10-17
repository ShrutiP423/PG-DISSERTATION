// sidebardata.js
import * as FaIcons from 'react-icons/fa'
import { SiGoogleforms } from "react-icons/si";
import { FaLaptopFile } from "react-icons/fa6";
import { IoMdMenu, IoMdClose, IoMdCalendar, IoMdBook, IoIosArrowDropright, IoIosArrowDropleftCircle, IoIosChatbubbles, IoIosPodium, IoIosStats, IoIosAdd, IoIosAddCircle, IoIosAddCircleOutline, IoMdAddCircleOutline, IoMdAddCircle, IoMdPeople, IoMdVideocam, IoIosDocument, IoIosFlask, IoIosGitBranch, IoMdFlask, IoIosSchool } from "react-icons/io";
import { MdDashboard } from 'react-icons/md'
const userId = localStorage.getItem('userId')
export const sidebardata = [
  { path: "", text: "Dashboard", icon: <MdDashboard /> },
  { path: "submissions", text: "Submissions", icon: <IoMdBook /> },
  { path: "progress", text: "Progress", icon: <IoIosStats /> },
  {path: 'marksheet', text: 'Marksheet', icon: <IoIosSchool/>}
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
  { path: 'submit-for', text: "Add Work", icon: <IoMdAddCircle style={{ width: '17', height: '17' }} /> },
  { path: "", text: "Dashboard", icon: <MdDashboard /> },
  { path: "requestguidepage", text: "Request Guides", icon: <FaIcons.FaChalkboardTeacher /> },
  { path: "requestform", text: "Dissertation Form", icon: <SiGoogleforms /> },
  { path: "studentguide", text: "My Dissertation", icon: <FaLaptopFile /> },
  { path: 'chats', text: "Chat", icon: <IoIosChatbubbles /> },
  { path: "schedule", text: "Schedule", icon: <IoMdCalendar /> },
  // { path: "/editprofilepage", text: "Edit Student Profile", icon: <FaIcons.FaUserEdit /> },
  { path: "meetings", text: "Meetings", icon: <IoMdVideocam /> },
  { path: 'reserve', text: "Reserve Tools", icon: <IoIosFlask /> },
];

export const adminsidebardata = [
  { path: "", text: "Dashboard", icon: <MdDashboard /> },
  { path: 'allTools', text: 'Tools', icon: <IoIosFlask /> },
  { path: 'addedTemplates', text: 'Templates', icon: <IoIosDocument /> },
  { path: 'departments', text: 'Departments', icon: <IoIosGitBranch /> }
]

