require('dotenv').config();
const Stripe = require('stripe');
const pool = require('../config/dbconnection');
const uniqid = require('uniqid');
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

exports.pay = async (req, res) => {
  const { reservedQuantity, timeSlots, totalPrice, toolName } = req.body;
  const { userId, toolId } = req.params;

  try {
    const conflictingSlots = [];

    // Log the incoming parameters
    // console.log('Received parameters:', { reservedQuantity, timeSlots, totalPrice, toolName, userId, toolId });

    // Use Promise.all to wait for all conflict checks to finish
    const conflictChecks = timeSlots.map(async (slot) => {
      const { reservationDate, returnDate } = slot;
      // console.log('Checking time slot:', reservationDate, returnDate); // Log each time slot check

      const checkConflictQuery = `
          SELECT * FROM ReservationTimeSlots
          WHERE reservationId IN (
              SELECT reservationId FROM Reservations
              WHERE toolId = ? AND status = "Reserved"
          ) 
          AND (
              (reservationDate < ? AND returnDate > ?) 
              OR (reservationDate < ? AND returnDate > ?)
          )
      `;

      return new Promise((resolve, reject) => {
        pool.query(checkConflictQuery, [toolId, returnDate, reservationDate, reservationDate, returnDate], (err, conflicts) => {
          if (err) {
            console.error('Error querying for conflicts:', err); // Log any query errors
            return reject(err); // Handle query error
          }
          // console.log('Conflicts found for this slot:', conflicts); // Log conflicts for the slot
          if (conflicts.length > 0) {
            conflictingSlots.push(slot); // Push conflicting slot if any conflicts found
          }
          resolve(); // Resolve the promise once the query finishes
        });
      });
    });

    // Wait for all conflict checks to complete
    await Promise.all(conflictChecks);
    console.log('Completed conflict checks'); // Log after all checks are done

    // Step 2: If conflicts exist, return an error
    if (conflictingSlots.length > 0) {
      console.log('Conflicting slots:', conflictingSlots); // Log the conflicting slots
      return res.status(400).json({ message: 'Some time slots conflict with existing reservations', conflictingSlots });
    }

    // console.log('No conflicts found, proceeding to payment'); // Log that there are no conflicts

    // Creating a payment session with additional details in metadata
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card', 'link'], // Include multiple payment methods
      line_items: [
        {
          price_data: {
            currency: 'inr', // Set currency
            product_data: {
              name: toolName, // Tool name to be shown in checkout
            },
            unit_amount: Math.round(totalPrice * 100), // Amount in the smallest currency unit (in INR cents)
          },
          quantity: reservedQuantity, // Quantity of reserved tools
        },
      ],
      invoice_creation: {
        enabled: true, // Enable invoice generation
      },
      mode: 'payment',
      success_url: `http://localhost:5000/${userId}/${toolId}/payment/success/{CHECKOUT_SESSION_ID}`,
      cancel_url: 'http://localhost:5173/payment/unsuccess',
      metadata: {
        toolName, // Include tool name
        reservedQuantity, // Include reserved quantity
        timeSlots: JSON.stringify(timeSlots),
        totalPrice // Include timeslots as a string (since metadata expects a string)
      }
    });

    res.json({ id: session.id });
  } catch (error) {
    console.error('Error during payment process:', error); // Log errors
    res.status(500).json({ error: error.message });
  }
};



// Webhook endpoint to handle events from Stripe
exports.paymentSuccess = async (req, res) => {
  const { userId, toolId, sessionId } = req.params; // Get the session ID from the URL
  const reservationId = 'reserve_' + uniqid();

  try {
    // Retrieve the session details from Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    // Check if the payment was successful
    if (session.payment_status === 'paid') {
      const { reservedQuantity, totalPrice, timeSlots } = session.metadata;

      // Insert reservation details into Reservations table
      const insertReservationQuery = `
        INSERT INTO Reservations (reservationId, userId, toolId, reservedQuantity, createdAt, totalPrice, transactionId)
        VALUES (?, ?, ?, ?, NOW(), ?, ?)
      `;
      pool.query(insertReservationQuery, [reservationId, userId, toolId, reservedQuantity, totalPrice, session.payment_intent], (err, reservationResult) => {
        if (err) {
          console.error('Error inserting reservation:', err);
          return res.status(500).json({ message: 'An error occurred while reserving the tool.' });
        }

        // Parse timeSlots back into an object
        const timeSlotsJson = JSON.parse(timeSlots); // Correctly parse the JSON string

        // Insert each time slot into ReservationTimeSlots table
        const insertTimeSlotQuery = `
          INSERT INTO ReservationTimeSlots (reservationId, reservationDate, returnDate)
          VALUES (?, ?, ?)
        `;
        const timeSlotPromises = timeSlotsJson.map(slot => {
          return new Promise((resolve, reject) => {
            pool.query(insertTimeSlotQuery, [reservationId, slot.reservationDate, slot.returnDate], (err) => {
              if (err) return reject(err);
              resolve(); // Resolve the promise on success
            });
          });
        });

        // Wait for all time slots to be inserted
        Promise.all(timeSlotPromises)
          .then(() => {
            // Update the available quantity for the tool after all time slots are inserted
            const updateQuantity = 'UPDATE Tools SET available_quantity = available_quantity - ? WHERE Toolid = ?';
            pool.query(updateQuantity, [reservedQuantity, toolId], (err) => {
              if (err) {
                console.error('Error updating tool quantity:', err);
                return res.status(500).json({ message: 'Error updating tool quantity.' });
              }
              // res.status(200).json({ message: 'Tool reserved successfully' });
              res.redirect('http://localhost:5173/payment/success');
            });
          })
          .catch((insertErr) => {
            console.error('Error inserting time slots:', insertErr);
            res.status(500).json({ message: 'An error occurred while inserting time slots.' });
          });
      });

    } else {
      return res.status(400).json({ message: 'Payment not successful.' });
    }
  } catch (error) {
    console.error('Error during saving process:', error); // Log errors
    res.status(500).json({ error: error.message });
  }
};

// Function to save reservation to your database (example using Sequelize or any DB)
const saveReservation = async (userId, toolName, reservedQuantity, timeSlots) => {
  // Create reservation record

};


exports.getPaymentHistory = async (req, res) => {
  const { pi } = req.params;

  try {
      // Retrieve the Payment Intent
      const paymentIntent = await stripe.paymentIntents.retrieve(pi);

      // Initialize chargeDetails
      const chargeDetails = {
          chargeId: paymentIntent.id,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          status: paymentIntent.status,
          receiptUrl: null, // Default to null in case there's no invoice
          created: new Date(paymentIntent.created * 1000).toLocaleString(),
      };

      // Check for associated invoice
      if (paymentIntent.invoice) {
          // Retrieve the associated invoice
          const invoice = await stripe.invoices.retrieve(paymentIntent.invoice);

          // Populate chargeDetails with invoice information
          chargeDetails.receiptUrl = invoice.hosted_invoice_url || null; // Use hosted invoice URL if available
      }

      // Send chargeDetails back as a response
      res.json({ chargeDetails });
  } catch (error) {
      console.error('Error fetching payment history for Payment Intent:', error);
      res.status(500).send('Error fetching payment history');
  }
}