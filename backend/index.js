require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { db, createTables } = require('./db');

let OpenAI;
let openai = null;
try {
  OpenAI = require('openai').OpenAI;
  if (process.env.OPENAI_API_KEY) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
} catch (e) {
  // openai package may not be available in some environments; we'll handle that later
  OpenAI = null;
  openai = null;
}

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

createTables();

const methodologyTemplates = [
  {
    key: 'waterfall',
    name: 'Waterfall',
    phases: ['Planning', 'Requirements', 'Design', 'Development', 'Testing', 'Deployment', 'Maintenance']
  },
  {
    key: 'agile',
    name: 'Agile',
    phases: ['Sprint Planning', 'Development', 'Review', 'Testing', 'Release', 'Retrospective']
  },
  {
    key: 'hybrid',
    name: 'Hybrid',
    phases: ['Planning', 'Requirements', 'Iterative Development', 'Testing', 'Deployment', 'Maintenance']
  }
];

app.get('/api/templates', (req, res) => {
  res.json(methodologyTemplates);
});

app.get('/api/projects', (req, res) => {
  db.all('SELECT * FROM projects ORDER BY createdAt DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.post('/api/projects', (req, res) => {
  const { name, description, methodology, selectedPhases } = req.body;

  if (!name || !methodology) {
    return res.status(400).json({ error: 'Project name and methodology are required.' });
  }

  const createdAt = new Date().toISOString();
  const phasesText = JSON.stringify(selectedPhases || []);

  db.run(
    'INSERT INTO projects (name, description, methodology, selectedPhases, createdAt) VALUES (?, ?, ?, ?, ?)',
    [name, description || '', methodology, phasesText, createdAt],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      db.get('SELECT * FROM projects WHERE id = ?', [this.lastID], (err2, project) => {
        if (err2) {
          return res.status(500).json({ error: err2.message });
        }
        res.status(201).json(project);
      });
    }
  );
});

app.put('/api/projects/:id', (req, res) => {
  const projectId = Number(req.params.id);
  const { name, description, methodology, selectedPhases } = req.body;

  if (!name || !methodology) {
    return res.status(400).json({ error: 'Project name and methodology are required.' });
  }

  const phasesText = JSON.stringify(selectedPhases || []);

  db.run(
    'UPDATE projects SET name = ?, description = ?, methodology = ?, selectedPhases = ? WHERE id = ?',
    [name, description || '', methodology, phasesText, projectId],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Project not found.' });
      }
      db.get('SELECT * FROM projects WHERE id = ?', [projectId], (err2, project) => {
        if (err2) {
          return res.status(500).json({ error: err2.message });
        }
        res.json(project);
      });
    }
  );
});

app.delete('/api/projects/:id', (req, res) => {
  const projectId = Number(req.params.id);

  db.serialize(() => {
    const relatedTables = ['requirements', 'designs', 'tasks', 'testcases', 'deployments', 'maintenance'];
    relatedTables.forEach((table) => {
      db.run(`DELETE FROM ${table} WHERE projectId = ?`, [projectId]);
    });

    db.run('DELETE FROM projects WHERE id = ?', [projectId], function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Project not found.' });
      }
      res.json({ success: true });
    });
  });
});

const createReadEndpoints = (path, table, requiredField, defaultValues = {}) => {
  app.get(`/api/${path}`, (req, res) => {
    const projectId = Number(req.query.projectId);
    if (!projectId) {
      return res.status(400).json({ error: 'projectId is required.' });
    }
    db.all(`SELECT * FROM ${table} WHERE projectId = ? ORDER BY createdAt DESC`, [projectId], (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    });
  });

  app.post(`/api/${path}`, (req, res) => {
    const payload = req.body;
    if (!payload.projectId || !payload[requiredField]) {
      return res.status(400).json({ error: 'projectId and title are required.' });
    }

    const createdAt = new Date().toISOString();
    const columns = ['projectId', 'title', ...Object.keys(defaultValues)];
    const placeholders = columns.map(() => '?').join(', ');
    const values = [payload.projectId, payload.title];

    Object.keys(defaultValues).forEach((key) => {
      values.push(payload[key] !== undefined ? payload[key] : defaultValues[key]);
    });

    db.run(
      `INSERT INTO ${table} (${columns.join(', ')}, createdAt) VALUES (${placeholders}, ?)`,
      [...values, createdAt],
      function (err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        db.get(`SELECT * FROM ${table} WHERE id = ?`, [this.lastID], (err2, row) => {
          if (err2) {
            return res.status(500).json({ error: err2.message });
          }
          res.status(201).json(row);
        });
      }
    );
  });
};

createReadEndpoints('requirements', 'requirements', 'title', { description: '', category: 'General' });
createReadEndpoints('designs', 'designs', 'title', { description: '', artifactLink: '', status: 'Draft' });
createReadEndpoints('tasks', 'tasks', 'title', { description: '', assignee: '', taskType: 'Feature', status: 'Open' });
createReadEndpoints('testcases', 'testcases', 'title', { description: '', type: 'Functional', status: 'Pending', result: 'Not executed' });
createReadEndpoints('deployments', 'deployments', 'title', { environment: 'Staging', scheduledDate: '', status: 'Planned', notes: '' });
createReadEndpoints('maintenance', 'maintenance', 'title', { issueType: 'Bug', priority: 'Medium', status: 'Open', description: '' });

app.post('/api/chat', async (req, res) => {
  const { message, history } = req.body || {};
  if (!message) {
    return res.status(400).json({ error: 'message is required' });
  }
  if (!openai) {
    return res.status(503).json({ error: 'OpenAI client not configured. Set OPENAI_API_KEY in the environment.' });
  }

  try {
    const messages = [];
    if (Array.isArray(history)) {
      // history items should be { role: 'user'| 'assistant' , content }
      history.forEach((h) => {
        if (h && h.role && h.content) messages.push({ role: h.role, content: h.content });
      });
    }
    messages.push({ role: 'user', content: message });

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages,
      max_tokens: 800
    });

    const reply = completion?.choices?.[0]?.message?.content || 'No reply';
    res.json({ reply });
  } catch (err) {
    console.error('OpenAI error', err);
    res.status(500).json({ error: err.message || String(err) });
  }
});

app.listen(PORT, () => {
  console.log(`Backend API listening on http://localhost:${PORT}`);
});
