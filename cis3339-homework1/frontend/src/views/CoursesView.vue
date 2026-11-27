<script setup>
import { onMounted, reactive, ref } from 'vue';
import { useRecordsStore } from '../stores/records';
import NoticeMessage from '../components/NoticeMessage.vue';
import CourseTable from '../components/CourseTable.vue';

const records = useRecordsStore();
const form = reactive({ courseId: '', name: '' });
const notice = ref('');
const error = ref('');
const loading = ref(false);
const deletingId = ref('');

async function loadCourses() {
  loading.value = true;
  error.value = '';
  try {
    await records.loadCourses();
  } catch (requestError) {
    error.value = requestError.message;
  } finally {
    loading.value = false;
  }
}

async function addCourse() {
  error.value = '';
  notice.value = '';
  try {
    await records.addCourse({ ...form });
    Object.assign(form, { courseId: '', name: '' });
    notice.value = 'Course added successfully.';
    await loadCourses();
  } catch (requestError) {
    error.value = requestError.message;
  }
}

async function deleteCourse(course) {
  if (!window.confirm(`Delete ${course.courseId}? Its enrollments will also be removed.`)) return;
  deletingId.value = course._id;
  error.value = '';
  notice.value = '';
  try {
    await records.removeCourse(course._id);
    notice.value = `${course.courseId} was deleted.`;
    await loadCourses();
  } catch (requestError) {
    error.value = requestError.message;
  } finally {
    deletingId.value = '';
  }
}

onMounted(loadCourses);
</script>

<template>
  <div class="content-grid">
    <section class="panel panel--form" aria-labelledby="add-course-heading">
      <div class="panel__heading">
        <div><p class="eyebrow">NEW RECORD</p><h2 id="add-course-heading">Add a course</h2></div>
        <span class="panel-icon" aria-hidden="true">＋</span>
      </div>
      <form class="form-stack" @submit.prevent="addCourse">
        <label>Course ID<input v-model.trim="form.courseId" name="courseId" required /></label>
        <label>Course name<input v-model.trim="form.name" name="name" required /></label>
        <button class="button button--primary" type="submit">Add course <span aria-hidden="true">→</span></button>
      </form>
      <NoticeMessage :text="error" kind="error" />
      <NoticeMessage :text="notice" />
    </section>
    <section class="panel" aria-labelledby="courses-heading">
      <div class="panel__heading">
        <div><p class="eyebrow">CATALOG</p><h2 id="courses-heading">Course list</h2></div>
        <span class="count-pill">{{ records.courses.length }} courses</span>
      </div>
      <NoticeMessage :text="error" kind="error" />
      <p v-if="loading" class="empty-state">Loading courses…</p>
      <CourseTable v-else :courses="records.courses" :deleting-id="deletingId" @delete="deleteCourse" />
    </section>
  </div>
</template>
