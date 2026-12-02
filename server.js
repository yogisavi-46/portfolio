require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
app.use(express.json({ limit: '50kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const Project = mongoose.model('Project', new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  tech: [String],
  github: String,
  live: String,
  featured: { type: Boolean, default: false }
}, { timestamps: true }));

const Message = mongoose.model('Message', new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, match: /^\S+@\S+\.\S+$/ },
  message: { type: String, required: true, maxlength: 2000 }
}, { timestamps: true }));

// Reuse one connection across requests (needed for serverless hosts like Vercel)
let connecting;
const connect = () => connecting || (connecting = mongoose.connect(process.env.MONGODB_URI));
app.use('/api', async (req, res, next) => {
  try { await connect(); next(); }
  catch (e) { connecting = null; res.status(500).json({ error: 'Database connection failed' }); }
});

const admin = (req, res, next) =>
  process.env.ADMIN_KEY && req.get('x-admin-key') === process.env.ADMIN_KEY
    ? next() : res.status(401).json({ error: 'Unauthorized' });

const wrap = fn => (req, res) => fn(req, res).catch(e => res.status(400).json({ error: e.message }));

app.get('/api/projects', wrap(async (req, res) =>
  res.json(await Project.find().sort({ featured: -1, createdAt: -1 }))));

app.post('/api/projects', admin, wrap(async (req, res) =>
  res.status(201).json(await Project.create(req.body))));

app.put('/api/projects/:id', admin, wrap(async (req, res) => {
  const p = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  p ? res.json(p) : res.status(404).json({ error: 'Project not found' });
}));

app.delete('/api/projects/:id', admin, wrap(async (req, res) => {
  const p = await Project.findByIdAndDelete(req.params.id);
  p ? res.json({ deleted: true }) : res.status(404).json({ error: 'Project not found' });
}));

app.post('/api/contact', wrap(async (req, res) => {
  const { name, email, message } = req.body;
  await Message.create({ name, email, message });
  res.status(201).json({ ok: true });
}));

module.exports = app;
if (require.main === module) {
  app.listen(process.env.PORT || 3000, () => console.log('Running on http://localhost:' + (process.env.PORT || 3000)));
}
