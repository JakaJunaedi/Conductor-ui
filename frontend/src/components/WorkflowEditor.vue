<template>
  <div class="workflow-editor">
    <EditorHeader 
      :workflow="workflow"
      @update-workflow="updateWorkflowInfo"
      @add-task="showTaskMenu = !showTaskMenu"
      @view-json="showJsonModal = true"
      @save="saveWorkflow"
    />
    
    <TaskMenu 
      v-if="showTaskMenu"
      @add-task="addTask"
      @close="showTaskMenu = false"
    />
    
    <div class="editor-content">
      <WorkflowCanvas
        :tasks="workflow.tasks"
        :selected-task="selectedTask"
        @select-task="selectTask"
        @update-task-position="updateTaskPosition"
        @delete-task="deleteTask"
      />
      
      <PropertiesPanel
        :workflow="workflow"
        :selected-task="selectedTask"
        @update-workflow="updateWorkflowInfo"
        @update-task="updateTask"
      />
    </div>
    
    <JsonModal
      v-if="showJsonModal"
      :json="generatedJson"
      @close="showJsonModal = false"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import EditorHeader from './EditorHeader.vue'
import TaskMenu from './TaskMenu.vue'
import WorkflowCanvas from './WorkflowCanvas.vue'
import PropertiesPanel from './PropertiesPanel.vue'
import JsonModal from './JsonModal.vue'
import { useWorkflow } from '../composables/useWorkflow'
import { useConductorAPI } from '../composables/useConductorAPI'

const showTaskMenu = ref(false)
const showJsonModal = ref(false)

const {
  workflow,
  selectedTask,
  addTask,
  selectTask,
  updateTask,
  updateTaskPosition,
  deleteTask,
  updateWorkflowInfo,
  generateJSON
} = useWorkflow()

const { saveWorkflow: apiSave } = useConductorAPI()

const generatedJson = computed(() => generateJSON())

const saveWorkflow = async () => {
  await apiSave(generatedJson.value)
}
</script>

<style scoped>
.workflow-editor {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f9fafb;
}

.editor-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}
</style>