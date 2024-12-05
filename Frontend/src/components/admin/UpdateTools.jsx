import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import './AddTools.css';
import { useAuth } from '../../AuthContext';
import { IoIosArrowBack } from 'react-icons/io';

function UpdateTools() {
  const { userId } = useAuth();
  const navigate = useNavigate();
  const { toolId } = useParams(); // Ensure toolid is captured correctly
 
  const [formData, setFormData] = useState({
    adminId: userId,
    toolName: '',
    description: '',
    quantity: '',
    location: '',
    price_per_hour: '', // Ensure consistent naming
    price_per_quantity: '', // Ensure consistent naming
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
      replenishment_interval: e.target.value === '0' ? formData.replenishment_interval : '',
    });
  };

  const onSubmitForm = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put(`http://localhost:5000/${toolId}/editTools`, formData);
      if (res.status === 200) {
        navigate(-1);
      }
    } catch (error) {
      console.error('Error in updating task', error);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  useEffect(() => {
    const fetchToolData = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/get/${toolId}`);
        console.log(response.data[0])
        if (response.data) {
          const fetchedData = response.data[0]; // Ensure correct data structure
          setFormData({
            adminId: fetchedData.adminId,
            toolName: fetchedData.toolName,
            description: fetchedData.description,
            quantity: fetchedData.quantity,
            available_quantity: fetchedData.available_quantity,
            location: fetchedData.location,
            price_per_hour: fetchedData.price_per_hour, // Ensure consistency
            price_per_quantity: fetchedData.price_per_quantity, // Ensure consistency
            reusability: fetchedData.reusability,
            replenishment_interval: fetchedData.replenishment_interval,
            old_qty: fetchedData.quantity
          });
        } else {
          console.error('No data found for the tool.');
        }
      } catch (error) {
        console.error('Error fetching tool data:', error);
      }
    };

    fetchToolData();
  }, [toolId, userId]); // Adding toolid as dependency

  return (
    <div className="common-pg-contents">
      <div className="back-arrow-div">
        <span onClick={handleBack} className="back-arrow-span">
          <IoIosArrowBack className="back-arrow" />Back
        </span>
      </div>
      <div className="add_tools">
        <h2>Edit Tool</h2>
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
                Available Quantity<sup className="common-pg-necessary-sup">*</sup>
              </label>
              <input
                type="text"
                name="available_quantity"
                className="form-control"
                value={formData.available_quantity}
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
                name="price_per_hour" // Ensure consistent naming
                className="form-control"
                value={formData.price_per_hour}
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
                name="price_per_quantity" // Ensure consistent naming
                className="form-control"
                value={formData.price_per_quantity}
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

export default UpdateTools;
