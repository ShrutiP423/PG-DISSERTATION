const createUserTable = `
  CREATE TABLE IF NOT EXISTS User (
    userId VARCHAR(50) NOT NULL,
    username VARCHAR(100) DEFAULT NULL,
    email VARCHAR(100) NOT NULL,
    password VARCHAR(255) DEFAULT NULL,
    role ENUM('Student', 'Guide') NOT NULL,
    verified TINYINT(1) NOT NULL DEFAULT '0',
    name VARCHAR(255) DEFAULT NULL,
    number VARCHAR(255) DEFAULT NULL,
    gender ENUM('Male', 'Female') DEFAULT NULL,
    image VARCHAR(255) DEFAULT NULL,
    collegeId VARCHAR(255) DEFAULT NULL,
    departmentId VARCHAR(255) DEFAULT NULL,
    active TINYINT(1) NOT NULL DEFAULT '1', -- 1 = Active, 0 = Inactive
    PRIMARY KEY (userId),
    FOREIGN KEY (collegeId) REFERENCES College(collegeId) ON DELETE SET NULL,
    FOREIGN KEY (departmentId) REFERENCES Departments(departmentId) ON DELETE SET NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=latin1;
`;

module.exports = createUserTable;
