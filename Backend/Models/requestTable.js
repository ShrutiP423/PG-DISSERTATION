const createRequestsTable = `
  CREATE TABLE IF NOT EXISTS Requests (
    studentId VARCHAR(50) NOT NULL,
    guideId VARCHAR(50) NOT NULL,
    acceptance TINYINT(4) NOT NULL DEFAULT '0',
    PRIMARY KEY (studentId, guideId),
    FOREIGN KEY (studentId) REFERENCES Student(userId) ON DELETE CASCADE,
    FOREIGN KEY (guideId) REFERENCES Guide(userId) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=latin1;
`;

module.exports = createRequestsTable;
