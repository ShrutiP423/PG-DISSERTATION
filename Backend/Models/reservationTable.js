const createReservationsTable = `
  CREATE TABLE IF NOT EXISTS Reservations (
    reservationId VARCHAR(255) NOT NULL,
    userId VARCHAR(255) NOT NULL,
    toolId VARCHAR(255) NOT NULL,
    reservedQuantity INT NOT NULL,
    createdAt DATETIME NOT NULL,
    updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    status ENUM('Reserved', 'Returned', 'Cancelled', 'Completed') NOT NULL DEFAULT 'Reserved',
    totalPrice DECIMAL(10,2) NOT NULL,
    transactionId VARCHAR(255) DEFAULT NULL,
    PRIMARY KEY (reservationId),
    FOREIGN KEY (userId) REFERENCES User(userId) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=latin1;
`;

module.exports = createReservationsTable;
