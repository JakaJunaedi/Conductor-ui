<template>
  <div 
    class="workflow-canvas"
    ref="canvasRef"
    @mousemove="handleMouseMove"
    @mouseup="handleMouseUp"
  >
    <!-- Start Node -->
    <div class="node start-node" :style="{ left: '100px', top: '100px' }">
      <div class="node-circle start-circle">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="5 3 19 12 5 21 5 3"></polygon>
        </svg>
      </div>
      <div class="node-label">start</div>
    </div>

    <!-- Connection Lines -->
    <svg class="connection-lines">
      <!-- Line from start to first task -->
      <line
        v-if="tasks.length > 0"
        :x1="140"
        :y1="140"
        :x2="tasks[0].position.x + 100"
        :y2="tasks[0].position.y + 30"
        stroke="#cbd5e1"
        stroke-width="2"
      />
      
      <!-- Lines between tasks -->
      <line
        v-for="(task, index) in tasks.slice(0, -1)"
        :key="`line-${task.id}`"
        :x1="task.position.x + 100"
        :y1="task.position.y + 60"
        :x2="tasks[index + 1].position.x + 100"
        :y2="tasks[index + 1].position.y + 30"
        stroke="#cbd5e1"
        stroke-width="2"
      />
      
      <!-- Line from last task to end -->
      <line
        v-if="tasks.length > 0"
        :x1="tasks[tasks.length - 1].position.x + 100"
        :y1="tasks[tasks.length - 1].position.y + 60"
        :x2="tasks[tasks.length - 1].position.x + 100"
        :y2="tasks[tasks.length - 1].position.y + 140"
        stroke="#cbd5e1"
        stroke-width="2"
      />
    </svg>

    <!-- Task Nodes -->
    <div
      v-for="task in tasks"
      :key="task.id"
      class="node task-node"
      :class="{ 'selected': selectedTask?.id === task.id }"
      :style="{ left: task.position.x + 'px', top: task.position.y + 'px' }"
      @mousedown="handleMouseDown($event, task)"
      @click="selectTask(task)"
    >
      <div class="task-card">
        <div class="task-header">
          <span 
            class="task-type-badge" 
            :style="{ background: getTaskColor(task.type) }"
          >
            {{ task.type }}
          </span>
          <button 
            @click.stop="deleteTask(task.id)"
            class="delete-btn"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
        <div class="task-name">{{ task.name }}</div>
        <div class="task-ref">{{ task.taskReferenceName }}</div>
      </div>
    </div>

    <!-- End Node -->
    <div 
      v-if="tasks.length > 0"
      class="node end-node" 
      :style="{ 
        left: (tasks[tasks.length - 1].position.x + 60) + 'px', 
        top: (tasks[tasks.length - 1].position.y + 140) + 'px' 
      }"
    >
      <div class="node-circle end-circle">
        <div class="inner-circle"></div>
      </div>
      <div class="node-label">final</div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  tasks: {
    type: Array,
    required: true
  },
  selectedTask: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['select-task', 'update-task-position', 'delete-task'])

const canvasRef = ref(null)
const draggingTask = ref(null)
const dragStart = ref(null)

const getTaskColor = (type) => {
  const colors = {
    'INLINE': '#3b82f6',
    'HTTP': '#10b981',
    'SIMPLE': '#8b5cf6'
  }
  return colors[type] || '#6b7280'
}

const selectTask = (task) => {
  emit('select-task', task)
}

const deleteTask = (taskId) => {
  if (confirm('Are you sure you want to delete this task?')) {
    emit('delete-task', taskId)
  }
}

const handleMouseDown = (e, task) => {
  if (e.target.closest('.delete-btn')) return
  
  draggingTask.value = task
  dragStart.value = {
    x: e.clientX - task.position.x,
    y: e.clientY - task.position.y
  }
  
  e.preventDefault()
}

const handleMouseMove = (e) => {
  if (!draggingTask.value || !dragStart.value) return
  
  const newX = Math.max(0, e.clientX - dragStart.value.x)
  const newY = Math.max(0, e.clientY - dragStart.value.y)
  
  emit('update-task-position', draggingTask.value.id, { x: newX, y: newY })
}

const handleMouseUp = () => {
  draggingTask.value = null
  dragStart.value = null
}
</script>

<style scoped>
.workflow-canvas {
  flex: 1;
  position: relative;
  overflow: auto;
  background: #f9fafb;
  background-image: 
    linear-gradient(rgba(0, 0, 0, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 0, 0, 0.05) 1px, transparent 1px);
  background-size: 20px 20px;
  cursor: default;
  min-height: 100%;
}

.connection-lines {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.node {
  position: absolute;
  z-index: 1;
}

.start-node,
.end-node {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.node-circle {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.start-circle {
  background: #d1d5db;
  border: 4px solid #9ca3af;
  color: #374151;
}

.end-circle {
  background: #d1d5db;
  border: 4px solid #9ca3af;
  display: flex;
  align-items: center;
  justify-content: center;
}

.inner-circle {
  width: 16px;
  height: 16px;
  background: #4b5563;
  border-radius: 50%;
}

.node-label {
  margin-top: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
}

.task-node {
  cursor: move;
  z-index: 2;
}

.task-node.selected .task-card {
  box-shadow: 0 0 0 3px #3b82f6;
}

.task-card {
  background: white;
  border: 2px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1rem;
  width: 200px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: all 0.2s;
}

.task-card:hover {
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.task-type-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  color: white;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.025em;
}

.delete-btn {
  background: none;
  border: none;
  color: #ef4444;
  cursor: pointer;
  padding: 0.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.25rem;
  transition: background 0.2s;
}

.delete-btn:hover {
  background: #fee2e2;
}

.task-name {
  font-size: 0.875rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 0.25rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-ref {
  font-size: 0.75rem;
  color: #6b7280;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>