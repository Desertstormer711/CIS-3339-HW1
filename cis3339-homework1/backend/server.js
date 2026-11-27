const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json());

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  studentId: { type: String, required: true, trim: true, unique: true },
  phone: { type: String, required: true, trim: true },
  zip: { type: String, required: true, trim: true }
}, { timestamps: true });

const courseSchema = new mongoose.Schema({
  courseId: { type: String, required: true, trim: true, unique: true },
  name: { type: String, required: true, trim: true }
}, { timestamps: true });

const enrollmentSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true }
}, { timestamps: true });
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

const Student = mongoose.model('Student', studentSchema);
const Course = mongoose.model('Course', courseSchema);
const Enrollment = mongoose.model('Enrollment', enrollmentSchema);

function studentResponse(student) {
  return {
    _id: student._id,
    id: student.studentId,
    studentId: student.studentId,
    name: student.name,
    phone: student.phone,
    zip: student.zip
  };
}

function courseResponse(course) {
  return {
    _id: course._id,
    id: course.courseId,
    courseId: course.courseId,
    name: course.name
  };
}

function sendError(res, error) {
  if (error.name === 'ValidationError') {
    return res.status(400).json({ error: Object.values(error.errors)[0].message });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid record ID' });
  }
  if (error.code === 11000) {
    const duplicateField = Object.keys(error.keyPattern || {})[0];
    const messages = {
      studentId: 'A student with this student ID already exists',
      courseId: 'A course with this course ID already exists',
      student: 'This student is already enrolled in this course'
    };
    return res.status(409).json({ error: messages[duplicateField] || 'Duplicate record' });
  }
  console.error(error);
  return res.status(500).json({ error: 'Internal server error' });
}

app.get('/api/students', async (req, res) => {
  try {
    const rawSearch = req.query.search || '';
    if (typeof rawSearch !== 'string') {
      return res.status(400).json({ error: 'Search must be a single text value' });
    }
    const search = rawSearch.trim();
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const filter = escaped ? { name: { $regex: escaped, $options: 'i' } } : {};
    const students = await Student.find(filter).sort({ name: 1 });
    res.json(students.map(studentResponse));
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/students', async (req, res) => {
  try {
    const student = await Student.create({
      name: req.body.name,
      studentId: req.body.studentId || req.body.id,
      phone: req.body.phone,
      zip: req.body.zip
    });
    res.status(201).json(studentResponse(student));
  } catch (error) {
    sendError(res, error);
  }
});

app.delete('/api/students/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ error: 'Student not found' });
    await Enrollment.deleteMany({ student: student._id });
    await student.deleteOne();
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    sendError(res, error);
  }
});

app.get('/api/courses', async (_req, res) => {
  try {
    const courses = await Course.find().sort({ courseId: 1 });
    res.json(courses.map(courseResponse));
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/courses', async (req, res) => {
  try {
    const course = await Course.create({
      courseId: req.body.courseId || req.body.id,
      name: req.body.name
    });
    res.status(201).json(courseResponse(course));
  } catch (error) {
    sendError(res, error);
  }
});

app.delete('/api/courses/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    await Enrollment.deleteMany({ course: course._id });
    await course.deleteOne();
    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/enrollments', async (req, res) => {
  try {
    const { studentId, courseId } = req.body;
    if (!studentId || !courseId) {
      return res.status(400).json({ error: 'Student and course are required' });
    }
    const [student, course] = await Promise.all([
      Student.findById(studentId),
      Course.findById(courseId)
    ]);
    if (!student) return res.status(404).json({ error: 'Student not found' });
    if (!course) return res.status(404).json({ error: 'Course not found' });
    await Enrollment.create({ student: student._id, course: course._id });
    res.status(201).json({ message: 'Enrollment created successfully' });
  } catch (error) {
    sendError(res, error);
  }
});

app.get('/api/courses/:id/students', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    const enrollments = await Enrollment.find({ course: course._id }).populate('student');
    res.json(enrollments.map((item) => studentResponse(item.student)).filter(Boolean));
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/find-student', async (req, res) => {
  try {
    if (!req.body.name) return res.status(400).json({ error: 'Student name is required' });
    const escaped = req.body.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const student = await Student.findOne({ name: { $regex: `^${escaped}$`, $options: 'i' } });
    if (!student) return res.status(404).json({ error: 'Student not found' });
    res.json(studentResponse(student));
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/add-student', async (req, res) => {
  try {
    const student = await Student.create({
      name: req.body.name,
      studentId: req.body.id,
      phone: req.body.phone,
      zip: req.body.zip
    });
    res.status(201).json({ message: 'Student added successfully', student: studentResponse(student) });
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/delete-student', async (req, res) => {
  try {
    if (!req.body.name) return res.status(400).json({ error: 'Student name is required' });
    const student = await Student.findOne({ name: req.body.name });
    if (!student) return res.status(404).json({ error: 'Student not found' });
    await Enrollment.deleteMany({ student: student._id });
    await student.deleteOne();
    res.json({ message: 'Student deleted successfully', student: studentResponse(student) });
  } catch (error) {
    sendError(res, error);
  }
});

const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
app.use(express.static(frontendDist));
app.get('/{*path}', (_req, res) => {
  res.sendFile(path.join(frontendDist, 'index.html'), (error) => {
    if (error) res.status(503).json({ error: 'Frontend build not found. Run npm run build.' });
  });
});

const port = Number(process.env.PORT || 3000);
mongoose.set('strictQuery', true);
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cis3339_homework1')
  .then(async () => {
    await Promise.all([Student.init(), Course.init(), Enrollment.init()]);
    app.listen(port, () => console.log(`Server is running at http://localhost:${port}`));
  })
  .catch((error) => {
    console.error('Unable to connect to MongoDB:', error.message);
    process.exit(1);
  });
