const pool = require('../config/dbconnection');
const uniqid = require('uniqid');

exports.addTools = async (req, res) => {
  const { adminId, toolName, description, quantity, location } = req.body;
  const toolId = 'tool' + uniqid();

  try {
    const sql = 'INSERT INTO Tools (toolId ,adminId, toolName,	description,	quantity,	available_quantity,	location) VALUES (?,?,?,?,?,?,?)';
    pool.query(sql, [toolId, adminId, toolName, description, quantity, quantity, location,], (err, result) => {

      if (err) {
        console.error('Error inserting Task data: ', err);
        res.status(500).send('Server error');
        return;
      }
      res.status(200).send('Tools Added successfully!');
    });
  } catch (error) {
    console.log("Error! ", error)
    res.status(500).send('Error!')
  }
}

exports.getTools = async (req, res) => {
  try {
    const sql = 'SELECT * FROM Tools';
    pool.query(sql, (err, result) => {
      if (err) {
        console.log('Error getting tools:', err);
        res.status(500).send('Server error');
        return;
      }
      res.json(result);
    });
  } catch (error) {
    console.error('Error in gettools:', error);
    res.status(500).send('Error');
  }
};


exports.getToolById = async (req, res)=>{
  try {
    const {toolId} = req.params
    pool.query('SELECT * FROM Tools WHERE toolid = ?',[toolId],(err, result)=>{
      if(err){
        console.log(err)
      }
      res.status(200).json(result)
    })
  } catch (error) {
    console.error('Error in gettools:', error);
    res.status(500).send('Error');
  }
}
// exports.reserveTool = async (req, res) => {
//   const { reservedQuantity, reservationDate, returnDate } = req.body;
//   const { userId, toolId } = req.params;
//   const reservationId = 'reserve' + uniqid();
//   const actionDate = new Date();

//   try {
//     const sql = 'INSERT INTO Reservations (reservationId,userId,toolId,reservedQuantity,reservationDate,actionDate,returnDate) VALUES (?,?,?,?,?,?,?)';
//     pool.query(sql, [reservationId, userId, toolId, reservedQuantity, reservationDate, actionDate, returnDate], (err, result) => {

//       if (err) {
//         console.error('Error inserting reservation data: ', err);
//         res.status(500).send('Server error');
//         return;
//       }
//       res.status(200).send('Reserved successfully!');
//     });
//   } catch (error) {
//     console.log("Error! ", error)
//     res.status(500).send('Error!')
//   }
// }

// exports.reserveTool = async (req, res) => {
//   const { reservedQuantity, timeSlots } = req.body;
//   const { toolId, userId } = req.params;
//   const reservationId = 'reserve_' + uniqid()

//   pool.query('INSERT INTO Reservations (reservationId, toolId, userId, reservedQuantity, createdAt, updatedAt) VALUES (?, ?, ?, ?, NOW(), NOW())', 
//     [reservationId, toolId, userId, reservedQuantity], 
//     (err, result) => {
//       if (err) {
//         console.error('Error inserting reservation: ', err);
//         return res.status(500).send('Error inserting reservation');
//       }


//       // Now insert the time slots into the ReservationTimeSlots table
//       let sqlInsertTimeSlot = 'INSERT INTO ReservationTimeSlots (reservationId, reservationDate, returnDate) VALUES (?, ?, ?)';

//       // Using a loop to insert each time slot
//       timeSlots.forEach((slot, index) => {
//         pool.query(sqlInsertTimeSlot, [reservationId, slot.reservationDate, slot.returnDate], (timeSlotErr, timeSlotResult) => {
//           if (timeSlotErr) {
//             console.error('Error inserting time slot: ', timeSlotErr);
//             return res.status(500).send('Error inserting time slot');
//           }

//           // Check if it's the last time slot
//           if (index === timeSlots.length - 1) {
//             res.status(201).json({ message: 'Reservation and time slots created successfully' });
//           }
//         });
//       });
//     }
//   );
// };


exports.reserveTool = async (req, res) => {
  const { userId, toolId } = req.params;
  const { reservedQuantity, timeSlots } = req.body;
  const reservationId = 'reserve_' + uniqid();

  try {
    // Step 1: Check for time slot clashes
    const conflictingSlots = [];

    // Use Promise.all to wait for all conflict checks to finish
    const conflictChecks = timeSlots.map(async (slot) => {
      const { reservationDate, returnDate } = slot;

      // Query to check for existing reservations that overlap with the new time slots
      const checkConflictQuery = `
          SELECT * FROM ReservationTimeSlots
          WHERE reservationId IN (
              SELECT reservationId FROM Reservations
              WHERE toolId = ? AND status = "Reserved"
          ) 
          AND ((reservationDate < ? AND returnDate > ?) 
          OR (reservationDate < ? AND returnDate > ?))
      `;

      return new Promise((resolve, reject) => {
        pool.query(checkConflictQuery, [toolId, returnDate, reservationDate, reservationDate, returnDate], (err, conflicts) => {
          if (err) {
            return reject(err); // Handle query error
          }
          if (conflicts.length > 0) {
            conflictingSlots.push(slot); // Push conflicting slot
          }
          resolve(); // Resolve the promise once the query finishes
        });
      });
    });

    // Wait for all conflict checks to complete
    await Promise.all(conflictChecks);

    // Step 2: If conflicts exist, return an error
    if (conflictingSlots.length > 0) {
      return res.status(400).json({ message: 'Some time slots conflict with existing reservations', conflictingSlots });
    }

    // Step 3: If no conflicts, proceed with reservation
    const insertReservationQuery = `INSERT INTO Reservations (reservationId, userId, toolId, reservedQuantity, createdAt) VALUES (?, ?, ?, ?, NOW())`;
    pool.query(insertReservationQuery, [reservationId, userId, toolId, reservedQuantity], (err, reservationResult) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'An error occurred while reserving the tool.' });
      }

      // Insert each time slot into ReservationTimeSlots table
      const insertTimeSlotQuery = `INSERT INTO ReservationTimeSlots (reservationId, reservationDate, returnDate) VALUES (?, ?, ?)`;
      const timeSlotPromises = timeSlots.map(slot => {
        return new Promise((resolve, reject) => {
          pool.query(insertTimeSlotQuery, [reservationId, slot.reservationDate, slot.returnDate], (err) => {
            if (err) return reject(err);
            resolve();

            const updateQuantity = 'UPDATE Tools SET available_quantity = available_quantity - ? WHERE Toolid = ?'
            pool.query(updateQuantity, [reservedQuantity, toolId], (err, result)=>{
              if(err){
                console.log(err)
              }
            })
          });
        });
      });

      // Wait for all time slots to be inserted
      return Promise.all(timeSlotPromises)
        .then(() => {
          res.status(200).json({ message: 'Tool reserved successfully' });
        })
        .catch((insertErr) => {
          console.error(insertErr);
          res.status(500).json({ message: 'An error occurred while inserting time slots.' });
        });
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'An error occurred' });
  }
};


exports.getReservation = async (req, res) => {
  try {
    const { userId } = req.params;
    const sql = 'SELECT * FROM Reservations WHERE userId = ?';
    pool.query(sql, [userId], (err, result) => {
      if (err) {
        console.log('Error getting reservation:', err);
        res.status(500).send('Server error');
        return;
      }
      res.json(result);
    });
  } catch (error) {
    console.error('Error in getReservation:', error);
    res.status(500).send('Error');
  }
};

exports.getReserveToolsByToolId = async (req, res) => {
  try {
    const { toolId } = req.params;
    const sql = 'SELECT * FROM Tools where toolId=? ';
    pool.query(sql, [toolId], (err, result) => {
      if (err) {
        console.log('Error getting tools:', err);
        res.status(500).send('Server error');
        return;
      }
      res.json(result);
    });
  } catch (error) {
    console.error('Error in getTools:', error);
    res.status(500).send('Error');
  }
}
exports.getReservationById = async (req, res) => {
  try {
    const { reservationId } = req.params;
    const sql = 'SELECT * FROM Reservations where reservationId=? ';
    pool.query(sql, [reservationId], (err, result) => {
      if (err) {
        console.log('Error getting dissertations:', err);
        res.status(500).send('Server error');
        return;
      }
      res.json(result);
    });
  } catch (error) {
    console.error('Error in getDissertations:', error);
    res.status(500).send('Error');
  }
};

exports.editReserveStatus = async (req, res) => {
  // const { taskName, description, startDate, endDate, priority, maxCredits } = req.body;
  const { status } = req.body;
  const { reservationId } = req.params;
  const { actionDate } = new Date();
  try {
    const sql = 'UPDATE Reservations SET status=?,	actionDate=? WHERE reservationId=?';
    pool.query(sql, [status, actionDate, reservationId], (err, result) => {

      if (err) {
        console.error('Error updating Task data: ', err);
        res.status(500).send('Server error');
        return;
      }
      res.status(200).send('Task Updated successfully!');
    });
  } catch (error) {
    console.log("Error! ", error)
    res.status(500).send('Error!')
  }
};

exports.checkReservations = (req, res) => {
  try {
    const { start_time, end_time } = req.query;  // Expecting start_time and end_time to include both date and time
    const { toolId } = req.params;               // The tool ID for which reservations are being checked

    // SQL query to join Reservations and ReservationTimeSlots to filter by toolId and time range
    const sql = `
      SELECT r.toolId, t.reservationDate, t.returnDate
      FROM ReservationTimeSlots t
      JOIN Reservations r ON r.reservationId = t.reservationId
      WHERE r.toolId = ?
      AND (
        (t.reservationDate BETWEEN ? AND ?)  -- Check if reservation start time is within the range
        OR (t.returnDate BETWEEN ? AND ?)    -- Check if return time is within the range
        OR (t.reservationDate <= ? AND t.returnDate >= ?)  -- Check if the reservation covers the entire period
      );
    `;

    // Execute the query with the given toolId and time range parameters
    pool.query(sql, [
      toolId, start_time, end_time, start_time, end_time, start_time, end_time
    ], (err, reservations) => {
      if (err) {
        console.error('Error occurred: ', err);
        return res.status(500).send('Error fetching reservations!');
      }

      // Format the reservation data to be shown with time slots
      const formattedReservations = reservations.map(reservation => ({
        start: reservation.reservationDate,  // Start date and time
        end: reservation.returnDate,         // End date and time
        title: `Reserved from ${new Date(reservation.reservationDate).toLocaleTimeString()} to ${new Date(reservation.returnDate).toLocaleTimeString()}`,  // Format for displaying reservation with time
        toolId: reservation.toolId           // The tool ID for which the reservation is made
      }));

      // Send the formatted reservations as JSON
      res.json({ toolId, reservations: formattedReservations });
    });

  } catch (error) {
    console.log("Error! ", error);
    res.status(500).send('Error fetching reservations!');
  }
};