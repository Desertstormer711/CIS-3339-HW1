import { defineStore } from 'pinia';

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers }
  });
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error(`The server returned an unexpected response (${response.status}).`);
  }
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || `The request failed (${response.status}).`);
  return payload;
}

export const useRecordsStore = defineStore('records', {
  state: () => ({
    students: [],
    courses: []
  }),
  actions: {
    async loadStudents(search = '') {
      const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
      this.students = await request(`/api/students${query}`);
    },
    async loadCourses() {
      this.courses = await request('/api/courses');
    },
    async addStudent(student) {
      return request('/api/students', { method: 'POST', body: JSON.stringify(student) });
    },
    async removeStudent(id) {
      await request(`/api/students/${id}`, { method: 'DELETE' });
      this.students = this.students.filter((student) => student._id !== id);
    },
    async addCourse(course) {
      return request('/api/courses', { method: 'POST', body: JSON.stringify(course) });
    },
    async removeCourse(id) {
      await request(`/api/courses/${id}`, { method: 'DELETE' });
      this.courses = this.courses.filter((course) => course._id !== id);
    },
    async enroll(studentId, courseId) {
      return request('/api/enrollments', {
        method: 'POST',
        body: JSON.stringify({ studentId, courseId })
      });
    },
    async loadRoster(courseId) {
      return request(`/api/courses/${courseId}/students`);
    }
  }
});
