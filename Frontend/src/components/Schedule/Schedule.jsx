import React, { useState, useEffect } from 'react'
import './calender.css'
import { Link, useParams } from 'react-router-dom';
import Calender from './Calender';
import TaskCards from './TaskCards';
import { FaPlus } from 'react-icons/fa';
import Notes from './Notes';
import { useAuth } from '../../AuthContext'
import axios from 'axios'
import { message } from 'antd'

export default function Schedule() {

  const [selectedDay, setSelectedDay] = useState(new Date());
  const [note, setNote] = useState('');
  const [eventDetails, setEventDetails] = useState({ title: '', date: '', From: '', to: '', description: '', outcome: '' });
  const { userId } = useAuth();
  const [events, setEvents] = useState([]);
  const [data, setData] = useState({ notes: [], events: [] });


  const formatDate = (date) => {
    if (!(date instanceof Date)) {
      date = new Date(date)
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-indexed
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    fetchData()
  }, []);

  const fetchData = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/${userId}/schedulebydate`); // Replace with your API URL
      setEvents(response.data)
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  };

  const fetchDayData = async (day) => {
    const date = formatDate(day)
    try {
      const response = await axios.get(`http://localhost:5000/${userId}/schedule/${date}`);
      setData(response.data)
    } catch (error) {
      console.error('Error fetching day data:', error);
    }
  };



  const handleDayClick = (day) => {
    if (!(day instanceof Date)) {
      day = new Date(day); // Ensure day is a Date object
    }
    setSelectedDay(day);
    fetchDayData(day);
  };

  const onNoteChange = (newNote) => {
    setNote(newNote);
  };


  const onSubmitEvent = async (e) => {
    e.preventDefault();
    // const notify = e.target.notify.value === "true";
    const fromDate = e.target.From.value
    const toDate = e.target.to.value
    
    // // Adjust the date to remove the time zone offset and only keep the date part
    // const fromDateOnly = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
    // const toDateOnly = new Date(toDate.getFullYear(), toDate.getMonth(), toDate.getDate());
    
    // // Convert to UTC datetime format
    // const fromUTCDate = fromDateOnly.toISOString().split('T')[0]; // "YYYY-MM-DD"
    // const toUTCDate = toDateOnly.toISOString().split('T')[0];
    
    const eventData = {
      event: e.target.title.value,
      from: fromDate,
      to: toDate,
      description: e.target.description.value,
      // notify: notify
    };

    // console.log('Event Data:', eventData);

    try {
      const response = await fetch(`http://localhost:5000/${userId}/schedule/addEvent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(eventData)
      });

      if (response.ok) {
        // console.log('Event added successfully!');
        message.success({content: 'Event added successfully!', duration: 3})
        setSelectedDay(new Date());
        await fetchData(new Date());
        setEventDetails({ title: '', date: '', From: '', to: '', description: '' });
      } else {
        message.error({content: 'Failed to add event', duration: 3});
      }
    } catch (error) {
      console.error('Error adding event:', error);
    }
  };


  const onSubmitNote = async (e) => {
    e.preventDefault();

    try {
      const utcDate = new Date(Date.UTC(selectedDay.getFullYear(), selectedDay.getMonth(), selectedDay.getDate()));

      const response = await fetch(`http://localhost:5000/${userId}/schedule/addNote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ note: note, date: utcDate })
      });

      if (response.ok) {
        message.success({content: 'Note added successfully!', duration: 3})
        await fetchDayData(selectedDay);
        setNote('');
      } else {
        message.error({content: 'Failed to add note', duration: 3});
      }
    } catch (error) {
      console.error('Error adding note:', error);
    }

  };


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEventDetails({ ...eventDetails, [name]: value });
  };


  return (
    <div className='common-pg-contents'>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item active" aria-current="page">Schedule</li>
        </ol>
      </nav>

      <div className="common-pg-calender-container row">
        <Calender
          selectedDay={selectedDay}
          onDayClick={handleDayClick}
          events={events}
        />
        {selectedDay && (
          <Notes selectedDay={selectedDay} note={note} eventDetails={eventDetails} handleInputChange={handleInputChange} onNoteChange={onNoteChange} onSubmitNote={onSubmitNote} onSubmitEvent={onSubmitEvent} />

        )}
      </div>
      <div className='common-pg-task-container'>
        <TaskCards selectedDay={formatDate(selectedDay)} data={data} fetchDayData={fetchDayData} fetchData={fetchData} />
      </div>
    </div>
  );
};
