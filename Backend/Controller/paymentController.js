require('dotenv').config();
const Stripe = require('stripe');
const pool = require('../config/dbconnection');
const uniqid = require('uniqid');
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

exports.pay = async (req, res) => {
  const { timeSlots, totalPrice, toolName, totalDuration, totalQuantity, durationPrice, quantityPrice } = req.body;
  const { userId, toolId } = req.params;
console.log(req.body)
  try {
    // Creating a payment session with additional details in metadata
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card', 'link'], // Include multiple payment methods
      line_items: [
        {
          price_data: {
            currency: 'inr', // Set currency
            product_data: {
              name: `Total Quantity Price of ${toolName}`, // Tool name to be shown in checkout
            },
            unit_amount: Math.round(quantityPrice * 100) || 0, // Amount in the smallest currency unit (in INR cents)
          },
          quantity: totalQuantity, // Quantity of reserved tools
        },
        {
          price_data: {
            currency: 'inr', // Set currency
            product_data: {
              name: `Total Duration Price of ${toolName}`, // Tool name to be shown in checkout
            },
            unit_amount: Math.round(durationPrice * 100) || 0, // Amount in the smallest currency unit (in INR cents)
          },
          quantity: totalDuration, // Quantity of reserved tools
        },
      ],
      invoice_creation: {
        enabled: true, // Enable invoice generation
      },
      mode: 'payment',
      success_url: `http://localhost:5000/${userId}/${toolId}/payment/success/{CHECKOUT_SESSION_ID}`,
      cancel_url: `http://localhost:5173/${userId}/studentdashboard/reserve/payment/unsuccess`,
      metadata: {
        toolName, // Include tool name
        totalQuantity,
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
      const { totalQuantity, totalPrice, timeSlots } = session.metadata;

      // Insert reservation details into Reservations table
      const insertReservationQuery = `
        INSERT INTO Reservations (reservationId, userId, toolId, reservedQuantity, createdAt, totalPrice, transactionId)
        VALUES (?, ?, ?, ?, NOW(), ?, ?)
      `;
      pool.query(insertReservationQuery, [reservationId, userId, toolId, totalQuantity, totalPrice, session.payment_intent], (err, reservationResult) => {
        if (err) {
          console.error('Error inserting reservation:', err);
          return res.status(500).json({ message: 'An error occurred while reserving the tool.' });
        }

        // Parse timeSlots back into an object
        const timeSlotsJson = JSON.parse(timeSlots); // Correctly parse the JSON string

        // Insert each time slot into ReservationTimeSlots table
        const insertTimeSlotQuery = `
          INSERT INTO ReservationTimeSlots (reservationId, reservationDate, returnDate, quantity)
          VALUES (?, ?, ?, ?)
        `;
        const timeSlotPromises = timeSlotsJson.map(slot => {
          return new Promise((resolve, reject) => {
            pool.query(insertTimeSlotQuery, [reservationId, slot.reservationDate, slot.returnDate, slot.reservedQuantity], (err) => {
              if (err) return reject(err);
              resolve(); // Resolve the promise on success
            });
          });
        });

        Promise.all(timeSlotPromises)
          .then(() => {
            // Redirect to success page
            res.redirect(302, `http://localhost:5173/${userId}/studentdashboard/reserve/payment/success`);
          })
          .catch(err => {
            console.error('Error inserting time slots:', err);
            return res.status(500).json({ message: 'An error occurred while reserving the tool.' });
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


exports.getPaymentHistory = async (req, res) => {
  const { pi } = req.params;

  try {
    // Retrieve the Payment Intent
    const paymentIntent = await stripe.paymentIntents.retrieve(pi);

    // Initialize chargeDetails
    // const chargeDetails = {
    //   // chargeId: paymentIntent.id,
    //   // amount: paymentIntent.amount,
    //   // currency: paymentIntent.currency,
    //   // status: paymentIntent.status,
    //   receiptUrl: null, // Default to null in case there's no invoice
    //   // created: new Date(paymentIntent.created * 1000).toLocaleString(),
    // };

    // Check for associated invoice
    if (paymentIntent.invoice) {
      // Retrieve the associated invoice
      const invoice = await stripe.invoices.retrieve(paymentIntent.invoice);

      // Populate chargeDetails with invoice information

      res.json({ invoice: invoice.hosted_invoice_url });
    }

    // Send chargeDetails back as a response

  } catch (error) {
    console.error('Error fetching payment history for Payment Intent:', error);
    res.status(500).send('Error fetching payment history');
  }
}