import React, { useState } from 'react';
import axios from 'axios';
import { Link, useParams } from 'react-router-dom';
import "./ReservationForm.css";

function ReservationForm() {
    const userId = localStorage.getItem('userId')
    const {toolId}=useParams()
    const [formData, setFormData] = useState({
        reservedQuantity: '',
        reservationDate: '',
        returnDate: '',
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const onSubmitForm = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post(`http://localhost:5000/${userId}/tools/reserve/${toolId}`, formData);
            if (response.status === 200) {
                console.log('Tool reserved successfully');
            }
        } catch (err) {
            console.error('Error: ', err);
        }
    };

    return (
        <div className="common-pg-contents">
            <div className="reservation_form">
                <h2>Tool Reservation</h2>
                <div className="reservation_form_main">
                    <form onSubmit={onSubmitForm} className='reservation_form_form container-fluid'>
                            <div className="col-12">
                                <label>
                                    Reserved Quantity<sup className='common-pg-necessary-sup'>*</sup>
                                </label>
                                <input
                                    type="text"
                                    name="reservedQuantity"
                                    className='form-control'
                                    value={formData.reservedQuantity}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                      
                                <div className="col-12">
                                    <label>
                                        Reservation Date<sup className='common-pg-necessary-sup'>*</sup>
                                    </label>
                                    <input
                                        type="datetime-local"
                                        name="reservationDate"
                                        className='form-control'
                                        value={formData.reservationDate}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            
                            <div className="col-12">
                                <label>
                                    Return Date<sup className='common-pg-necessary-sup'>*</sup>
                                </label>
                                <input
                                    type="datetime-local"
                                    name="returnDate"
                                    className='form-control'
                                    value={formData.returnDate}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                       
                        <div className="reservation_form_button">
                            <Link to={`/showtools`}><button type="reset" className='back'>Back</button></Link>
                            <button type="submit" className='submit'>Submit</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default ReservationForm;
