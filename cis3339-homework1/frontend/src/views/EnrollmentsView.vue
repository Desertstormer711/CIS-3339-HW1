<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRecordsStore } from '../stores/records';
import NoticeMessage from '../components/NoticeMessage.vue';

const records = useRecordsStore();
const studentId = ref('');
const courseId = ref('');
const roster = ref([]);
const selectedCourse = computed(() => records.courses.find((course) => course._id === courseId.value));
const loading = ref(false);
const error = ref('');
const notice = ref('');

async function loadRoster() {
  if (!courseId.value) {
    roster.value = [];
    return;
  }
  loading.value = true;
  error.value = '';
  try {
    roster.value = await records.loadRoster(courseId.value);
  } catch (requestError) {
    error.value = requestError.message;
  } finally {
    loading.value = false;
  }
}

watch(courseId, loadRoster);

async function enrollStudent() {
  error.value = '';
  notice.value = '';
  try {
    await records.enroll(studentId.value, courseId.value);
    notice.value = 'Student enrolled successfully.';
    await loadRoster();
  } catch (requestError) {
    error.value = requestError.message;
  }
}

onMounted(async () => {
  loading.value = true;
  try {
    await Promise.all([records.loadStudents(), records.loadCourses()]);
  } catch (requestError) {
    error.value = requestError.message;
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="content-grid">
    <section class="panel panel--form" aria-labelledby="enroll-heading">
      <div class="panel__heading">
        <div><p class="eyebrow">COURSE REGISTRATION</p><h2 id="enroll-heading">Enroll a student</h2></div>
        <span class="panel-icon" aria-hidden="true">↗</span>
      </div>
      <form class="form-stack" @submit.prevent="enrollStudent">
        <label>Student
          <select v-model="studentId" required>
            <option disabled value="">Select a student</option>
            <option v-for="student in records.students" :key="student._id" :value="student._id">{{ student.name }} · {{ student.studentId }}</option>
          </select>
        </label>
        <label>Course
          <select v-model="courseId" required>
            <option disabled value="">Select a course</option>
            <option v-for="course in records.courses" :key="course._id" :value="course._id">{{ course.courseId }} · {{ course.name }}</option>
          </select>
        </label>
        <p v-if="!records.students.length || !records.courses.length" class="helper-text">
          Add at least one student and one course before enrolling.
        </p>
        <button class="button button--primary" type="submit" :disabled="!records.students.length || !records.courses.length">Create enrollment <span aria-hidden="true">→</span></button>
      </form>
      <NoticeMessage :text="error" kind="error" />
      <NoticeMessage :text="notice" />
    </section>

    <section class="panel" aria-labelledby="roster-heading">
      <div class="panel__heading">
        <div><p class="eyebrow">CLASS ROSTER</p><h2 id="roster-heading">Enrolled students</h2></div>
        <span v-if="roster.length" class="count-pill">{{ roster.length }} students</span>
      </div>
      <label class="roster-select">View course roster
        <select v-model="courseId">
          <option value="">Select a course</option>
          <option v-for="course in records.courses" :key="course._id" :value="course._id">{{ course.courseId }} · {{ course.name }}</option>
        </select>
      </label>
      <NoticeMessage :text="error" kind="error" />
      <p v-if="loading" class="empty-state">Loading roster…</p>
      <template v-else-if="selectedCourse">
        <div class="list-heading"><h3>{{ selectedCourse.courseId }}</h3><span>{{ selectedCourse.name }}</span></div>
        <ul v-if="roster.length" class="roster-list">
          <li v-for="student in roster" :key="student._id">
            <span class="avatar" aria-hidden="true">{{ student.name.slice(0, 1).toUpperCase() }}</span>
            <span class="roster-list__name">{{ student.name }}<small>Student ID {{ student.studentId }}</small></span>
          </li>
        </ul>
        <p v-else class="empty-state">No students are enrolled in this course yet.</p>
      </template>
      <p v-else class="empty-state">Choose a course to view its enrolled students.</p>
    </section>
  </div>
</template>
