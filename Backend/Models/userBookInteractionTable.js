const createUserBookInteractionsTable = `
  CREATE TABLE IF NOT EXISTS UserBookInteractions (
    id INT AUTO_INCREMENT NOT NULL,
    userId VARCHAR(255) NOT NULL,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    domain VARCHAR(255) NOT NULL,
    itime TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (userId) REFERENCES User(userId) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=latin1;
`;

module.exports = createUserBookInteractionsTable;
