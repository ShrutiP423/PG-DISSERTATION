const createNotificationsTable = `
  CREATE TABLE IF NOT EXISTS Notifications (
    id VARCHAR(50) NOT NULL,
    userId VARCHAR(50) NOT NULL,
    receiver VARCHAR(55) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('task', 'feedback', 'deadline', 'request decision', 'submission', 'chat') NOT NULL,
    link TEXT NOT NULL,
    is_read TINYINT(1) NOT NULL DEFAULT '0',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (userId) REFERENCES User(userId) ON DELETE CASCADE,
    FOREIGN KEY (receiver) REFERENCES User(userId) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=latin1;
`;

module.exports = createNotificationsTable;
