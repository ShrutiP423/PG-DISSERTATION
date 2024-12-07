import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IoIosArrowBack, IoIosRemoveCircle } from 'react-icons/io';
import { message } from 'antd';
import './ReservationForm.css';
import { useParams } from 'react-router-dom';
import { ClipLoader } from 'react-spinners';
import { useAuth } from '../../AuthContext';
import { loadStripe } from '@stripe/stripe-js';
const stripe = await loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

function ReservationForm() {
    const { userId } = useAuth();
    const [tools, setTools] = useState({});
    const [timeSlots, setTimeSlots] = useState([{ reservationDate: '', returnDate: '', reservedQuantity: 0, availableQuantity: 0 }]);
    const { toolId } = useParams();
    const [totalDuration, setTotalDuration] = useState(0);
    const [reusability, setReusability] = useState('')
    const [totalPrice, setTotalPrice] = useState(0);
    const [totalQuantity, setTotalQuantity] = useState(0)
    const [durationPrice, setDurationPrice] = useState(0)
    const [quantityPrice, setQuantityPrice] = useState(0)
    const [loadingTool, setLoadingTool] = useState(true);
    const [match, setMatch] = useState('');

    useEffect(() => {
        const fetchTool = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/get/${toolId}`);
                if (res.status === 200) {
                    const resData = res.data[0];
                    const { adminId, price_per_hour, price_per_quantity, reusability } = resData;

                    // Fetch college match data
                    const college = await axios.get(`http://localhost:5000/${userId}/${adminId}/match`);

                    setTools(resData);
                    setDurationPrice(price_per_hour);
                    setQuantityPrice(price_per_quantity);
                    setReusability(reusability);
                    setMatch(college.data[0]);
                    setLoadingTool(false);
                }
            } catch (err) {
                console.error(err);
                message.error({content: 'Failed to fetch tool data.', duration: 3});
            }
        };
        fetchTool();
    }, [toolId, userId]);


    const handleTimeSlotChange = (index, field, value) => {

        const updatedSlots = [...timeSlots];
        updatedSlots[index][field] = value;
        setTimeSlots(updatedSlots);
        calculateTotals()
    };

    const addTimeSlot = () =>
        setTimeSlots([...timeSlots, { reservationDate: '', returnDate: '', reservedQuantity: 0, availableQuantity: 0 }]);

    const removeTimeSlot = (index) =>
        setTimeSlots(timeSlots.filter((_, i) => i !== index));

    const checkAvailabilityForSlot = async (index) => {
        const slot = timeSlots[index];
        if (!slot.reservationDate || !slot.returnDate) {
            return message.warning({content: 'Please provide both reservation and return dates.', duration: 3});
        }

        try {
            let response;
            if (reusability) {
                response = await axios.post(`http://localhost:5000/${toolId}/check-available-quantity-reusable`, {
                    timeSlots: [slot],
                });
            } else {
                response = await axios.post(`http://localhost:5000/${toolId}/check-available-quantity-non-reusable`, {
                    timeSlots: [slot],
                });
            }

            if (response.status === 200) {
                const availableQuantity = response.data.timeSlots[0].availableQuantity;

                // Use functional state update to ensure immediate re-render
                setTimeSlots((prevSlots) => {
                    const updatedSlots = [...prevSlots];
                    updatedSlots[index] = {
                        ...updatedSlots[index],
                        availableQuantity,
                    };
                    return updatedSlots;
                });

                message.success({content: 'Availability checked successfully.', duration: 3});
            }
        } catch (error) {
            console.error(error);
            message.error({content: 'Failed to check availability.', duration: 3});
        }
    };



    const calculateTotals = () => {
        let totalDuration = 0;
        let totalPrice = 0;
        let totalQty = 0;
    
        timeSlots.forEach((slot) => {
            if (slot.reservationDate && slot.returnDate) {
                const start = new Date(slot.reservationDate);
                const end = new Date(slot.returnDate);
                const duration = (end - start) / (1000 * 60 * 60); // Duration in hours
                totalDuration += duration;
    
                if (slot.reservedQuantity) {
                    totalQty += slot.reservedQuantity;
    
                    // Calculate the cost for this slot and add to totalPrice
                    const durationCost = duration * (tools?.price_per_hour || 0);
                    const quantityCost = slot.reservedQuantity * (tools?.price_per_quantity || 0);
    
                    totalPrice += durationCost + quantityCost;
                }
            }
        });
    
        // Ensure consistent floating-point arithmetic (rounding if necessary)
        totalDuration = parseFloat(totalDuration.toFixed(2));
        totalPrice = parseFloat(totalPrice.toFixed(2));
    
        // Debugging: Log total price to verify calculation
        console.log("Total Duration:", totalDuration, "Total Price:", totalPrice, "Total Quantity:", totalQty);
    
        // Update state
        setTotalDuration(totalDuration);
        setTotalPrice(totalPrice);
        setTotalQuantity(totalQty);
    };
    

    const onSubmitForm = async (e) => {
        e.preventDefault();
        try {
            const formData = {
                timeSlots, // Send combined time slots with reserved quantities
                totalPrice: parseFloat(totalPrice).toFixed(2),
                totalDuration: parseInt(totalDuration),
                totalQuantity: parseInt(totalQuantity),
                durationPrice: parseFloat(durationPrice).toFixed(2),
                quantityPrice: parseFloat(quantityPrice).toFixed(2),
                toolName: tools.toolName || ''
            };
            console.log(formData)

            const response1 = await axios.post(`http://localhost:5000/${userId}/${toolId}/create-checkout-session`, formData);
            const session = response1.data;

            const result = await stripe.redirectToCheckout({
                sessionId: session.id
            });
            if (result.error) {
                console.error(result.error);
            }
        } catch (error) {
            message.error({content: 'An unexpected error occurred', duration: 3})
            console.log(error)
        }
    };

    const handleReserve = async (e) => {
        e.preventDefault();
        console.log("Reserve button clicked");
        try {
            const formData = {
                totalQuantity,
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

    const handleBack = async () => {
        window.history.back()
    }


    return (
        <div className="common-pg-contents">
            <div className="back-arrow-div" >
                <span onClick={handleBack} className='back-arrow-span'><IoIosArrowBack className="back-arrow" />Back</span>
            </div>

            {loadingTool ? (
                <>
                    <ClipLoader color="var(--secondary-color-1)" loading={loadingTool} size={50} className="loader" />
                    <p>Loading...</p>
                </>
            ) : (
                <div className="reservation_form">
                    <div className='reserve-form-details'>

                        <div className="reservation_form_main" key={tools.id}>
                            <div className='row'>
                                <h2>{tools.toolName} Reservation</h2>
                                <hr />
                                <p className='col-6'>{tools.description}</p>
                                <p className='col-6'>Price per quantity: {tools.price_per_quantity}</p>
                                <p className='col-6'>Location: {tools.location}</p>
                                <p className='col-6'>Price per hour: {tools.price_per_hour}</p>

                            </div>
                        </div>

                        <form className="reservation_form_form">
                            <table className="table-bordered align-middle reservation-table">
                                <thead>
                                    <tr>
                                        <th>Reservation Date</th>
                                        <th>Return Date</th>
                                        <th>Check Availability</th>
                                        <th>Available / Reserved Quantity</th>
                                        {timeSlots.length > 1 && <th>Action</th>}
                                    </tr>
                                </thead>
                                <tbody>
                                    {timeSlots.map((slot, index) => (
                                        <tr key={index}>
                                            <td>
                                                <input
                                                    type="datetime-local"
                                                    value={slot.reservationDate}
                                                    onChange={(e) =>
                                                        handleTimeSlotChange(index, 'reservationDate', e.target.value)
                                                    }
                                                    required
                                                />
                                            </td>
                                            <td>
                                                <input
                                                    type="datetime-local"
                                                    value={slot.returnDate}
                                                    onChange={(e) =>
                                                        handleTimeSlotChange(index, 'returnDate', e.target.value)
                                                    }
                                                    required
                                                />
                                            </td>
                                            <td>
                                                <button
                                                    type="button"
                                                    onClick={() => checkAvailabilityForSlot(index)}
                                                    className="btn btn-secondary check-qty"
                                                >
                                                    {slot.loading ? (
                                                        <ClipLoader color="white" size={20} />
                                                    ) : (
                                                        'Check'
                                                    )}
                                                </button>
                                            </td>
                                            <td>
                                                <p>Available: {slot.availableQuantity}</p>
                                                <input
                                                    type="number"
                                                    value={slot.reservedQuantity || 0}
                                                    onChange={(e) =>
                                                        handleTimeSlotChange(index, 'reservedQuantity', Number(e.target.value))
                                                    }
                                                    min={0}
                                                    max={slot.availableQuantity}
                                                />
                                            </td>
                                            {timeSlots.length > 1 && (
                                                <td>
                                                    <IoIosRemoveCircle
                                                        onClick={() => removeTimeSlot(index)}
                                                        style={{ cursor: 'pointer', color: 'red' }}
                                                    />
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <button type="button" onClick={addTimeSlot} className="btn btn-primary mt-2">
                                Add Time Slot
                            </button>
                            <hr />
                            {match && match.college_match === 1 ? (
                                <>
                                    <div className='row'>
                                        <div className='col-12'>Total Price: &#8377; 0.00</div> {/* Display total price */}
                                    </div>
                                    <hr className='reserve-form-hr' />
                                    <div className="reservation_form_button">
                                        <button type="button" className=' btn btn-success' onClick={handleReserve}>Reserve</button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className='row'>
                                        <div className='col-12'>Total Price: &#8377; {totalPrice.toFixed(2)}</div> {/* Display total price */}
                                    </div>
                                    <hr className='reserve-form-hr' />
                                    <div className="reservation_form_button">

                                        <button type="button" className=' btn btn-success' onClick={onSubmitForm} >Pay</button>
                                    </div>
                                </>
                            )}

                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ReservationForm;
