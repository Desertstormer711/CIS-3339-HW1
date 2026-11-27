<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRecordsStore } from '../stores/records';
import NoticeMessage from '../components/NoticeMessage.vue';
import StudentTable from '../components/StudentTable.vue';

const records = useRecordsStore();
const form = reactive({ name: '', studentId: '', phone: '', zip: '' });
const searchText = ref('');
const appliedSearch = ref('');
const notice = ref('');
const noticeKind = ref('success');
const error = ref('');
const loading = ref(false);
const deletingId = ref('');
const resultLabel = computed(() => appliedSearch.value ? `Search results for “${appliedSearch.value}”` : 'All students');

function showError(message) {
  error.value = message;
  notice.value = '';
}

async function refreshStudents(search = appliedSearch.value) {
  loading.value = true;
  error.value = '';
  try {
    await records.loadStudents(search);
    appliedSearch.value = search;
  } catch (requestError) {
    showError(requestError.message);
  } finally {
    loading.value = false;
  }
}

async function addStudent() {
  error.value = '';
  notice.value = '';
  try {
    await records.addStudent({ ...form });
    Object.assign(form, { name: '', studentId: '', phone: '', zip: '' });
    notice.value = 'Student added successfully.';
    noticeKind.value = 'success';
    await refreshStudents(appliedSearch.value);
  } catch (requestError) {
    showError(requestError.message);
  }
}

async function searchStudents() {
  await refreshStudents(searchText.value);
  if (!error.value && !records.students.length) {
    notice.value = 'No matching students were found.';
    noticeKind.value = 'info';
  }
}

async function clearSearch() {
  searchText.value = '';
  await refreshStudents('');
}

async function deleteStudent(student) {
  if (!window.confirm(`Delete ${student.name}? Their enrollments will also be removed.`)) return;
  deletingId.value = student._id;
  error.value = '';
  notice.value = '';
  try {
    await records.removeStudent(student._id);
    notice.value = `${student.name} was deleted.`;
    noticeKind.value = 'success';
    await refreshStudents(appliedSearch.value);
  } catch (requestError) {
    showError(requestError.message);
  } finally {
    deletingId.value = '';
  }
}

onMounted(() => refreshStudents(''));
</script>

<template>
  <div class="content-grid">
    <section class="panel panel--form" aria-labelledby="add-student-heading">
      <div class="panel__heading">
        <div><p class="eyebrow">NEW RECORD</p><h2 id="add-student-heading">Add a student</h2></div>
        <span class="panel-icon" aria-hidden="true">＋</span>
      </div>
      <form class="form-stack" @submit.prevent="addStudent">
        <label>Name<input v-model.trim="form.name" name="name" autocomplete="name" required /></label>
        <label>Student ID<input v-model.trim="form.studentId" name="studentId" inputmode="numeric" required /></label>
        <div class="form-row">
          <label>Phone<input v-model.trim="form.phone" name="phone" type="tel" autocomplete="tel" required /></label>
          <label>ZIP code<input v-model.trim="form.zip" name="zip" inputmode="numeric" autocomplete="postal-code" required /></label>
        </div>
        <button class="button button--primary" type="submit">Add student <span aria-hidden="true">→</span></button>
      </form>
      <NoticeMessage :text="error" kind="error" />
      <NoticeMessage :text="notice" :kind="noticeKind" />
    </section>

    <section class="panel" aria-labelledby="search-heading">
      <div class="panel__heading">
        <div><p class="eyebrow">DIRECTORY</p><h2 id="search-heading">Find a student</h2></div>
        <span class="count-pill">{{ records.students.length }} shown</span>
      </div>
      <form class="search-form" @submit.prevent="searchStudents">
        <label class="sr-only" for="student-search">Search by student name</label>
        <input id="student-search" v-model.trim="searchText" placeholder="Search by student name" />
        <button class="button button--primary" type="submit" :disabled="loading">{{ loading ? 'Searching…' : 'Search' }}</button>
        <button v-if="appliedSearch" class="button button--quiet" type="button" @click="clearSearch">Clear</button>
      </form>
      <NoticeMessage :text="error" kind="error" />
      <NoticeMessage :text="notice" :kind="noticeKind" />
      <div class="list-heading"><h3>{{ resultLabel }}</h3><span>Student records</span></div>
      <p v-if="loading" class="empty-state">Loading students…</p>
      <StudentTable v-else :students="records.students" :deleting-id="deletingId" @delete="deleteStudent" />
    </section>
  </div>
</template>
