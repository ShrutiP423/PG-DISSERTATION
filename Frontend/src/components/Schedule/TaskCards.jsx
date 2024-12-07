import React, { useState, useRef, useEffect } from 'react'
import './calender.css'
import { FaCross, FaEdit, FaRegMinusSquare, FaCheckCircle, FaPlusCircle } from 'react-icons/fa';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../AuthContext';
import { message } from 'antd';

const TaskCards = ({ selectedDay, data, fetchData, fetchDayData }) => {
  const { studentid, noteid, eventid } = useParams();
  const [editNote, setEditNote] = useState(null);
  const formRef = useRef(null);
  const { userId } = useAuth()

  if (!data) {
    return <div>No notes available</div>;
  }
  useEffect(() => {
    fetchData(selectedDay);
    fetchDayData(selectedDay)
  }, [selectedDay, data]);

  const handleDelete = async (noteid, type) => {
    let deletePath = '';
    if (type === 'event') {
      deletePath = `http://localhost:5000/${userId}/schedule/${noteid}/deleteEvent`;
    } else if (type === 'note') {
      deletePath = `http://localhost:5000/${userId}/schedule/${noteid}/deleteNote`;
    }

    try {
      const response = await fetch(deletePath, {
        method: 'DELETE'
      });

      if (response.ok) {
        message.success({content: 'Deleted successfully!', duration: 3})
      } else {
        message.error({content: 'Failed to delete event', duration: 3});
      }
    } catch (error) {
      console.error('Error deleting event:', error);
    }
  };


  const handleEventDone = async (noteId) => {
    try {
      const response = await fetch(`http://localhost:5000/${userId}/schedule/${noteId}/checkEvent`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      fetchDayData(selectedDay)
      message.success({content: 'Event done!', duration: 3})
      if (!response.ok) {
        message.error({content: 'Failed to mark event as done', duration: 3});
      }
    } catch (error) {
      console.error('Error marking note as done:', error);
    }
  };

  const handleNoteDone = async (noteId) => {
    try {
      const response = await fetch(`http://localhost:5000/${userId}/schedule/${noteId}/checkNote`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      fetchDayData(selectedDay)
      message.success({content:'Event done!', duration: 3})
      if (!response.ok) {
        message.error({content: 'Failed to mark note as done', duration: 3});
      }
    } catch (error) {
      console.error('Error marking note as done:', error);
    }
  };


  const handleNoteEdit = (note) => {
    setEditNote({ ...note });
  };

  const handleCancelEdit = () => {
    setEditNote(null);
  };

  const handleSubmitEdit = async (editedItem) => {
    try {
      const { id, ...rest } = editedItem;
      const itemId = editedItem.eventId || editedItem.noteId;
      const url = editedItem.event
        ? `http://localhost:5000/${userId}/schedule/${itemId}/updateEvent`
        : `http://localhost:5000/${userId}/schedule/${itemId}/updateNote`;

      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(rest)
      });

      if (response.ok) {
        fetchDayData(selectedDay)
        message.success({content: 'Updates successfully!', duration: 3})
        setEditNote(null);
      } else {
        message.error({content: 'Failed to update item', duration: 3});
      }
    } catch (error) {
      console.error('Error updating item:', error);
    }
  };

  return (
    <div ref={formRef} className="common-pg-task-cards common-pg-calender-container-col col-sm-12 col-lg-6 col-md-6">
      <h3>Tasks</h3>
      <hr />
      {data.notes.length > 0 || data.events.length > 0 ? (
        <>
          {data.notes.map((note) => (
            <div key={note.noteId} className="common-pg-task-card">
              {editNote && editNote.noteId === note.noteId ? (
                <div className="common-pg-edit-form">
                  <h4>Edit Note</h4>
                  <>
                    <textarea id="note" value={editNote.note} onChange={(e) => setEditNote({ ...editNote, note: e.target.value })}></textarea>
                    <br />
                    <div className="row">
                      <div className="col-6">
                        <button className='common-pg-schedule-btns' onClick={() => handleSubmitEdit(editNote)}>Save</button>
                      </div>
                      <div className="col-6">
                        <button className='common-pg-schedule-btns' onClick={handleCancelEdit}>Cancel</button>
                      </div>
                    </div>
                  </>
                </div>
              ) : (
                <div className="common-pg-note row">
                  <div className='col-9'>{note.note}</div>
                  <div className='col-3'>
                    <button className='common-pg-task-cards-extra-btn'>
                      {note.status ? <FaCheckCircle style={{ color: "green" }} /> : <FaPlusCircle onClick={() => handleNoteDone(note.noteId)} />}
                    </button>
                    <button className='common-pg-task-cards-extra-btn' onClick={() => handleNoteEdit(note)}><FaEdit /></button>
                    <button className='common-pg-task-cards-extra-btn' onClick={() => handleDelete(note.noteId, 'note')}><FaRegMinusSquare /></button>
                  </div>
                </div>
              )}
            </div>
          ))}
          {data.events.map((event) => (
            <div key={event.eventId} className="common-pg-task-card">
              {editNote && editNote.eventId === event.eventId ? (
                <div className="common-pg-edit-form">
                  <h4>Edit Event</h4>
                  <div className="row">
                    <div className="col-12"><label htmlFor="event">Event:</label></div>
                    <div className="col-12"><input type="text" id="event" value={editNote.event} onChange={(e) => setEditNote({ ...editNote, event: e.target.value })} /></div>
                  </div>
                  <div className="row">
                    <div className="col-12"><label htmlFor="description">Description:</label></div>
                    <div className="col-12"><input type="text" id="description" value={editNote.description} onChange={(e) => setEditNote({ ...editNote, description: e.target.value })} /></div>
                  </div>
                  <div className='row'>
                    <div className='col-6 cp-edit-duration'>
                      <label htmlFor="from">From:</label><br />
                      <input type="datetime-local" id="from" value={new Date(editNote.startDate).toISOString().slice(0, 16)} onChange={(e) => setEditNote({ ...editNote, from: e.target.value })} />
                    </div>
                    <div className='col-6 cp-edit-duration'>
                      <label htmlFor="to">To:</label><br />
                      <input type="datetime-local" id="to" value={new Date(editNote.endDate).toISOString().slice(0, 16)} onChange={(e) => setEditNote({ ...editNote, to: e.target.value })} />
                    </div>
                    <div className="row cp-outcome">
                      <div className="col-12"><label htmlFor="outcome">Outcome:</label></div>
                      <div className="col-12"><textarea id="outcome" value={editNote.outcome} onChange={(e) => setEditNote({ ...editNote, outcome: e.target.value })} /></div>
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-6">
                      <button className='common-pg-schedule-btns' onClick={() => handleSubmitEdit(editNote)}>Save</button>
                    </div>
                    <div className="col-6">
                      <button className='common-pg-schedule-btns' onClick={handleCancelEdit}>Cancel</button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className='common-pg-event row'>
                  <div className="col-9">
                    <details>
                      <summary className="title">{event.event}</summary>
                      <div className="description">Description: {event.description}</div>
                      <div className="description">Outcome: {event.outcome}</div>
                      <div className="from-to">
                        {new Date(event.startDate).toLocaleDateString('en-US', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: 'numeric',
                          minute: 'numeric'
                        })} - {new Date(event.endDate).toLocaleDateString('en-US', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: 'numeric',
                          minute: 'numeric'
                        })}
                      </div>
                    </details>
                  </div>
                  <div className='col-3'>
                    <button className='common-pg-task-cards-extra-btn'>
                      {event.status ? <FaCheckCircle style={{ color: "green" }} /> : <FaPlusCircle onClick={() => handleEventDone(event.eventId)} />}
                    </button>
                    <button className='common-pg-task-cards-extra-btn' onClick={() => handleNoteEdit(event)}><FaEdit /></button>
                    <button className='common-pg-task-cards-extra-btn' onClick={() => handleDelete(event.eventId, 'event')}><FaRegMinusSquare /></button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </>
      ) : (
        <p>No notes or events for this day.</p>
      )}
    </div>

  )
}
export default TaskCards;