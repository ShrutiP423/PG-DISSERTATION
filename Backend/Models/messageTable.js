const createMessagesTable = `
  CREATE TABLE IF NOT EXISTS Messages (
    messageId VARCHAR(255) NOT NULL,
    senderId VARCHAR(255) NOT NULL,
    receiverId VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    timestamp DATETIME NOT NULL,
    seen TINYINT(1) NOT NULL,
    PRIMARY KEY (messageId),
    FOREIGN KEY (senderId) REFERENCES User(userId),
    FOREIGN KEY (receiverId) REFERENCES User(userId)
  ) ENGINE=InnoDB DEFAULT CHARSET=latin1;
`;

module.exports = createMessagesTable;
