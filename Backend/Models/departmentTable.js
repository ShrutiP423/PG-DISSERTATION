const createDepartmentsTable = `
  CREATE TABLE IF NOT EXISTS Departments (
    departmentId VARCHAR(255) NOT NULL PRIMARY KEY,
    departmentName TEXT NOT NULL,
    collegeId VARCHAR(255) NOT NULL,
    FOREIGN KEY (collegeId) REFERENCES College(collegeId) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=latin1;
`;

module.exports = createDepartmentsTable;
