const createEventsTable = `
  CREATE TABLE IF NOT EXISTS Events (
    eventId VARCHAR(100) NOT NULL,
    userId VARCHAR(50) NOT NULL,
    event VARCHAR(100) NOT NULL,
    startDate DATETIME NOT NULL,
    endDate DATETIME NOT NULL,
    description VARCHAR(100) NOT NULL,
    notify TINYINT(1) NOT NULL,
    status TINYINT(1) NOT NULL DEFAULT '0',
    outcome TEXT,
    PRIMARY KEY (eventId),
    FOREIGN KEY (userId) REFERENCES User(userId) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=latin1;
`;

module.exports = createEventsTable;
