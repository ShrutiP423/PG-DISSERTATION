const createGuideTable = `
  CREATE TABLE IF NOT EXISTS Guide (
    userId VARCHAR(50) NOT NULL,
    uid VARCHAR(20) NOT NULL,
    qualification VARCHAR(200) NOT NULL,
    experience INT NOT NULL,
    specialization VARCHAR(250) NOT NULL,
    about TEXT NOT NULL,
    guided INT DEFAULT '0',
    maxStudents INT DEFAULT '5',
    availability INT DEFAULT '5',
    PRIMARY KEY (userId),
    FOREIGN KEY (userId) REFERENCES User(userId) ON DELETE NO ACTION
  ) ENGINE=InnoDB DEFAULT CHARSET=latin1;
`;

module.exports = createGuideTable;
