import React, { useState, useEffect } from 'react';
import './AdminDashboard.css';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../AuthContext';

const AdminDashboard = () => {
  const { userId } = useAuth();
  const [collegeId, setCollegeId] = useState(null);
  const [guides, setGuides] = useState([]);
  const [students, setStudents] = useState([]);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/${userId}`);
        const user = response.data;
        setCollegeId(user[0].collegeId);
      } catch (error) {
        console.error('Error fetching user data: ', error);
      }
    };

    fetchUser();
  }, [userId]);

  useEffect(() => {
    const fetchGuidesAndStudents = async () => {
      if (collegeId) {
        try {
          const guidesResponse = await axios.get('http://localhost:5000/show/guides');
          const filteredGuides = guidesResponse.data.filter(guide => guide.collegeId === collegeId);
          setGuides(filteredGuides);
          console.log(guidesResponse)
          const studentsResponse = await axios.get('http://localhost:5000/show/students');
          const filteredStudents = studentsResponse.data.filter(student => student.collegeId === collegeId);
          setStudents(filteredStudents);
        } catch (error) {
          console.error('Error fetching guides or students: ', error);
        }
      }
    };

    fetchGuidesAndStudents();
  }, [collegeId]);

  return (
    <div className='admin_main common-pg-contents'>
      <div className="admin_clg_count">
        <div className="admin_guide">
          <p>Guides</p> <p>{guides.length}</p>
        </div>
        <div className="admin_student">
          <p>Students</p> <p>{students.length}</p>
        </div>
      </div>
      {/* <Link to='/admin/allTools'><button>Tools</button></Link>
      <Link to='/admin/addedTemplates'><button>Templates</button></Link>
      <Link to='/admin/addedDepartments'><button>Departments</button></Link>
    </div>
  );
}

export default AdminDashboard;
