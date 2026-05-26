const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbFile = path.resolve(__dirname, 'data.db');
const db = new sqlite3.Database(dbFile);

const createTables = () => {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        methodology TEXT NOT NULL,
        selectedPhases TEXT,
        createdAt TEXT NOT NULL
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS requirements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        projectId INTEGER NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        category TEXT,
        status TEXT DEFAULT 'Open',
        createdAt TEXT NOT NULL,
        FOREIGN KEY(projectId) REFERENCES projects(id)
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS designs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        projectId INTEGER NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        artifactLink TEXT,
        status TEXT DEFAULT 'Draft',
        createdAt TEXT NOT NULL,
        FOREIGN KEY(projectId) REFERENCES projects(id)
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        projectId INTEGER NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        assignee TEXT,
        taskType TEXT,
        status TEXT DEFAULT 'Open',
        createdAt TEXT NOT NULL,
        FOREIGN KEY(projectId) REFERENCES projects(id)
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS testcases (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        projectId INTEGER NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        type TEXT,
        status TEXT DEFAULT 'Pending',
        result TEXT DEFAULT 'Not executed',
        createdAt TEXT NOT NULL,
        FOREIGN KEY(projectId) REFERENCES projects(id)
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS deployments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        projectId INTEGER NOT NULL,
        title TEXT NOT NULL,
        environment TEXT,
        scheduledDate TEXT,
        status TEXT DEFAULT 'Planned',
        notes TEXT,
        createdAt TEXT NOT NULL,
        FOREIGN KEY(projectId) REFERENCES projects(id)
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS maintenance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        projectId INTEGER NOT NULL,
        title TEXT NOT NULL,
        issueType TEXT,
        priority TEXT DEFAULT 'Medium',
        status TEXT DEFAULT 'Open',
        description TEXT,
        createdAt TEXT NOT NULL,
        FOREIGN KEY(projectId) REFERENCES projects(id)
      )
    `);
  });
};

module.exports = { db, createTables };
