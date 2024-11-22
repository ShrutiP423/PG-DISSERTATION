import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './AddTools.css';
import { useAuth } from '../../AuthContext';
import { IoIosArrowBack } from 'react-icons/io';

function AddTools() {
  const { userId } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    adminId: userId,
    toolName: '',
    description: '',
    quantity: '',
    location: '',
    pricePerHour: '',
    pricePerQuantity: '',
    reusability: 1, 
    replenishment_interval: '' // Initially empty
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleRadioChange = (e) => {
    setFormData({
      ...formData,
      reusability: parseInt(e.target.value),
      replenishment_interval: e.target.value === '0' ? formData.replenishment_interval : '', // Clear replenishment interval for reusable tools
    });
  };

  const onSubmitForm = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:5000/tools/addTools', formData);
      if (response.status === 200) {
        console.log('Tool added successfully');
        navigate(-1);
      }
    } catch (err) {
      console.error('Error: ', err);
    }
  };  

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className="common-pg-contents">
      <div className="back-arrow-div" >
      <span onClick={handleBack} className='back-arrow-span'><IoIosArrowBack className="back-arrow" />Back</span></div>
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

            <div className="col-12">
              <label>
                Price Per Hour<sup className="common-pg-necessary-sup">*</sup>
              </label>
              <input
                type="number"
                name="pricePerHour"
                className="form-control"
                value={formData.pricePerHour}
                onChange={handleChange}
                step="0.001" 
                min="0"
                required
              />
            </div>

            <div className="col-12">
              <label>
                Price Per Quantity<sup className="common-pg-necessary-sup">*</sup>
              </label>
              <input
                type="number"
                name="pricePerQuantity"
                className="form-control"
                value={formData.pricePerQuantity}
                onChange={handleChange}
                step="0.001" 
                min="0" 
                required
              />
            </div>

            <div className="col-12">
              <label>
                Reusability<sup className="common-pg-necessary-sup">*</sup>
              </label>
              <div>
                <label className="radio-label">
                  <input
                    type="radio"
                    name="reusability"
                    value="1"
                    checked={formData.reusability === 1}
                    onChange={handleRadioChange}
                  />
                  Yes
                </label>
                <label className="radio-label">
                  <input
                    type="radio"
                    name="reusability"
                    value="0"
                    checked={formData.reusability === 0}
                    onChange={handleRadioChange}
                  />
                  No
                </label>
              </div>
            </div>

            {/* Conditional Replenishment Interval Field */}
            {formData.reusability === 0 && (
              <div className="col-12">
                <label>
                  Replenishment Interval (in days)<sup className="common-pg-necessary-sup">*</sup>
                </label>
                <input
                  type="number"
                  name="replenishment_interval"
                  className="form-control"
                  value={formData.replenishment_interval}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </div>
            )}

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
