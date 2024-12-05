const createNotesTable = `
  CREATE TABLE IF NOT EXISTS Notes (
    noteId VARCHAR(50) NOT NULL,
    userId VARCHAR(50) NOT NULL,
    date DATE NOT NULL,
    note VARCHAR(100) NOT NULL,
    status TINYINT(1) NOT NULL DEFAULT '0',
    PRIMARY KEY (noteId),
    FOREIGN KEY (userId) REFERENCES User(userId) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=latin1;
`;

module.exports = createNotesTable;
