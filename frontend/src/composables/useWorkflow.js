import { ref, reactive } from 'vue'

export function useWorkflow() {
  const workflow = reactive({
    name: '',
    description: '',
    version: 1,
    tasks: [],
    schemaVersion: 2,
    restartable: true,
    ownerEmail: 'example@email.com',
    timeoutPolicy: 'ALERT_ONLY',
    timeoutSeconds: 0
  })

  const selectedTask = ref(null)

  const addTask = (type) => {
    const newTask = {
      id: `task_${Date.now()}`,
      name: `${type.toLowerCase()}_task`,
      taskReferenceName: `${type.toLowerCase()}_task_${workflow.tasks.length + 1}`,
      type: type,
      inputParameters: getDefaultInputParams(type),
      position: { x: 100, y: 100 + workflow.tasks.length * 150 }
    }

    workflow.tasks.push(newTask)
    selectedTask.value = newTask
  }

  const selectTask = (task) => {
    selectedTask.value = task
  }

  const updateTask = (field, value) => {
    if (!selectedTask.value) return
    
    const task = workflow.tasks.find(t => t.id === selectedTask.value.id)
    if (task) {
      task[field] = value
      selectedTask.value = { ...task }
    }
  }

  const updateTaskPosition = (taskId, position) => {
    const task = workflow.tasks.find(t => t.id === taskId)
    if (task) {
      task.position = position
    }
  }

  const deleteTask = (taskId) => {
    workflow.tasks = workflow.tasks.filter(t => t.id !== taskId)
    if (selectedTask.value?.id === taskId) {
      selectedTask.value = null
    }
  }

  const updateWorkflowInfo = (field, value) => {
    workflow[field] = value
  }

  const generateJSON = () => {
    return {
      name: workflow.name,
      description: workflow.description,
      version: workflow.version,
      tasks: workflow.tasks.map(({ id, position, ...task }) => task),
      schemaVersion: workflow.schemaVersion,
      restartable: workflow.restartable,
      ownerEmail: workflow.ownerEmail,
      timeoutPolicy: workflow.timeoutPolicy,
      timeoutSeconds: workflow.timeoutSeconds
    }
  }

  const getDefaultInputParams = (type) => {
    switch (type) {
      case 'HTTP':
        return {
          http_request: {
            uri: '',
            method: 'GET'
          }
        }
      case 'INLINE':
        return {
          evaluatorType: 'javascript',
          expression: ''
        }
      default:
        return {}
    }
  }

  return {
    workflow,
    selectedTask,
    addTask,
    selectTask,
    updateTask,
    updateTaskPosition,
    deleteTask,
    updateWorkflowInfo,
    generateJSON
  }
}