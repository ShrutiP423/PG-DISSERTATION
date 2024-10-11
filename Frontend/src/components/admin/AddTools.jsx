import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; // Import the hook
import './AddTools.css';
import { useAuth } from '../../AuthContext';

function AddTools() {
  const { userId } = useAuth(); // Note the parentheses to call useAuth
  const navigate = useNavigate(); // Initialize navigate hook

  const [formData, setFormData] = useState({
    adminId: userId, // Set adminId initially from userId
    toolName: '',
    description: '', // Fixed typo here from 'toolDescription'
    quantity: '',
    location: '', // Fixed typo here from 'availability'
  });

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
      const response = await axios.post('http://localhost:5000/tools/addTools', formData);
      if (response.status === 200) {
        console.log('Tool added successfully');
        navigate(-1); // Go to the previous page after successful submission
      }
    } catch (err) {
      console.error('Error: ', err);
    }
  };

  return (
    <div className="common-pg-contents">
      <div className="add_tools">
        <h2>Add Tool</h2>
        <div className="add_tools_main">
          <form onSubmit={onSubmitForm} className="add_tools_form container-fluid">
            <div className="col-12">
              <label>
                Tool Name<sup className="common-pg-necessary-sup">*</sup>
              </label>
              <input
                type="text"
                name="toolName"
                className="form-control"
                value={formData.toolName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-12">
              <label>
                Tool Description<sup className="common-pg-necessary-sup">*</sup>
              </label>
              <textarea
                name="description"
                className="form-control"
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-12">
              <label>
                Quantity<sup className="common-pg-necessary-sup">*</sup>
              </label>
              <input
                type="text"
                name="quantity"
                className="form-control"
                value={formData.quantity}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-12">
              <label>
                Location<sup className="common-pg-necessary-sup">*</sup>
              </label>
              <input
                type="text"
                name="location"
                className="form-control"
                value={formData.location}
                onChange={handleChange}
                required
              />
            </div>
            <div className="add_tools_button">
              <button type="submit" className="submit">Submit</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddTools;
