const createSubmissionsTable = `
  CREATE TABLE IF NOT EXISTS Submissions (
    submissionId VARCHAR(50) NOT NULL,
    taskId VARCHAR(50) NOT NULL,
    userId VARCHAR(50) NOT NULL,
    guideId VARCHAR(255) NOT NULL,
    title VARCHAR(100) NOT NULL,
    summary TEXT NOT NULL,
    date DATETIME NOT NULL,
    filename TEXT NOT NULL,
    fileURL TEXT NOT NULL,
    feedback VARCHAR(100) NOT NULL,
    status ENUM('Approved', 'Rejected', 'Resubmission Requested', 'Pending') NOT NULL DEFAULT 'Pending',
    credits DECIMAL(50,2) DEFAULT NULL,
    PRIMARY KEY (submissionId),
FOREIGN KEY (taskId) REFERENCES Tasks(taskId) ON DELETE CASCADE,
    FOREIGN KEY (userId) REFERENCES User(userId),
    FOREIGN KEY (guideId) REFERENCES Guide(userId)
  ) ENGINE=InnoDB DEFAULT CHARSET=latin1;
`;

module.exports = createSubmissionsTable;
