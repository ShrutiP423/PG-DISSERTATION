const pool = require('../config/dbconnection');
const uniqid = require('uniqid');
const cron = require('node-cron');

exports.addTools = async (req, res) => {
  const { adminId, toolName, description, quantity, location, pricePerHour, pricePerQuantity, reusability, replenishment_interval } = req.body;
  const toolId = 'tool' + uniqid();
  const lastReplenishDate = reusability === 0 ? new Date() : null;

  try {
    const sql = 'INSERT INTO Tools (toolId ,adminId, toolName,	description,	quantity,	available_quantity,	location,price_per_hour,price_per_quantity,reusability, replenishment_interval, last_replenishment_date) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)';
    pool.query(sql, [toolId, adminId, toolName, description, quantity, quantity, location, pricePerHour, pricePerQuantity, reusability, reusability === 0 ? replenishment_interval : null, lastReplenishDate], (err, result) => {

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


exports.getToolById = async (req, res) => {
  try {
    const { toolId } = req.params
    pool.query('SELECT * FROM Tools WHERE toolid = ?', [toolId], (err, result) => {
      if (err) {
        console.log(err)
      }
      res.status(200).json(result)
    })
  } catch (error) {
    console.error('Error in gettools:', error);
    res.status(500).send('Error');
  }
}

exports.editToolStatus = async (req, res) => {
  const { status } = req.body
  const { toolId } = req.params;
  try {
    pool.query('UPDATE Tools SET status = ? WHERE toolId = ?', [status, toolId], (err, result) => {
      if (err) {
        res.status(404).json({ message: 'Error occurred' })
      }
      res.status(200).json({ message: 'Tool updated successfully' })
    })
  } catch (error) {
    console.error('Error in editting tool:', error);
    res.status(500).send('Error');
  }
}


exports.reserveTool = async (req, res) => {
  const { userId, toolId } = req.params;
  const { timeSlots, totalPrice, totalQuantity } = req.body;
  const reservationId = 'reserve_' + uniqid();

  try {
    const insertReservationQuery = `
        INSERT INTO Reservations (reservationId, userId, toolId, reservedQuantity, createdAt, totalPrice)
        VALUES (?, ?, ?, ?, NOW(), ?)
      `;
    pool.query(insertReservationQuery, [reservationId, userId, toolId, totalQuantity, totalPrice], (err, reservationResult) => {
      if (err) {
        console.error('Error inserting reservation:', err);
        return res.status(500).json({ message: 'An error occurred while reserving the tool.' });
      }

      // Insert each time slot into ReservationTimeSlots table
      const insertTimeSlotQuery = `
          INSERT INTO ReservationTimeSlots (reservationId, reservationDate, returnDate, quantity)
          VALUES (?, ?, ?, ?)
        `;
      const timeSlotPromises = timeSlots.map(slot => {
        return new Promise((resolve, reject) => {
          pool.query(insertTimeSlotQuery, [reservationId, slot.reservationDate, slot.returnDate, slot.reservedQuantity], (err) => {
            if (err) return reject(err);
            resolve(); // Resolve the promise on success
          });
        });
      });

      res.status(200).send({ message: 'Reserved Successfully' })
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

exports.getTimeslotsByReservationId = async (req, res) => {
  try {
    const { reservationId } = req.params
    pool.query('SELECT * FROM ReservationTimeSlots WHERE reservationId=?', [reservationId], (err, tiemslots) => {
      if (err) {
        res.status(404).json({ message: 'Error occurred' })
      }
      res.json(tiemslots)
    })

  } catch (error) {
    console.error('Error in getting timeslots:', error);
    res.status(500).send('Error');
  }
}

exports.editReserveStatus = async (req, res) => {
  // const { taskName, description, startDate, endDate, priority, maxCredits } = req.body;
  const { status, quantity, reusability, toolId } = req.body;
  const { reservationId } = req.params;
  const actionDate = new Date();
  console.log(quantity, toolId)
  try {

    const sql = 'UPDATE Reservations SET status=?,	updatedAt=? WHERE reservationId=?';
    pool.query(sql, [status, actionDate, reservationId], (err, result) => {

      if (err) {
        console.error('Error updating Task data: ', err);
        res.status(500).send('Server error');
        return;
      }
      if (reusability) {
        const updateqty = 'UPDATE Tools SET available_quantity = available_quantity + ? WHERE toolId = ?'
        pool.query(updateqty, [quantity, toolId], (err, result) => {
          if (err) {
            res.status(404).json({ message: 'Error occurred' })
          }
        })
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



exports.deleteTool = async (req, res) => {
  const { toolid } = req.params;

  try {
    // Check if the tool exists for the given student

    const tool = pool.query('SELECT * FROM Tools WHERE  toolid = ?', [toolid]);
    // console.log(tool)
    if (tool.length === 0) {
      return res.status(404).json({ error: 'tool not found' });
    }

    // Delete the tool
    pool.query('DELETE FROM Tools WHERE  toolid = ?', [toolid], (err, result) => {
      if (err) {
        console.error('Error updating tool: ', err);
        res.status(500).send('Server error');
        return;
      }

      // Send the response after both operations are successful
      res.status(200).send('Submission added and tool updated successfully!');
    });

  } catch (error) {
    console.error('Error deleting tool:', error);
    res.status(500).json({ error: 'Server error, unable to delete tool' });
  }
};

exports.editTools = async (req, res) => {
  const { toolName, description, quantity, location, price_per_hour, price_per_quantity, reusability, replenishment_interval } = req.body;

  try {
    const sql = 'UPDATE Tools SET toolName=?,	description=?, quantity=?,	location=?,price_per_hour=?,	price_per_quantity=?,	reusability=?, replenishment_interval=? WHERE toolid=?';
    pool.query(sql, [toolName, description, quantity, location, price_per_hour, price_per_quantity, reusability, reusability === 0 ? replenishment_interval : null, req.params.toolid], (err, result) => {

      if (err) {
        console.error('Error updating Tool data: ', err);
        res.status(500).send('Server error');
        return;
      }
      res.status(200).send('Tools Updated successfully!');
    });
  } catch (error) {
    console.log("Error! ", error)
    res.status(500).send('Error!')
  }



  const { toolid } = req.params;
  let sql = 'UPDATE Events SET ';
  const params = [];

  let updateFields = [];

  if (toolName !== undefined) {
    updateFields.push('toolName = ?');
    params.push(toolName);
  }

  if (description !== undefined) {
    updateFields.push('description = ?');
    params.push(description);
  }

  if (quantity !== undefined) {
    updateFields.push('quantity = ?');
    params.push(quantity);
  }
  if (location !== undefined) {
    updateFields.push('location = ?');
    params.push(location);
  }
  if (price_per_hour !== undefined) {
    updateFields.push('price_per_hour = ?');
    params.push(price_per_hour);
  }
  if (price_per_quantity !== undefined) {
    updateFields.push('price_per_quantity = ?');
    params.push(price_per_quantity);
  }

  if (replenishment_interval !== undefined) {
    updateFields.push('replenishment_interval = ?');
    params.push(replenishment_interval);
  }
  const last_replenishment_date = new Date()
  if (quantity !== undefined) {
    updateFields.push('last_replenishment_date = ?')
    params.push(last_replenishment_date)
  }

  // Check if there are fields to update
  if (updateFields.length === 0) {
    res.status(400).send('No fields to update');
    return;
  }

  // Join the fields with commas and complete the SQL query
  sql += updateFields.join(', ') + ' WHERE toolid = ?';
  params.push(toolid);
  pool.query(sql, params, (err, result) => {
    if (err) {
      console.error('Error updating tool:', err);
      res.status(500).send('Server error');
      return;
    }

    if (result.affectedRows === 0) {
      res.status(404).send('Tool not found');
      return;
    }

    res.status(200).send('Update successful');
  });
};

exports.checkAvailableQuantityForReusable = async (req, res) => {
  const { timeSlots } = req.body; // Extract time slots from request body
  const { toolId } = req.params; // Extract tool ID from request parameters

  try {
    // Validate input
    if (!timeSlots || !timeSlots.length) {
      return res.status(400).json({ message: 'Time slots are required.' });
    }

    const slot = timeSlots[0]; // Since there's only one time slot
    const { reservationDate, returnDate } = slot;

    if (!reservationDate || !returnDate) {
      return res.status(400).json({ message: 'Both reservation and return dates are required.' });
    }

    const toolQuery = `
    SELECT quantity
    FROM Tools
    WHERE toolid = ?
  `;

    pool.query(toolQuery, [toolId], (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error.' });
      }

      if (result.length === 0) {
        return res.status(404).json({ message: 'Tool not found.' });
      }

      const { quantity } = result[0]
      // SQL query to calculate overlapping reservations
      const reservationsQuery = `
    SELECT 
      COALESCE(SUM(t.quantity), 0) AS total_reserved,
      tl.quantity AS total_quantity
    FROM Reservations r
    JOIN ReservationTimeSlots t ON r.reservationId = t.reservationId
    JOIN Tools tl ON tl.toolId = r.toolId
    WHERE r.toolId = ?
      AND (
        (t.reservationDate BETWEEN ? AND ?)  -- Reservation start overlaps
        OR (t.returnDate BETWEEN ? AND ?)    -- Return date overlaps
        OR (? BETWEEN t.reservationDate AND t.returnDate)  -- Slot fully within range
      )
      AND r.status = 'Reserved'
  `;

      // Execute the query
      pool.query(
        reservationsQuery,
        [toolId, reservationDate, returnDate, reservationDate, returnDate, reservationDate],
        (err, result) => {
          if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Server error.' });
          }

          if (result.length > 0) {
            const { total_reserved } = result[0];
            const availableQuantity = Math.max(quantity - total_reserved, 0);

            // Respond with the calculated availability
            return res.status(200).json({
              timeSlots: [
                {
                  reservationDate,
                  returnDate,
                  availableQuantity,
                },
              ],
            });
          } else {
            // If no matching records, default to all available
            return res.status(200).json({
              timeSlots: [
                {
                  reservationDate,
                  returnDate,
                  availableQuantity: quantity, // Or total_quantity if default is full availability
                },
              ],
            });
          }
        }

      );
    })
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unexpected error occurred.' });
  }
}

exports.checkAvailableQuantityForNonReusable = async (req, res) => {
  const { timeSlots } = req.body; // Extract time slots from request body
  const { toolId } = req.params; // Extract tool ID from request parameters

  try {
    // Validate input
    if (!timeSlots || !timeSlots.length) {
      return res.status(400).json({ message: 'Time slots are required.' });
    }

    const slot = timeSlots[0]; // Since there's only one time slot
    const { reservationDate, returnDate } = slot;

    if (!reservationDate || !returnDate) {
      return res.status(400).json({ message: 'Reservation date and requested quantity are required.' });
    }

    // Fetch tool details (quantity, replenishment interval, and last replenish date)
    const toolQuery = `
      SELECT quantity, replenishment_interval, last_replenishment_date
      FROM Tools
      WHERE toolid = ?
    `;

    pool.query(toolQuery, [toolId], (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error.' });
      }

      if (result.length === 0) {
        return res.status(404).json({ message: 'Tool not found.' });
      }

      const { quantity, replenishment_interval, last_replenishment_date } = result[0];

      const requestedDate = new Date(reservationDate);

      // Log the last replenishment date to understand its format
      console.log('Last Replenishment Date:', last_replenishment_date);

      // Create a new date object to avoid mutating the original `last_replenishment_date`
      let replenishmentStartDate = new Date(last_replenishment_date);  // Make sure to copy the date
      console.log('Initial Replenishment Start Date:', replenishmentStartDate);

      // Adjust the replenishment start date by the replenishment interval (in days)
      let finalReplenishmentStartDate = replenishmentStartDate.setDate(replenishmentStartDate.getDate() + replenishment_interval);

      console.log('Adjusted Replenishment Start Date:', new Date(finalReplenishmentStartDate));

      // Now, find the correct replenishment period by checking if the requested date falls after the current replenishment period
      while (requestedDate >= replenishmentStartDate) {
        // Move to the next replenishment period
        replenishmentStartDate.setDate(replenishmentStartDate.getDate() + replenishment_interval);
      }

      // After finding the start date, calculate the end date for this replenishment period
      let replenishmentEndDate = new Date(finalReplenishmentStartDate);
      replenishmentEndDate.setDate(replenishmentEndDate.getDate() + replenishment_interval - 1); // Subtract 1 day to get the end of the current period

      console.log('Replenishment Period Start Date:', new Date(finalReplenishmentStartDate));
      console.log('Replenishment Period End Date:', replenishmentEndDate);

      // Fetch reservations made within the replenishment period up to the requested date
      const reservationsQuery = `
        SELECT 
    COALESCE(SUM(t.quantity), 0) AS total_reserved,
    tl.quantity AS total_quantity
FROM Reservations r
JOIN ReservationTimeSlots t ON r.reservationId = t.reservationId
JOIN Tools tl ON tl.toolId = r.toolId
WHERE r.toolId = ? 
  AND (r.status = 'Reserved' OR r.status = 'Completed)
  AND t.reservationDate <= ?  -- Ensure the reservation is before or on the requested reservation date
  OR (
      -- Check if the requested time slot overlaps with existing reservations
      (t.reservationDate BETWEEN ? AND ?)  -- Reservation start overlaps
      OR (t.returnDate BETWEEN ? AND ?)    -- Return date overlaps
      OR (? BETWEEN t.reservationDate AND t.returnDate)  -- Slot fully within range
  )
  AND (
      -- Check if the reservations are within the replenishment period
      t.reservationDate BETWEEN ? AND ? -- Reservation should be in the replenishment period
      OR t.returnDate BETWEEN ? AND ?   -- Or the return date should be in the replenishment period
  )

      `;

      pool.query(reservationsQuery, [toolId, reservationDate, reservationDate, returnDate, reservationDate, returnDate, reservationDate, new Date(finalReplenishmentStartDate), replenishmentEndDate, new Date(finalReplenishmentStartDate), replenishmentEndDate], (err, result) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: 'Server error while checking availability.' });
        }

        if (result.length > 0) {
          const { total_reserved } = result[0];
          const availableQuantity = Math.max(quantity - total_reserved, 0);
          // Respond with the calculated availability
          return res.status(200).json({
            timeSlots: [
              {
                reservationDate,
                returnDate,
                availableQuantity,
              },
            ],
          });
        } else {
          // If no matching records, default to all available
          console.log('gi')
          return res.status(200).json({
            timeSlots: [
              {
                reservationDate,
                returnDate,
                availableQuantity: quantity, // Or total_quantity if default is full availability
              },
            ],
          });
        }
      });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unexpected error occurred.' });
  }
};


async function checkAndUpdateReservations() {
  try {
    // Get current time
    const now = new Date();

    // Query for reservations where end time has passed but status is still active
    pool.query(`
      SELECT r.reservationId, r.toolId, r.reservedQuantity, t.returnDate, tl.available_quantity 
      FROM Reservations r
      INNER JOIN Tools tl ON r.toolId = tl.toolid
      JOIN ReservationTimeSlots t on t.reservationId = r.reservationId
      WHERE t.returnDate < ? AND r.status = 'Reserved'
    `, [now], (err, reservations) => {
      // if (reservations.length === 0) {
      //   console.log("No expired reservations to process.");
      //   return;
      // }

      if (!reservations || reservations.length === 0) {
        console.log("No expired reservations to process.");
        return;
      }

      // Process each expired reservation
      for (const reservation of reservations) {
        const { reservationId, toolId, reservedQuantity, available_quantity } = reservation;

        // Update the tool's available quantity
        const newAvailableQty = available_quantity - reservedQuantity;

        pool.query(`
          UPDATE Tools
          SET available_quantity = ?
          WHERE toolid = ?
        `, [newAvailableQty, toolId]);

        // Mark the reservation as completed
        pool.query(`
          UPDATE Reservations
          SET status = 'Completed'
          WHERE reservationId = ?
        `, [reservationId]);

        console.log(`Processed reservation ID: ${reservationId}, updated tool ID: ${toolId}`);
      }
    });

  } catch (err) {
    console.error("Error checking reservations:", err.message);
  }
}

// Schedule the cron job to run every 5 minutes
cron.schedule('0 0 * * *', () => {
  console.log("Running reservation check...");
  checkAndUpdateReservations();
});