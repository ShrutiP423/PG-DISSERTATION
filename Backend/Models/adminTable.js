const createAdminTable = `
  CREATE TABLE IF NOT EXISTS Admin (
    adminId VARCHAR(255) NOT NULL PRIMARY KEY
  ) ENGINE=InnoDB DEFAULT CHARSET=latin1;
`;

module.exports = createAdminTable;
