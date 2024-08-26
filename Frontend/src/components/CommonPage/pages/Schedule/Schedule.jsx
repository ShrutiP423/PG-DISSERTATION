import React, { useState, useEffect } from 'react'
import './calender.css'
import { Link, useParams } from 'react-router-dom';
import Calender from './Calender';
import TaskCards from './TaskCards';
import { FaPlus } from 'react-icons/fa';
import Notes from './Notes';
import { useAuth } from '../../../../AuthContext'
import axios from 'axios'

export default function Schedule() {

  const [selectedDay, setSelectedDay] = useState(new Date());
  const [note, setNote] = useState('');
  const [eventDetails, setEventDetails] = useState({ title: '', date: '', From: '', to: '', description: '' });
  const { userId } = useAuth();
  const [events, setEvents] = useState([]);
  const [data, setData] = useState({ notes: [], events: [] });


  const formatDate = (date) => {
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
      console.log(response.data)
      console.log('Day Notes:', response.data.notes);
      console.log('DAy Events:', response.data.events);
    } catch (error) {
      console.error('Error fetching day data:', error);
    }
  };



  const handleDayClick = (day) => {
    setSelectedDay(day);
    fetchDayData(day);
  };

  const onNoteChange = (newNote) => {
    setNote(newNote);
  };


  const onSubmitEvent = async (e) => {
    e.preventDefault();
    const notify = e.target.notify.value === "true";
    const fromDate = new Date(e.target.From.value);
    const toDate = new Date(e.target.to.value);

    // Convert to UTC datetime format
    const fromUTCDate = fromDate.toISOString(); // "YYYY-MM-DDTHH:mm:ss.sssZ"
    const toUTCDate = toDate.toISOString();
    const eventData = {
      event: e.target.title.value,
      from: fromUTCDate,
      to: toUTCDate,
      description: e.target.description.value,
      notify: notify
    };

    console.log('Event Data:', eventData);

    try {
      const response = await fetch(`http://localhost:5000/${userId}/schedule/addEvent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(eventData)
      });

      if (response.ok) {
        console.log('Event added successfully!');
        setSelectedDay(new Date());
        await fetchdata(new Date());
        setEventDetails({ title: '', date: '', From: '', to: '', description: '' });
      } else {
        console.error('Failed to add event');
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
        await fetchDayData(new Date());
        setNote('');
      } else {
        console.error('Failed to add note');
      }
    } catch (error) {
      console.error('Error adding note:', error);
    }

    console.log(`Note for ${selectedDay}: ${note}`);
  };



  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEventDetails({ ...eventDetails, [name]: value });
  };


  return (
    <div className='common-pg-contents'>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to={`/${userId}/studentguide`}>Dissertation</Link></li>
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
        <TaskCards selectedDay={formatDate(selectedDay)} data={data} fetchDayData={fetchDayData} fetchData= {fetchData}/>
      </div>
    </div>
  );
};
