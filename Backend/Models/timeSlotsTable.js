const createReservationTimeSlotsTable = `
  CREATE TABLE IF NOT EXISTS ReservationTimeSlots (
    id INT NOT NULL AUTO_INCREMENT,
    reservationId VARCHAR(255) NOT NULL,
    reservationDate DATETIME NOT NULL,
    returnDate DATETIME NOT NULL,
    quantity VARCHAR(255) NOT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (reservationId) REFERENCES Reservations(reservationId) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=latin1;
`;

module.exports = createReservationTimeSlotsTable;
