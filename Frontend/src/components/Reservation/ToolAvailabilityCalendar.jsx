import React, { useState, useEffect } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import { useLocation } from 'react-router-dom';
import moment from 'moment';
import './ReserveTools.css'
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { IoIosArrowBack } from 'react-icons/io';
import { ClipLoader } from 'react-spinners'

const localizer = momentLocalizer(moment);

const ToolAvailabilityCalendar = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true)
  // toolId = 'tool1dof951ghsm0fiq2xd'
  const queryParams = new URLSearchParams(location.search);
  const toolId = queryParams.get('toolId'); // Extract toolId from query params

  console.log('Tool ID:', toolId); // Check if toolId is being extracted

  useEffect(() => {
    // Fetch tool availability when the component loads
    fetchToolAvailability(moment().startOf('month'), moment().endOf('month'));
  }, []);

  // Function to fetch reservations for a given date range (e.g., month)
  const fetchToolAvailability = async (start_date, end_date) => {
    try {
      const formattedStart = start_date.format('YYYY-MM-DD');
      const formattedEnd = end_date.format('YYYY-MM-DD');

      // Fetch reservations for the entire month
      const response = await fetch(`http://localhost:5000/show/${toolId}/reservations?start_time=${formattedStart}&end_time=${formattedEnd}`);
      const data = await response.json();

      // Format the reservations into events for the calendar
      const formattedEvents = data.reservations.map(reservation => ({
        start: new Date(reservation.start),
        end: new Date(reservation.end),
        title: reservation.title,
        allDay: true  // Assume all-day reservations
      }));

      setEvents(formattedEvents);
      console.log(formattedEvents)
    } catch (error) {
      console.error("Error fetching availability:", error);
    }
    setLoading(false)
  };

  // Event styling based on status (reserved or available)
  const eventStyleGetter = (event) => {
    let backgroundColor = event.title.includes('Reserved') ? '#FF6347' : '#90EE90';
    return {
      style: {
        backgroundColor
      }
    };
  };

  // Handle month change event to fetch new reservations
  const handleRangeChange = (range) => {
    const start = moment(range.start);
    const end = moment(range.end);
    fetchToolAvailability(start, end);
  };

  const handleBack = async () => {
    window.history.back()
  }

  return (
    <div className='common-pg-contents'>
      {loading ? (<>
        <ClipLoader color='var(--secondary-color-1)' loading={loading} size={50} className='loader' />
        <p>Loading...</p>
      </>) : (
        <>
          <div className="back-arrow-div" >
            <span onClick={handleBack} className='back-arrow-span'><IoIosArrowBack className="back-arrow" />Back</span></div>

          <h2>Tool Availability Calendar</h2>
          <Calendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            eventPropGetter={eventStyleGetter}
            onRangeChange={handleRangeChange}  // Trigger fetching when range (month) changes
            views={['month', 'agenda']}  // Show only month view

            className='tool-calendar'
          />
        </>
      )}

    </div>
  );
};

export default ToolAvailabilityCalendar;


