import React, { useState, useEffect } from 'react';
import './GuideDashboard/GuideDashboard.css';
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { IoMdArrowBack } from 'react-icons/io';

const GuideProfile = ({ isOpen, closeModal, userId }) => {
  const [students, setStudents] = useState([]);
  const [totalStudents, setTotalStudents] = useState('');
  const [image, setImage] = useState();
  const [guideDetails, setGuideDetails] = useState([]);
  const [college, setCollege] = useState({});
  const [department, setDepartment] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetchData();
    }
  }, [isOpen, userId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/${userId}/guide`);
      const guide = response.data[0];
      const image = guide.image;

      setGuideDetails(guide);
      setImage(image);

      const { collegeId, departmentId } = guide;
      const collegeResponse = await axios.get(`http://localhost:5000/show/colleges/${collegeId}`);
      setCollege(collegeResponse.data[0]);

      const departmentResponse = await axios.get(`http://localhost:5000/${collegeId}/departments/${departmentId}`);
      setDepartment(departmentResponse.data[0]);

      const studentResponse = await axios.get(`http://localhost:5000/guideId/${userId}/dissertations`);
      setTotalStudents(studentResponse.data.length);

      const fetchedStudents = studentResponse.data.filter(student => (student.status).toUpperCase() !== 'COMPLETED');
      setStudents(fetchedStudents);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });
  const img = cld.image(`${image}`).format('auto').quality('auto').resize(auto().gravity(autoGravity()).width(500).height(500));

  const workingStudentsCount = students.filter((student) => student.status !== 'Completed').length;

  if (!isOpen) return null;

  return (
    <div className="guide-modal-overlay" onClick={closeModal}>
      <div className="guide-modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="close-btn" onClick={closeModal}>&times;</div>
        <div className="guide-profile-req">
          <h3  id='guide-profile-name'>About Guide {guideDetails.name}</h3>
          {loading ? <p>Loading...</p> : (
            <div className="profile_guide_modal">
              <div className="guide_details">
                <div className="common-pg-profile-img">
                  <AdvancedImage cldImg={img} />
                </div>
                <div className="common-pg-profile-detail">
                  <h4>{guideDetails.name}</h4>
                  <p id="common-pg-field">{department.departmentName}: &nbsp; {college.collegeName}</p>
                  <p id="common-pg-college">{guideDetails.about}</p>
                </div>
              </div>
              <div className="Guide_Dashboard_overview">
                <div className="Guide_Dashboard_item">
                  <h5>Total Students mentored</h5>
                  <p>{totalStudents}</p>
                </div>
                <div className="Guide_Dashboard_item">
                  <h5>Currently Working Students</h5>
                  <p>{workingStudentsCount}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GuideProfile;
