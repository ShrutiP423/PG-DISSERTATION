const createToolsTable = `
  CREATE TABLE IF NOT EXISTS Tools (
    toolId VARCHAR(255) NOT NULL,
    adminId VARCHAR(255) DEFAULT NULL,  -- Allow NULLs for the foreign key
    toolName VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    quantity VARCHAR(100) NOT NULL,
    available_quantity VARCHAR(100) NOT NULL,
    location VARCHAR(255) NOT NULL,
    price_per_hour DECIMAL(10,3) NOT NULL,
    price_per_quantity DECIMAL(10,3) NOT NULL DEFAULT 0.000,
    status ENUM('Available', 'In Maintenance', 'Reserved', 'Checked Out') NOT NULL,
    reusability TINYINT(1) NOT NULL,
    replenishment_interval INT DEFAULT NULL,
    last_replenishment_date DATETIME DEFAULT NULL,
    PRIMARY KEY (toolId),
    FOREIGN KEY (adminId) REFERENCES Admin(adminId) ON DELETE SET NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=latin1;
`;

module.exports = createToolsTable;
