<template>
  <div class="task-menu">
    <h3 class="title">Task Types</h3>
    <ul>
      <li
        v-for="task in taskTypes"
        :key="task.type"
        :style="{ borderLeft: '6px solid ' + task.color }"
        class="task-item"
        :class="{ active: selectedTask?.type === task.type }"
        @click="handleTaskClick(task)"
      >
        <div class="task-label">{{ task.label }}</div>
        <div class="task-description">{{ task.description }}</div>
      </li>
    </ul>

    <!-- Detail task yang diklik -->
    <div v-if="selectedTask" class="task-detail">
      <h4>Selected Task: {{ selectedTask.label }}</h4>
      <p>{{ selectedTask.description }}</p>
      <button @click="previewTask(selectedTask)">Preview Workflow</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const taskTypes = ref([
  { type: 'INLINE', label: 'INLINE', color: '#3b82f6', description: 'Inline script or logic task' },
  { type: 'HTTP', label: 'HTTP', color: '#10b981', description: 'Make an HTTP request' },
  { type: 'SIMPLE', label: 'SIMPLE', color: '#8b5cf6', description: 'Simple task executed by workers' },
  { type: 'KAFKA', label: 'KAFKA', color: '#f59e0b', description: 'Publish to Kafka topic' }
])

const selectedTask = ref<null | typeof taskTypes.value[0]>(null)

const handleTaskClick = (task: any) => {
  selectedTask.value = task
  console.log('Selected Task:', task)
}

// Contoh fungsi preview (bisa disesuaikan untuk integrasi API Conductor)
const previewTask = async (task: any) => {
  try {
    const res = await fetch(`http://localhost:8080/api/metadata/taskdefs/${task.type}`)
    if (!res.ok) throw new Error('Gagal ambil data task dari API Conductor')
    const data = await res.json()
    console.log('Task detail:', data)
    alert(`Preview data dari Conductor API:\n${JSON.stringify(data, null, 2)}`)
  } catch (err) {
    console.error(err)
    alert('Gagal memuat data task dari API Conductor.')
  }
}
</script>

<style scoped>
.task-menu {
  background-color: #fff;
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

.title {
  font-weight: 600;
  font-size: 1.2rem;
  margin-bottom: 1rem;
  color: #333;
}

.task-item {
  padding: 0.6rem 0.8rem;
  margin-bottom: 0.6rem;
  border-radius: 4px;
  background-color: #f9fafb;
  cursor: pointer;
  transition: background 0.2s;
}

.task-item:hover {
  background-color: #eef2ff;
}

.task-item.active {
  background-color: #dbeafe;
  border-left-width: 8px !important;
}

.task-label {
  font-weight: 500;
}

.task-description {
  font-size: 0.85rem;
  color: #555;
}

.task-detail {
  margin-top: 1rem;
  padding: 1rem;
  border-top: 1px solid #ddd;
  background-color: #f8fafc;
  border-radius: 8px;
}
.task-detail button {
  margin-top: 0.5rem;
  padding: 0.4rem 0.8rem;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}
.task-detail button:hover {
  background-color: #2563eb;
}
</style>
