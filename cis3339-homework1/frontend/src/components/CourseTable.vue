<script setup>
defineProps({
  courses: { type: Array, required: true },
  deletingId: { type: String, default: '' }
});
defineEmits(['delete']);
</script>

<template>
  <div v-if="courses.length" class="table-wrap">
    <table>
      <thead><tr><th>Course ID</th><th>Course name</th><th>Action</th></tr></thead>
      <tbody>
        <tr v-for="course in courses" :key="course._id">
          <td data-label="Course ID">{{ course.courseId }}</td>
          <td data-label="Course name">{{ course.name }}</td>
          <td data-label="Action">
            <button class="button button--danger button--small" :disabled="deletingId === course._id" @click="$emit('delete', course)">
              {{ deletingId === course._id ? 'Deleting…' : 'Delete' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <p v-else class="empty-state">No courses have been added yet.</p>
</template>
