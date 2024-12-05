const addForeignKeyConstraints = `
  -- Add foreign key to Tasks table referencing Submissions table
  ALTER TABLE Tasks
    ADD CONSTRAINT FK_Task_Submission
    FOREIGN KEY (submissionId) REFERENCES Submissions(submissionId)
    ON DELETE SET NULL;

  -- Add foreign key to Submissions table referencing Tasks table
  ALTER TABLE Submissions
    ADD CONSTRAINT FK_Submission_Task
    FOREIGN KEY (taskId) REFERENCES Tasks(taskId)
    ON DELETE CASCADE;
`;

module.exports = addForeignKeyConstraints