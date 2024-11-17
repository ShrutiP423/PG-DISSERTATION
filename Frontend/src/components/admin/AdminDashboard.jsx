import React, { useState, useEffect } from 'react';
import './AdminDashboard.css';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../AuthContext'; // Assuming AuthContext gives access to the logged-in user's ID
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react';
import { message } from 'antd'

const AdminDashboard = () => {
  const { userId } = useAuth();  // Assuming userId corresponds to the adminId
  const [activeTab, setActiveTab] = useState('guides');  // To toggle between 'guides' and 'students'
  const [guides, setGuides] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

  useEffect(() => {
    const fetchGuidesAndStudents = async () => {
      setLoading(true);
      try {
        // Fetch guides from the college of the admin
        const guidesResponse = await axios.get(`http://localhost:5000/${userId}/college/guides`);
        setGuides(guidesResponse.data);

        // Fetch students from the college of the admin
        const studentsResponse = await axios.get(`http://localhost:5000/${userId}/college/students`);
        setStudents(studentsResponse.data);
      } catch (error) {
        console.error('Error fetching guides or students: ', error);
      }
      setLoading(false);
    };

    fetchGuidesAndStudents();
  }, [userId]);

  const handlePromotion = async (uid) => {
    try {
      const response = await axios.post(`http://localhost:5000/${uid}/promote`)
      if (response.status === 200) {
        message.success({
          content: 'Promoted to admin!',
          duration: 3
        });

      }
    } catch (error) {
      console.error('Error fetching guides or students: ', error);
    }
  }

  const handleTabClick = (tab) => {
    setActiveTab(tab);  // Switch between 'guides' and 'students'
  };

  const renderTableHeaders = () => {
    if (activeTab === 'guides') {
      return (
        <>
          <th>Image</th>
          <th>UID</th>
          <th>Name</th>
          <th>Gender</th>
          <th>Number</th>
          <th>Department</th>
          <th>Experience</th>
          <th>Specialization</th>
          <th>Guided</th>
          <th>Admin</th>
        </>
      );
    } else {
      return (
        <>
          <th>Image</th>
          <th>PRN</th>
          <th>Name</th>
          <th>Gender</th>
          <th>Number</th>
          <th>Department</th>
          <th>Degree</th>
          <th>Passing Year</th>
        </>
      );
    }
  };

  const renderTableRows = () => {
    if (activeTab === 'guides') {
      return guides.length > 0 ? (
        guides.map((guide) => (
          <tr key={`guide-${guide.userId}`}>  {/* Adding unique key to avoid React conflicts */}
            <td className='admin-img-td'> <AdvancedImage
              cldImg={cld
                .image(`${guide.image}`)
                .format('auto')
                .quality('auto')
                .resize(auto().gravity(autoGravity()).width(300).height(300))}
              className='admin-image'
            /></td>
            <td>{guide.uid}</td>
            <td>{guide.name}</td>
            <td>{guide.gender}</td>
            <td>{guide.number}</td>
            <td>{guide.departmentName}</td>
            <td>{guide.experience}</td>
            <td>{guide.specialization}</td>
            <td>{guide.guided}</td>
            <td>{guide.isAdmin}
              {guide.isAdmin === 'Yes' ? (
                <span></span>
              ) : (
                <p style={{color: 'var(--link-color)', cursor: 'pointer'}} onClick={() => handlePromotion(guide.userId)}>Promote</p>

              )}</td>
          </tr>
        ))
      ) : (
        <tr>
          <td colSpan="9">No guides found</td>
        </tr>
      );
    } else {
      return students.length > 0 ? (
        students.map((student) => (
          <tr key={`student-${student.userId}`}>  {/* Adding unique key to avoid React conflicts */}
            <td className='admin-img-td'> <AdvancedImage
              cldImg={cld
                .image(`${student.image}`)
                .format('auto')
                .quality('auto')
                .resize(auto().gravity(autoGravity()).width(300).height(300))}
              className='admin-image'
            /></td>
            <td>{student.prn}</td>
            <td>{student.name}</td>
            <td>{student.gender}</td>
            <td>{student.number}</td>
            <td>{student.departmentName}</td>
            <td>{student.degree}</td>
            <td>{student.passingYear}</td>
          </tr>
        ))
      ) : (
        <tr>
          <td colSpan="7">No students found</td>
        </tr>
      );
    }
  };

  return (
    <div className='admin_main common-pg-contents'>
      <div className='gd-admin-btn-head'>
        <h2>Admin Dashboard</h2>
        <Link to={`/${userId}/mentorprofile`}>
          <button>Guide Dashboard</button>
        </Link>
      </div>
      <div className='admin_total'>
        <p>Total Guides: {guides.length}</p>
        <p>Total Students: {students.length}</p>
      </div>

      {/* Tabs to toggle between Guides and Students */}
      <div className="admin_tabs">
        <div
          className={`admin_tab ${activeTab === 'guides' ? 'active' : ''}`}
          onClick={() => handleTabClick('guides')}
        >
          Guides
        </div>
        <div
          className={`admin_tab ${activeTab === 'students' ? 'active' : ''}`}
          onClick={() => handleTabClick('students')}
        >
          Students
        </div>
      </div>

      {/* Table Content */}
      <div className="admin_table_container">
        {loading ? (
          <p>Loading...</p>
        ) : (
          <table className="admin_table">
            <thead>
              <tr>{renderTableHeaders()}</tr>
            </thead>
            <tbody>
              {renderTableRows()}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
