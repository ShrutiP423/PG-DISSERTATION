import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './meeting.css';
import { message } from 'antd';
import { useAuth } from '../../AuthContext';

export default function Meeting() {
    const [eventDetails, setEventDetails] = useState({ title: '', start: '', durationHours: '', durationMinutes: '', agenda: '', timezone: '' });
    const { userId } = useParams();
    const {userRole} = useAuth()
    const navigate = useNavigate();
    
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setEventDetails({ ...eventDetails, [name]: value });
    };


    const onSubmitEvent = async (e) => {
        e.preventDefault();

        // Extract and combine duration
        const durationHours = parseInt(e.target.durationHours.value) || 0;
        const durationMinutes = parseInt(e.target.durationMinutes.value) || 0;
        const totalDurationInMinutes = durationHours * 60 + durationMinutes;

        // Convert start time to UTC
        const fromDate = new Date(e.target.start.value);
        const fromUTCDate = fromDate.toISOString(); // "YYYY-MM-DDTHH:mm:ss.sssZ"

        const meetingData = {
            topic: e.target.title.value,
            start: fromUTCDate,
            duration: totalDurationInMinutes, // Send duration in minutes
            timezone: e.target.timezone.value,
            agenda: e.target.agenda.value
        };

        console.log('Meeting Data:', meetingData);

        try {
            const response = await axios.post(`http://localhost:5000/${userId}/meet/schedule-meeting`, meetingData);
            if (response.status === 200) { // Check for successful status code
                // message.success('Meeting scheduled successfully!');
                if (userRole === 'Student') { navigate(`/${userId}/studentdashboard/meetings`) }
                else { navigate(`/${userId}/mentorprofile/meetings`) }
                setEventDetails({ title: '', start: '', durationHours: '', durationMinutes: '', agenda: '', timezone: '' });

            } else {
                message.error({
                    content: 'Failed to schedule meeting',
                    duration: 3});
            }
        } catch (error) {
            console.error('Error adding event:', error);
        }
    };

    return (
        <div className='common-pg-contents'>
            <nav aria-label="breadcrumb">
                <ol className="breadcrumb">
                    {userRole==='Student'?(
                        <li className="breadcrumb-item"><Link to={`/${userId}/studentdashboard/meetings`}>Meetings</Link></li>
                    ):(
                        <li className="breadcrumb-item"><Link to={`/${userId}/mentorprofile/meetings`}>Meetings</Link></li>
                    )}
                    
                    <li className="breadcrumb-item active" aria-current="page">Schedule</li>
                </ol>
            </nav>

            <div className="meeting-form-container">
                <h3>Meeting</h3>
                <hr style={{ background: 'white', width: '50%' }} />
                <div className='meeting-form'>
                    <form onSubmit={onSubmitEvent} className='common-pg-notes-events-form'>

                        <div className="row">
                            <div className="col-sm-12">
                                <label>Title:</label>
                                <input type="text" name="title" placeholder="Title" value={eventDetails.title} onChange={handleInputChange} required />
                            </div>
                        </div>

                        <div className="row">
                            <div className="col-sm-6">
                                <label>Start:</label>
                                <input type="datetime-local" name="start" value={eventDetails.start} onChange={handleInputChange} required />
                            </div>
                            <div className="col-sm-6">
                                <label for="durationHours">Duration:</label>
                                <div className='row'>
                                    <div className="col-sm-6"> <input type="number" id="durationHours" name="durationHours" min="0" value={eventDetails.durationHours} onChange={handleInputChange} placeholder="Hours" required />
                                    </div>
                                    <div className="col-sm-6"><input type="number" id="durationMinutes" name="durationMinutes" min="0" max="59" value={eventDetails.durationMinutes} onChange={handleInputChange} placeholder="Minutes" required />
                                    </div>
                                </div></div>
                        </div>
                        <div className="row">
                            <div className="col-sm-6">
                                <label>Agenda:</label>
                                <input type="text" name="agenda" placeholder="Description" value={eventDetails.agenda} onChange={handleInputChange} required />
                            </div>
                            <div className="col-sm-6"><label for="timezone">Timezone:</label>
                                <select id="timezone" name="timezone" required>
                                    <option value="UTC">UTC</option>
                                    <option value="America/New_York">Eastern Time (US & Canada)</option>
                                    <option value="America/Chicago">Central Time (US & Canada)</option>
                                    <option value="America/Denver">Mountain Time (US & Canada)</option>
                                    <option value="America/Los_Angeles">Pacific Time (US & Canada)</option>
                                    <option value="Europe/London">London</option>
                                    <option value="Europe/Paris">Paris</option>
                                    <option value="Asia/Tokyo">Tokyo</option>
                                    <option value="Asia/Kolkata">India Standard Time</option>
                                </select></div>
                        </div>

                        <div className="row">
                            <div className="col-sm-12">
                                <button type="submit" id='meeting-btn'>Save</button>
                            </div>

                        </div>
                    </form>


                </div></div>
        </div >
    )
}

