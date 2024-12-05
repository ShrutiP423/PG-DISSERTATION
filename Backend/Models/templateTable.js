const createTemplatesTable = `
  CREATE TABLE IF NOT EXISTS Templates (
    templateId VARCHAR(255) NOT NULL,
    adminId VARCHAR(255) DEFAULT NULL,
    title VARCHAR(100) NOT NULL,
    author TEXT NOT NULL,
    image VARCHAR(255) NOT NULL,
    filename TEXT NOT NULL,
    fileUrl TEXT NOT NULL,
    filetype VARCHAR(100) NOT NULL,
    domain VARCHAR(255) NOT NULL,
    views INT NOT NULL DEFAULT 0,
    PRIMARY KEY (templateId),
    FOREIGN KEY (adminId) REFERENCES Admin(adminId) ON DELETE SET NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=latin1;
`;

module.exports = createTemplatesTable;
