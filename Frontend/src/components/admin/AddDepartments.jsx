import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; 
import './AddDepartments.css'; 
import { useAuth } from '../../AuthContext';

function AddDepartments() {
  const { userId } = useAuth();
  const navigate = useNavigate();

  const [departmentCount, setDepartmentCount] = useState(0); 
  const [formData, setFormData] = useState({
    adminId: userId, 
    departmentId: '',  
    departmentName: '',
  });

  useEffect(() => {
    const fetchDepartmentCount = async () => {
      try {
        const user = await axios.get(`http://localhost:5000/${userId}/guide`);
        const collegeId = user.data[0].collegeId;
        
        const departmentResponse = await axios.get(`http://localhost:5000/${collegeId}/show/departments`);
        
        if (departmentResponse.data && Array.isArray(departmentResponse.data)) {
          const departmentList = departmentResponse.data;
          const nextId = departmentList.length + 1;
          
          const paddedId = nextId.toString().padStart(2, '0');
          setDepartmentCount(nextId);
          
          setFormData((prevFormData) => ({
            ...prevFormData,
            departmentId: paddedId, 
          }));
        } else {
          console.error('Unexpected response structure:', departmentResponse.data);
        }
      } catch (error) {
        console.error('Error fetching department count:', error);
      }
    };

    fetchDepartmentCount();
  }, [userId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const onSubmitForm = async (e) => {
    e.preventDefault();
    try {
      const user = await axios.get(`http://localhost:5000/${userId}/guide`);
      const collegeId = user.data[0].collegeId;

      const response = await axios.post(`http://localhost:5000/${collegeId}/departments/addDepartment`, formData);
      
      if (response.status === 200) {
        console.log('Department added successfully');
        navigate(-1); 
      }
    } catch (err) {
      console.error('Error: ', err);
    }
  };

  return (
    <div className="common-pg-contents">
      <div className="add_departments">
        <h2>Add Department</h2>
        <div className="add_departments_main">
          <form onSubmit={onSubmitForm} className="add_departments_form container-fluid">
            <div className="col-12">
              <label>
                Department ID<sup className="common-pg-necessary-sup">*</sup>
              </label>
              <input
                type="text"
                name="departmentId"
                className="form-control"
                value={formData.departmentId} 
                onChange={handleChange}
                readOnly 
              />
            </div>
            <div className="col-12">
              <label>
                Department Name<sup className="common-pg-necessary-sup">*</sup>
              </label>
              <input
                type="text"
                name="departmentName"
                className="form-control"
                value={formData.departmentName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="add_departments_button">
              <button type="submit" className="submit">Submit</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddDepartments;
