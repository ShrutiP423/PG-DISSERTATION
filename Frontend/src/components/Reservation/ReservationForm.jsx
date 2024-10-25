import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useParams } from 'react-router-dom';
import { IoIosRemoveCircle } from 'react-icons/io';
import './ReservationForm.css';
// import { message } from 'antd';
import { Form, Input, Button, DatePicker, message } from 'antd';
import { loadStripe } from '@stripe/stripe-js';
import { ClipLoader } from 'react-spinners';

const stripe = await loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

function ReservationForm() {
    const userId = localStorage.getItem('userId'); // Fetch userId from local storage
    const { toolId } = useParams(); // Get toolId from the URL
    const [match, setMatch] = useState('')
    const [loading, setLoading] = useState(true)

    // Manage multiple time slots
    const [timeSlots, setTimeSlots] = useState([{ reservationDate: '', returnDate: '' }]);
    const [conflictingSlots, setConflictingSlots] = useState([]);
    const [totalPrice, setTotalPrice] = useState(0); // Initialize as a number

    // Initialize reservedQuantity as a number (0)
    const [reservedQuantity, setReservedQuantity] = useState(0);

    const [tools, setTools] = useState([]);

    useEffect(() => {
        getTools()
    }, [toolId]);

    const getTools = async () => {

        try {
            const res = await axios.get(`http://localhost:5000/get/${toolId}`);
            const resData = res.data[0];
            setTools(resData);  // Set tools data

            const { adminId } = res.data[0];  // Ensure `adminId` is coming from the fetched tools data
            console.log(adminId)
            // if (adminId) {  // Check if adminId exists
            const college = await axios.get(`http://localhost:5000/${userId}/${adminId}/match`);
            const collegeData = college.data[0];
            setMatch(collegeData);  // Set match data
            // }
            console.log(match)
        } catch (error) {
            console.error('There was an error fetching the tools!', error);
        }
        setLoading(false)
    }

    // Function to handle changes in date-time inputs for each time slot
    const handleTimeSlotChange = (index, field, value) => {
        const updatedTimeSlots = [...timeSlots];
        updatedTimeSlots[index][field] = value;
        setTimeSlots(updatedTimeSlots);
    };

    // Function to add a new time slot row
    const addTimeSlot = () => {
        setTimeSlots([...timeSlots, { reservationDate: '', returnDate: '' }]);
    };

    // Function to remove a time slot row
    const removeTimeSlot = (index) => {
        const updatedTimeSlots = timeSlots.filter((_, i) => i !== index);
        setTimeSlots(updatedTimeSlots);
    };

    // Form submission
    const onSubmitForm = async (e) => {
        e.preventDefault();
        try {

            console.log('stripe:', stripe)
            const formData = {
                reservedQuantity,
                timeSlots, // Send all time slots
                totalPrice: parseFloat(totalPrice).toFixed(2),
                toolName: tools.toolName ? tools.toolName : ''
            };

            const response1 = await axios.post(`http://localhost:5000/${userId}/${toolId}/create-checkout-session`, formData);

            // No need to parse the response with .json() in Axios, just access response.data
            const session = response1.data;

            const result = await stripe.redirectToCheckout({
                sessionId: session.id
            });

            if (result.error) {
                console.error(result.error);
            }

            // // Send the reservation data to the backend API
            // const response = await axios.post(`http://localhost:5000/${userId}/tools/reserve/${toolId}`, formData);
            // if (response.status === 200) {
            //     console.log('Tool reserved successfully');
            //     message.success(response.data.message);
            //     // Optionally, you can redirect or display a success message
            // }

        } catch (error) {
            if (error.response && error.response.status === 400) {
                const slots = error.response.data.conflictingSlots;
                setConflictingSlots(slots);
                console.log(conflictingSlots);
                message.error(error.response.data.message); // Show error message

            } else {
                console.log(error)
                message.error('An unexpected error occurred'); // General error message
            }
        }
    };

    const handleReserve = async (e) => {
        e.preventDefault();
        try {
            const formData = {
                reservedQuantity,
                timeSlots, // Send all time slots
                totalPrice: 0.00
            };

            const response = await axios.post(`http://localhost:5000/${userId}/tools/reserve/${toolId}`, formData);
            if (response.status === 200) {
                console.log('Tool reserved successfully');
                message.success(response.data.message);
                // Optionally, you can redirect or display a success message
            }

        } catch (error) {
            console.log(error)
            message.error({ content: 'An unexpected error occurred', duration: 3 }); // General error message
        }
    }

    const calculateTotalPrice = () => {
        const pricePerHour = tools.price_per_hour ? tools.price_per_hour : 0;
        const pricePerQuantity = tools.price_per_quantity ? tools.price_per_quantity : 0;
        let totalDurationPrice = 0;
        let totalQuantityPrice = 0;

        // Calculate total duration price
        timeSlots.forEach(slot => {
            const reservationDate = new Date(slot.reservationDate);
            const returnDate = new Date(slot.returnDate);
            if (!isNaN(reservationDate.getTime()) && !isNaN(returnDate.getTime())) {
                const durationInHours = (returnDate - reservationDate) / (1000 * 60 * 60);
                if (durationInHours > 0) {
                    totalDurationPrice += durationInHours * pricePerHour;
                }
            }
        });

        // Calculate total quantity price
        totalQuantityPrice = reservedQuantity * pricePerQuantity;

        // Set total price
        setTotalPrice(totalDurationPrice + totalQuantityPrice);
        console.log('prive', totalPrice)
    };

    useEffect(() => {
        calculateTotalPrice();
    }, [timeSlots, reservedQuantity, tools]);

    const handleBack = async () => {
        window.history.back()
    }

    return (
        <div className="common-pg-contents">
            {loading ? (<>
                <ClipLoader color='var(--secondary-color-1)' loading={loading} size={50} className='loader' />
                <p>Loading...</p>
            </>) : (
                <div className="reservation_form">
                    <div className='reserve-form-details'>

                        <div className="reservation_form_main" key={tools.id}>
                            <div>
                                <h2>{tools.toolName} Reservation</h2>
                                <hr />
                                <p>{tools.description}</p>
                                <p>Available quantity: {tools.available_quantity}</p>
                                <p>Location: {tools.location}</p>
                                <p>Price per hour: {tools.price_per_hour}</p>
                                <p>Price per quantity: {tools.price_per_quantity}</p>
                            </div>
                        </div>
                        <form className='reservation_form_form container-fluid'>
                            <div className="col-12">
                                <label>Reserved Quantity:<sup className='common-pg-necessary-sup'>* </sup></label>&nbsp;
                                <input
                                    type="number"
                                    name="reservedQuantity"
                                    className='reserve-form-control'
                                    id='reserved-qty'
                                    value={reservedQuantity}
                                    onChange={(e) => {
                                        const inputValue = Number(e.target.value) || 0;
                                        const max = tools.available_quantity > 0 ? tools.available_quantity : 0;

                                        // Ensure the value stays within min and max range
                                        if (inputValue > max) {
                                            setReservedQuantity(max);
                                        } else if (inputValue < 0) {
                                            setReservedQuantity(0);
                                        } else {
                                            setReservedQuantity(inputValue);
                                        }
                                    }}
                                    min={0}
                                    max={tools.available_quantity > 0 ? tools.available_quantity : 0}
                                    required
                                />
                            </div>

                            {timeSlots.map((slot, index) => (
                                <div key={index} className="time-slot row">
                                    <div className="col-5">
                                        <label>Reservation Date<sup className='common-pg-necessary-sup'>*</sup></label>
                                        <input
                                            type="datetime-local"
                                            name="reservationDate"
                                            className='reserve-form-control'
                                            value={slot.reservationDate}
                                            onChange={(e) => handleTimeSlotChange(index, 'reservationDate', e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="col-5">
                                        <label>Return Date<sup className='common-pg-necessary-sup'>*</sup></label>
                                        <input
                                            type="datetime-local"
                                            name="returnDate"
                                            className='reserve-form-control'
                                            value={slot.returnDate}
                                            onChange={(e) => handleTimeSlotChange(index, 'returnDate', e.target.value)}
                                            required
                                        />
                                    </div>
                                    {timeSlots.length > 1 && (
                                        <div className="col-2">
                                            <IoIosRemoveCircle
                                                className='remove-time-slot'
                                                onClick={() => removeTimeSlot(index)}
                                            />
                                        </div>
                                    )}
                                </div>
                            ))}

                            <div className="add-time-slot-btn">
                                <button type="button" onClick={addTimeSlot} className='add-time-slot'>
                                    Add Another Time Slot
                                </button>
                            </div>
                            <hr className='reserve-form-hr' />
                            {match && match.college_match === 1 ? (
                                <>
                                    <div className='row'>
                                        <div className='col-12'>Total Price: &#8377; 0.00</div> {/* Display total price */}
                                    </div>
                                    <hr className='reserve-form-hr' />
                                    <div className="reservation_form_button">
                                        <button type="reset" className='back' onClick={handleBack}>Back</button>
                                        <button type="button" className='submit' onClick={handleReserve}>Reserve</button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className='row'>
                                        <div className='col-12'>Total Price: &#8377; {totalPrice.toFixed(2)}</div> {/* Display total price */}
                                    </div>
                                    <hr className='reserve-form-hr' />
                                    <div className="reservation_form_button">
                                        <button type="reset" className='back' onClick={handleBack}>Back</button>
                                        <button type="button" className='submit' onClick={onSubmitForm} >Pay</button>
                                    </div>
                                </>
                            )}

                        </form>

                    </div>

                    {conflictingSlots.length ? (
                        <div className='common-pg-submissions'>
                            <h3>Conflicting slots</h3>
                            <hr />
                            <table className='common-pg-submissions-table tool-reserve-conflict'>
                                <thead>
                                    <tr>
                                        <th>Reservation Date</th>
                                        <th>Return Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {conflictingSlots.map((slot, index) => (
                                        <tr key={index}>
                                            <td>{slot.reservationDate}</td>
                                            <td>{slot.returnDate}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : null}
                </div>
            )}

        </div>
    );
}

export default ReservationForm
