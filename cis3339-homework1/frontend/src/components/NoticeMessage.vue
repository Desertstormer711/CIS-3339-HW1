<script setup>
defineProps({
  text: { type: String, default: '' },
  kind: { type: String, default: 'success' }
});
</script>

<template>
  <p v-if="text" class="notice" :class="`notice--${kind}`" role="status" aria-live="polite">
    {{ text }}
  </p>
</template>
