const createTasksTable = `
  CREATE TABLE IF NOT EXISTS Tasks (
    taskId VARCHAR(50) NOT NULL,
    userId VARCHAR(50) NOT NULL,
    guideId VARCHAR(255) NOT NULL,
    taskName VARCHAR(100) NOT NULL,
    description VARCHAR(100) NOT NULL,
    startDate DATETIME NOT NULL,
    endDate DATETIME NOT NULL,
    priority VARCHAR(100) NOT NULL,
    status ENUM('Pending', 'Approved', 'Delayed Approval') NOT NULL DEFAULT 'Pending',
    maxCredits INT NOT NULL,
    submissionId VARCHAR(50) DEFAULT NULL,
    PRIMARY KEY (taskId),
    FOREIGN KEY (submissionId) REFERENCES Submissions(submissionId) ON DELETE SET NULL,
    FOREIGN KEY (userId) REFERENCES User(userId) ON DELETE CASCADE,
    FOREIGN KEY (guideId) REFERENCES Guide(userId) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=latin1;
`;

module.exports = createTasksTable;
