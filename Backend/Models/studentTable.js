const createStudentTable = `
  CREATE TABLE IF NOT EXISTS Student (
    userId VARCHAR(50) NOT NULL,
    prn INT NOT NULL,
    degree VARCHAR(250) NOT NULL,
    passingYear INT NOT NULL,
    PRIMARY KEY (userId),
    FOREIGN KEY (userId) REFERENCES User(userId) ON DELETE NO ACTION
  ) ENGINE=InnoDB DEFAULT CHARSET=latin1;
`;

module.exports = createStudentTable;
