const msgController = require('../Controller/msgController');

module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log('A user connected');

    // Handle message sent from client
    socket.on('sendMessage', async (data) => {
      const { senderId, receiverId, message } = data;

      // Save the message to the database
      await msgController.sendMessage({ params: { senderId, receiverId }, body: { message } });

      // Emit the message to the receiver in real-time
      socket.to(receiverId).emit('receiveMessage', { senderId, message });

      // Optionally notify the sender that the message was sent successfully
      socket.emit('messageSent', { senderId, receiverId, message });
    });

    socket.on('disconnect', () => {
      console.log('A user disconnected');
    });
  });
};
