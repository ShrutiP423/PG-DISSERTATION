const createDissertationsTable = `
  CREATE TABLE IF NOT EXISTS Dissertations (
    studentId VARCHAR(50) NOT NULL,
    guideId VARCHAR(50) NOT NULL,
    topic VARCHAR(100) NOT NULL,
    description VARCHAR(350) NOT NULL,
    startDate DATE NOT NULL,
    endDate DATE NOT NULL,
    status VARCHAR(50) NOT NULL,
    views BIGINT(10) NOT NULL DEFAULT '0',
    publish TINYINT(1) NOT NULL,
    coverImg VARCHAR(255) DEFAULT NULL,
    PRIMARY KEY (studentId, guideId),
    FOREIGN KEY (studentId) REFERENCES Student(userId),
    FOREIGN KEY (guideId) REFERENCES Guide(userId)
  ) ENGINE=InnoDB DEFAULT CHARSET=latin1;
`;

module.exports = createDissertationsTable;
