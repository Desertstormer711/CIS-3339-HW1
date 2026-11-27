<script setup>
defineProps({
  students: { type: Array, required: true },
  deletingId: { type: String, default: '' }
});
defineEmits(['delete']);
</script>

<template>
  <div v-if="students.length" class="table-wrap">
    <table>
      <thead>
        <tr><th>Name</th><th>Student ID</th><th>Phone</th><th>ZIP code</th><th>Action</th></tr>
      </thead>
      <tbody>
        <tr v-for="student in students" :key="student._id">
          <td data-label="Name">{{ student.name }}</td>
          <td data-label="Student ID">{{ student.studentId }}</td>
          <td data-label="Phone">{{ student.phone }}</td>
          <td data-label="ZIP code">{{ student.zip }}</td>
          <td data-label="Action">
            <button class="button button--danger button--small" :disabled="deletingId === student._id" @click="$emit('delete', student)">
              {{ deletingId === student._id ? 'Deleting…' : 'Delete' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <p v-else class="empty-state">No students to display yet.</p>
</template>
