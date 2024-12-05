const createMeetTable = `
  CREATE TABLE IF NOT EXISTS Meet (
    userId VARCHAR(255) NOT NULL,
    meetId VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    topic TEXT NOT NULL,
    agenda TEXT NOT NULL,
    start_time DATETIME NOT NULL,
    duration VARCHAR(255) NOT NULL,
    outcome TEXT,
    start_url VARCHAR(255) NOT NULL,
    join_url VARCHAR(255) NOT NULL,
    PRIMARY KEY (meetId),
    FOREIGN KEY (userId) REFERENCES User(userId) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=latin1;
`;

module.exports = createMeetTable;
