// Run once: npm run seed  (replace these samples with your real projects)
require('dotenv').config();
const mongoose = require('mongoose');
const Project = mongoose.model('Project', new mongoose.Schema({
  title: String, description: String, tech: [String], github: String, live: String, featured: Boolean
}, { timestamps: true }));

const projects = [
  { title: 'Project One', featured: true, tech: ['React', 'Node.js', 'MongoDB'],
    description: 'Describe the problem it solves, what you built, and the result.',
    github: 'https://github.com/your-username/project-one', live: '' },
  { title: 'Project Two', tech: ['Python', 'Flask'],
    description: 'A second project. Keep it to two sentences.',
    github: 'https://github.com/your-username/project-two', live: '' }
];

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await Project.deleteMany({});
  await Project.insertMany(projects);
  console.log('Seeded ' + projects.length + ' projects');
  process.exit(0);
})();
