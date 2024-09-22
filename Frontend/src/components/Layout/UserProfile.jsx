import React, { useEffect, useState } from 'react';
import './UserProfile.css';
import axios from 'axios';
import { useAuth } from '../../AuthContext';

const UserProfile = () => {
  const [userData, setUserData] = useState({});
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState('');
  const [college, setCollege] = useState('');
  const [department, setDepartment] = useState('');
  const { userId } = useAuth();

  const [isEditable, setIsEditable] = useState(false); 
  const [updatedData, setUpdatedData] = useState({
    name: '',
    email: '',
    number: '',
  });

  const [message, setMessage] = useState(null); 
  const [messageType, setMessageType] = useState(''); 

  // Fetch user data
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/${userId}`);
        setUserData(response.data[0]);

        setUpdatedData({
          name: response.data[0].name,
          email: response.data[0].email,
          number: response.data[0].number || '',
        });

        setDepartment(response.data[0].departmentId);
        const clgId = response.data[0].collegeId;
        const clg = await axios.get(`http://localhost:5000/show/colleges/${clgId}`);
        setCollege(clg.data[0].collegeName);
        const depId = response.data[0].departmentId;
        const dep = await axios.get(`http://localhost:5000/${clgId}/departments/${depId}`);
        setDepartment(dep.data[0].departmentName);
        setRole(response.data[0].role);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching user data:', error);
        setLoading(false);
      }
    };

    fetchUserData();
  }, [userId]);

  // Handle "Change details" click
  const handleEditClick = () => {
    setIsEditable(true);
  };

  // Handle input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUpdatedData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      
      await axios.put(`http://localhost:5000/${userId}/updateProfile`, updatedData);

      setUserData((prevData) => ({
        ...prevData,
        name: updatedData.name,
        email: updatedData.email,
        number: updatedData.number,
      }));

      setIsEditable(false); 
      setMessage('Profile updated successfully!');
      setMessageType('success'); 
    } catch (error) {
      console.error("Error updating profile:", error);
      setMessage('Failed to update profile.');
      setMessageType('error'); 
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className='userProfile'>
      <h2>Profile</h2>
      {message && (
  <div className={`message ${messageType}`}>
    {message}
  </div>
)}

      <div className="userprofile_container">
        <div className="userprofile_main">
          <div className="userprofile_img">
            <img src="https://tse3.mm.bing.net/th?id=OIP.JZ3eTMeBLN8Kns45eIA_nAHaHw&pid=Api&P=0&h=180" alt="User" />
          </div>
          <div className="userprofile_info">
            <h3>{userData.name}</h3>
            <p>Id: {userData.userId}</p>
            <p>Email: {userData.email}</p>
          </div>
        </div>

        <div className="userprofile_form">
          <form onSubmit={handleSubmit} className='userprofile_form'>
            {/* Editable fields */}
            <div className="userprofile_formitem">
              <label>Name: </label>
              <input
                type="text"
                name="name"
                value={updatedData.name}
                onChange={handleInputChange}
                readOnly={!isEditable}
                className={isEditable ? 'editable' : ''}
              />
            </div>

            <div className="userprofile_formitem">
              <label>Email: </label>
              <input
                type="email"
                name="email"
                value={updatedData.email}
                onChange={handleInputChange}
                readOnly={!isEditable}
                className={isEditable ? 'editable' : ''} 
              />
            </div>

            <div className="userprofile_formitem">
              <label>Number: </label>
              <input
                type="text"
                name="number"
                value={updatedData.number}
                onChange={handleInputChange}
                readOnly={!isEditable}
                className={isEditable ? 'editable' : ''}
              />
            </div>

            {/* Non-editable fields */}
            <div className="userprofile_formitem">
              <label>College: </label>
              <input type="text" value={college || ''} readOnly />
            </div>

            <div className="userprofile_formitem">
              <label>Department: </label>
              <input type="text" value={department || ''} readOnly />
            </div>

            {/* Fields only visible to students */}
            {role === 'Student' && (
              <>
                <div className="userprofile_formitem">
                  <label>PRN: </label>
                  <input type="text" value={userData.prn || ''} readOnly />
                </div>
                <div className="userprofile_formitem">
                  <label>Passing Year: </label>
                  <input type="text" value={userData.passingYear || ''} readOnly />
                </div>
                <div className="userprofile_formitem">
                  <label>Degree: </label>
                  <input type="text" value={userData.degree || ''} readOnly />
                </div>
              </>
            )}

            {/* Fields only visible to guides */}
            {role === 'Guide' && (
              <>
                <div className="userprofile_formitem">
                  <label>UID: </label>
                  <input type="text" value={userData.uid || ''} readOnly />
                </div>
                <div className="userprofile_formitem">
                  <label>Qualification: </label>
                  <input type="text" value={userData.qualification || ''} readOnly />
                </div>
                <div className="userprofile_formitem">
                  <label>Specialization: </label>
                  <input type="text" value={userData.specialization || ''} readOnly />
                </div>
                <div className="userprofile_formitem">
                  <label>Experience (Years): </label>
                  <input type="text" value={userData.experience || ''} readOnly />
                </div>
              </>
            )}

          </form>
        </div>
      </div>

      {/* Save button only appears in edit mode */}
      {isEditable && <button onClick={handleSubmit}>Save</button>}

      {/* "Change details" button */}
      {!isEditable && <button onClick={handleEditClick}>Change details</button>}
    </div>
  );
};

export default UserProfile;
