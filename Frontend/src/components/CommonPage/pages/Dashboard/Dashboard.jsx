import { Link, useParams } from "react-router-dom";
// import 'bootstrap/dist/css/bootstrap.min.css'
import './dashboard.css'
import { FaChevronRight, FaCaretRight } from "react-icons/fa";
import Photo1 from '../../../RequestConnection/face.jpg';
import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from '../../../../AuthContext'
import CircularProgressBar from "../Progress/CircularProgressBar";
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react'
import { byRadius } from "@cloudinary/url-gen/actions/roundCorners";
import { message } from "antd";
import { IoIosArrowBack } from "react-icons/io";
import { ClipLoader } from "react-spinners";
// import PublishModal from './PublishModal'

const Profile = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState([]);
  const [studentDetails, setStudentDetails] = useState({});
  const [dissertation, setDissertation] = useState({})
  const [college, setCollege] = useState({})
  const [department, setDepartment] = useState({})
  const { userRole } = useAuth();
  const { userId } = useParams();

  const [isModalOpen, setModalOpen] = useState(false);

  const openModal = () => setModalOpen(true);
  const closeModal = () => setModalOpen(false);


  const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

  useEffect(() => {
    fetchStudent();
    fetchEvents(formatDate(new Date()));
    fetchProgress()
  }, [userId]);

  const fetchStudent = async () => {
    try {
      const studentResponse = await axios.get(`http://localhost:5000/${userId}`);
      const student = studentResponse.data[0];
      setStudentDetails(student);

      const { collegeId, departmentId } = student;

      const collegeResponse = await axios.get(`http://localhost:5000/show/colleges/${collegeId}`);
      setCollege(collegeResponse.data[0]);

      const departmentResponse = await axios.get(`http://localhost:5000/${collegeId}/departments/${departmentId}`);
      setDepartment(departmentResponse.data[0]);

      const dissertationResponse = await axios.get(`http://localhost:5000/${userId}/dissertation`);
      setDissertation(dissertationResponse.data[0]);

    } catch (error) {
      message.error({content:'Error fetching data:', duration: 3});
    }
    setLoading(false)
  };

  const formatDate = (date) => {
    if (!(date instanceof Date)) {
      date = new Date(date)
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-indexed
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const fetchEvents = async (day) => {
    const date = formatDate(day)
    try {
      const response = await axios.get(`http://localhost:5000/${userId}/schedule/${date}`);
      setTasks(response.data)
      console.log(response.data)
    } catch (error) {
      message.error('Error fetching day data:', error);
    }
  };

  const fetchProgress = async () => {
    try {
      const progressRes = await axios.get(`http://localhost:5000/progress/${userId}`)
      setProgress(progressRes.data[0])
    } catch (error) {
      message.error(error)
    }
  }

  const handleBack = () => {
    window.history.back()
  }

  return (
    <div className="common-pg-contents">
      <div className="common-pg-d-head">
        <div className="back-arrow-div" >
          <span onClick={handleBack} className='back-arrow-span'><IoIosArrowBack className="back-arrow" />Back</span>

        </div>
        {userRole === 'Student' ? (
          <Link to={`/${userId}/studentdashboard`}>
            <button className="">Student</button>
          </Link>
        ) : (
          <span></span>
        )}

      </div>
      {loading ? (<>
        <ClipLoader color='var(--secondary-color-1)' loading={loading} size={50} className='loader' />
        <p>Loading...</p>
      </>) : (<>

        <div className="common-pg-dashboard-content">
          <div className=' common-pg-project-div'>
            <div className=" common-pg-student-name">
              <div className="common-pg-profile-img">
                <AdvancedImage cldImg={cld
                  .image(`${studentDetails.image}`)
                  .format('auto')
                  .quality('auto')
                  .resize(auto().gravity(autoGravity()).width(300).height(300))
                  .roundCorners(byRadius(2000))} className='common-pg-profile' /></div>
              <div className="common-pg-profile-detail">
                <h4>{studentDetails.name}</h4>
                <p id="common-pg-field">{department?.departmentName || "depart"}</p>
                <p id="common-pg-college">{college.collegeName}</p>
              </div>

            </div>


            <div className=" common-pg-project-details">
              <h4>{dissertation.topic}</h4>
              <p style={{ fontWeight: "bold" }}>Description </p>
              <p>{dissertation.description}</p>
              <p><span style={{ fontWeight: "bold" }}>Start Date:</span> <span>{new Date(dissertation.startDate).toLocaleDateString('en-US', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}&nbsp;&nbsp;&nbsp;</span> <span style={{ fontWeight: "bold" }}>End Date: </span>{" "}
                <span>
                  {new Date(
                    new Date(dissertation.endDate).getTime()
                  ).toLocaleDateString("en-US", {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                  })}
                </span></p>
            </div>

          </div>
          <div className='common-pg-additional-div '>
            <div className="common-pg-progress-block" id='common-pg-progress-block-1'>
              <div className="common-pg-cr-progress-container">
                <div className="common-pg-cr-progress-bar" style={{ width: `${progress.crProgressPercentage}%` }} />
              </div>
              <div>CR Progress</div>
            </div>
            <div className="common-pg-progress-block" id='common-pg-progress-block-3'><CircularProgressBar percentage={progress.overallProgressPercentage} />Overall</div>
            <div className="common-pg-progress-block" id='common-pg-progress-block-2'><CircularProgressBar percentage={progress.completionPercent} />Completion</div>

          </div>

          {/* <button onClick={openModal}>Open Modal</button>
            <PublishModal isOpen={isModalOpen} closeModal={closeModal} id={userId} name={studentDetails.name} /> */}
        </div>
      </>)}

    </div>)
};

export default Profile;
