const pool = require('../config/dbconnection'); // Import the database pool
const adminTable = require('../Models/adminTable');
const collegeTable = require('../Models/collegeTable');
const departmentsTable = require('../Models/departmentTable');
const createDissertationsTable = require('../Models/dissertationTable');
const createEventsTable = require('../Models/eventsTable');
const createMeetTable = require('../Models/meetTable');
const createMessagesTable = require('../Models/messageTable');
const createNotesTable = require('../Models/noteTable');
const createUserTable = require('../Models/userTable');
const createStudentTable = require('../Models/studentTable');
const createGuideTable = require('../Models/guideTable');
const createNotificationsTable = require('../Models/notificationTable');
const createRequestsTable = require('../Models/requestTable');
const createReservationsTable = require('../Models/reservationTable');
const createReservationTimeSlotsTable = require('../Models/timeSlotsTable');
const createSubmissionsTable = require('../Models/submissionTable');
const createTasksTable = require('../Models/tasksTable');
const createTemplatesTable = require('../Models/templateTable');
const createToolsTable = require('../Models/toolsTable');
const createUserBookInteractionsTable = require('../Models/userBookInteractionTable');
const addForeignKeyConstraints = require('../Models/altering')

const createTables = async () => {
  const tables = [collegeTable, departmentsTable, createUserTable, createStudentTable, createGuideTable, adminTable, createDissertationsTable,
    createEventsTable,
    createMeetTable,
    createMessagesTable,
    createNotesTable, createNotificationsTable,    createToolsTable,
    createRequestsTable,
    createReservationsTable,
    createReservationTimeSlotsTable,     createTasksTable,createSubmissionsTable,

    createTemplatesTable,

    createUserBookInteractionsTable,];

  try {
    const connection = await pool.promise().getConnection();

    for (const table of tables) {
      await connection.query(table);
      console.log('Table created successfully:', table.split('(')[1].split(' ')[0]);
    }

    // await connection.query(addForeignKeyConstraints);

    // connection.release();
  } catch (error) {
    console.error('Error creating tables:', error);
  }
};

module.exports = createTables;
