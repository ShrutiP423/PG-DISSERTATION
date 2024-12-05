const createCollegeTable = `
  CREATE TABLE IF NOT EXISTS College (
    collegeId VARCHAR(255) NOT NULL PRIMARY KEY,
    collegeName TEXT NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=latin1;
`;

module.exports = createCollegeTable;
