import React, { useState, useEffect } from 'react';
import './AdminDashboard.css';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../AuthContext';
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react';
import { message } from 'antd';

const AdminDashboard = () => {
  const { userId } = useAuth();
  const [activeTab, setActiveTab] = useState('guides');
  const [guides, setGuides] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [dropdownsOpen, setDropdownsOpen] = useState({});
  const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const guidesResponse = await axios.get(`http://localhost:5000/${userId}/college/guides`);
        const studentsResponse = await axios.get(`http://localhost:5000/${userId}/college/students`);

        const dissertationResponse = await axios.get(
          `http://localhost:5000/guideId/${userId}/dissertations`
        );

        const studentsWithGuide = studentsResponse.data.map((student) => {
          const dissertation = dissertationResponse.data.find(
            (d) => d.studentId === student.userId
          );
          if (dissertation) {
            const guide = guidesResponse.data.find((g) => g.userId === dissertation.guideId);
            return {
              ...student,
              guide: guide ? { id: guide.userId, name: guide.name } : null,
            };
          }
          return student;
        });

        const guidesWithStudents = guidesResponse.data.map((guide) => {
          const studentsForGuide = dissertationResponse.data
            .filter((d) => d.guideId === guide.userId)
            .map((d) => {
              const student = studentsResponse.data.find((s) => s.userId === d.studentId);
              return student ? { id: student.userId, name: student.name } : null;
            })
            .filter((s) => s !== null);

          return {
            ...guide,
            students: studentsForGuide,
          };
        });

        setGuides(guidesWithStudents);
        setStudents(studentsWithGuide);
      } catch (error) {
        console.error('Error fetching data: ', error);
      }
      setLoading(false);
    };

    fetchData();
  }, [userId]);

  const handlePromotion = async (uid) => {
    try {
      const response = await axios.post(`http://localhost:5000/${uid}/promote`);
      if (response.status === 200) {
        message.success({content: 'Promoted to admin!', duration: 3});
      }
    } catch (error) {
      console.error('Error promoting guide: ', error);
    }
  };

  const handleTabClick = (tab) => {
    setActiveTab(tab);
    setSearchTerm('');
  };

  const handleSearch = (data) =>
    data.filter(
      (item) =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.userId.toString().includes(searchTerm)
    );

  const toggleDropdown = (id) => {
    setDropdownsOpen((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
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
          <th>Guided Students</th>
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
          <th>Guide</th>
        </>
      );
    }
  };

  const renderTableRows = () => {
    const filteredData = handleSearch(activeTab === 'guides' ? guides : students);

    if (filteredData.length === 0) {
      return (
        <tr>
          <td colSpan={activeTab === 'guides' ? '10' : '9'}>No records found</td>
        </tr>
      );
    }

    return filteredData.map((item) => (
      <tr key={item.userId}>
        <td>
          <AdvancedImage
            cldImg={cld
              .image(item.image)
              .format('auto')
              .quality('auto')
              .resize(auto().gravity(autoGravity()).width(100).height(100))}
            className="admin-image"
          />
        </td>
        <td>{item.userId}</td>
        <td>{item.name}</td>
        <td>{item.gender}</td>
        <td>{item.number}</td>
        <td>{item.departmentName}</td>
        {activeTab === 'guides' ? (
          <>
            <td>{item.experience}</td>
            <td>{item.specialization}</td>
            <td>
              {item.students && item.students.length > 0 ? (
                <div>
                  <span
                    style={{ cursor: 'pointer' }}
                    onClick={() => toggleDropdown(item.userId)}
                  >
                    {item.students.length} Students
                  </span>
                  {dropdownsOpen[item.userId] && (
                    <ul className="student-dropdown">
                      {item.students.map((s) => (
                        <li key={s.id}>
                          {s.id} - {s.name}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                'None'
              )}
            </td>
            <td>
              {item.isAdmin ? (
                'Yes'
              ) : (
                <span
                  style={{ color: 'var(--link-color)', cursor: 'pointer' }}
                  onClick={() => handlePromotion(item.userId)}
                >
                  Promote
                </span>
              )}
            </td>
          </>
        ) : (
          <>
            <td>{item.degree}</td>
            <td>{item.passingYear}</td>
            <td>
              {item.guide ? `${item.guide.id}-${item.guide.name}` : 'No Guide Assigned'}
            </td>
          </>
        )}
      </tr>
    ));
  };

  return (
    <div className="admin_main common-pg-contents">
      <div className="gd-admin-btn-head">
        <h2>Admin Dashboard</h2>
        <Link to={`/${userId}/mentorprofile`}>
          <button>Guide Dashboard</button>
        </Link>
      </div>
      <div className="admin_total">
        <p>Total Guides: {guides.length}</p>
        <p>Total Students: {students.length}</p>
      </div>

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

      <div className="req-guides-search">
        <input
          type="search"
          placeholder={`Search by ${activeTab === 'guides' ? 'UID or Name' : 'PRN or Name'}`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="template-search-input req-guides-search"
        />
      </div>

      <div className="admin_table_container">
        {loading ? (
          <p>Loading...</p>
        ) : (
          <table className="admin_table">
            <thead>
              <tr>{renderTableHeaders()}</tr>
            </thead>
            <tbody>{renderTableRows()}</tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
