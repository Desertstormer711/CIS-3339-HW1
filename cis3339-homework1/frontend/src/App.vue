<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const currentTitle = computed(() => ({
  students: 'Students',
  courses: 'Courses',
  enrollments: 'Enrollments'
}[route.name] || 'Student Management'));
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="topbar__inner">
        <RouterLink class="brand" to="/students" aria-label="Campus Records home">
          <span class="brand__mark" aria-hidden="true">CR</span>
          <span>Campus Records</span>
        </RouterLink>
        <nav class="navigation" aria-label="Main navigation">
          <RouterLink to="/students">Students</RouterLink>
          <RouterLink to="/courses">Courses</RouterLink>
          <RouterLink to="/enrollments">Enrollments</RouterLink>
        </nav>
      </div>
    </header>
    <main class="main-content">
      <div class="page-heading">
        <div>
          <p class="eyebrow">CIS 3339 · RECORDS PORTAL</p>
          <h1>{{ currentTitle }}</h1>
        </div>
        <span class="heading-badge">Management</span>
      </div>
      <RouterView />
    </main>
    <footer class="footer">Campus Records <span>·</span> Student management made simple</footer>
  </div>
</template>
