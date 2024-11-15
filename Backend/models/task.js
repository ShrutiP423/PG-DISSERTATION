const { Sequelize, DataTypes } = require('sequelize');
const sequelize = new Sequelize({
  host: 'sql12.freesqldatabase.com', // your MySQL host
  dialect: 'mysql',
  username: 'sql12722467',  // your MySQL username
  password: 'Z4ve9zGB3v', // your MySQL password
  database: 'sql12722467', // your database name
});

// Define the Tasksmodel
const Tasks= sequelize.define('Tasks', {
  taskName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.STRING,
  },
  endDate: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    // Assuming you have a User table with an id field
    references: {
      model: 'Student', // Name of the Users table in your database
      key: 'id',
    },
  },
  status: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
}, {
  timestamps: true,  // Adds createdAt and updatedAt
  tableName: 'Tasks', // Name of the table
});

// Sync the model with the database (creates the table if it doesn't exist)
sequelize.sync()
  .then(() => console.log('Tasks table created successfully.'))
  .catch(err => console.log('Error creating tasks table:', err));

module.exports = Tasks;
