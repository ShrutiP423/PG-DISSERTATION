import React, { useState, useEffect } from 'react'
import './calender.css'
import { Link, useParams } from 'react-router-dom';
import Calender from './Calender';
import TaskCards from './TaskCards';
import { FaPlus } from 'react-icons/fa';
import Notes from './Notes';
import { useAuth } from '../../../../AuthContext'

export default function Schedule() {

  const [selectedDay, setSelectedDay] = useState(new Date());
  const [note, setNote] = useState('');
  const [task, setTasks] = useState([]);


  const [eventDetails, setEventDetails] = useState({ title: '', date: '', From: '', to: '', description: '' });
  const { studentid, taskId } = useParams();
  const { userId } = useAuth();
  const [events, setEvents] = useState([]);
  console.log(selectedDay)

  const formattedDate = selectedDay.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric'
  });
  console.log(formattedDate)
  const handleDayClick = (day) => {
    setSelectedDay(day);
    fetchEventsForDate(day);
  };

  const onNoteChange = (newNote) => {
    setNote(newNote);
  };

  useEffect(() => {
    const today = new Date();
    fetchEventsForDate(today);
  }, []);

// Function to fetch all events and notes
const fetchAllEvents = async () => {
  try {
    const response = await fetch(`http://localhost:5000/${userId}/schedule`);
    const data = await response.json();

    const eventDates = [];

    // Extract event dates
    data.events.forEach(item => {
      if (item.event && item.from && item.to) {
        const fromDate = new Date(item.from);
        const toDate = new Date(item.to);
        for (let date = fromDate; date <= toDate; date.setDate(date.getDate() + 1)) {
          eventDates.push(date.toDateString());
        }
      }
    });

    // Extract note dates
    data.notes.forEach(item => {
      if (item.notes) {
        const noteDate = new Date(item.date);
        noteDate.setDate(noteDate.getDate() - 1); // Subtract one day
        eventDates.push(noteDate.toDateString());
      }
    });

    const uniqueEventDates = Array.from(new Set(eventDates));
    setEvents(uniqueEventDates);
  } catch (error) {
    console.error('Error fetching events:', error);
  }
};

// Function to fetch events and notes for a specific date
const fetchEventsForDate = async (selectedDay) => {
  try {
    const formattedDate = selectedDay.toISOString().slice(0, 10); // 'YYYY-MM-DD'
    const response = await fetch(`http://localhost:5000/${userId}/schedule/${formattedDate}`);
    const data = await response.json();

    const filteredEvents = data.events.filter(item => {
      const eventFromDate = new Date(item.startDate).toISOString().slice(0, 10);
      const eventToDate = new Date(item.endDate).toISOString().slice(0, 10);
      return formattedDate >= eventFromDate && formattedDate <= eventToDate;
    });

    const filteredNotes = data.notes.filter(item => {
      const noteDate = new Date(item.date).toISOString().slice(0, 10);
      return formattedDate === noteDate;
    });

    const filteredTasks = [...filteredEvents, ...filteredNotes];

    if (filteredTasks.length > 0) {
      console.log('Tasks from API:', filteredTasks); // Log the tasks if they exist
      setTasks(filteredTasks);
    } else {
      console.log('No tasks found for the selected day');
      setTasks([]);
    }
  } catch (error) {
    console.error('Error fetching events for the selected date:', error);
  }
};


  const onSubmitEvent = async (e) => {
    e.preventDefault();
    const notify = e.target.notify.value === "true";
    const eventData = {
      event: e.target.title.value,
      from: e.target.From.value,
      to: e.target.to.value,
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
        await fetchEvents(new Date());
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
      const response = await fetch(`http://localhost:5000/${userId}/schedule/addNote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ note: note, date: formattedDate })
      });

      console.log(selectedDay)
      if (response.ok) {
        await fetchEvents(new Date());
        setNote('');
        console.log('Note added successfully!');
      } else {
        console.error('Failed to add note');
      }
    } catch (error) {
      console.error('Error adding note:', error);
    }

    console.log(`Note for ${formattedDate}: ${note}`);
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
        <TaskCards selectedDay={selectedDay} notes={task} fetchEvents={fetchEventsForDate} />
      </div>
    </div>
  );
};
