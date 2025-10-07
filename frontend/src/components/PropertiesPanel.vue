<template>
  <div class="properties-panel">
    <div class="panel-header">
      <h2 class="panel-title">Properties</h2>
    </div>

    <div class="panel-content">
      <!-- Workflow Properties (when no task selected) -->
      <div v-if="!selectedTask" class="property-group">
        <h3 class="group-title">Workflow Details</h3>

        <div class="form-group">
          <label class="form-label">Workflow Name</label>
          <input
            type="text"
            :value="workflow?.name ?? ''"
            @input="updateWorkflow('name', $event.target.value)"
            class="form-input"
            placeholder="Enter workflow name"
          />
        </div>

        <div class="form-group">
          <label class="form-label">Description</label>
          <textarea
            :value="workflow?.description ?? ''"
            @input="updateWorkflow('description', $event.target.value)"
            class="form-textarea"
            rows="3"
            placeholder="Describe your workflow"
          ></textarea>
        </div>

        <div class="form-group">
          <label class="form-label">Version</label>
          <input
            type="number"
            :value="workflow?.version ?? 1"
            @input="onVersionInput($event.target.value)"
            class="form-input"
            min="1"
          />
        </div>

        <div class="form-group">
          <label class="form-label">Owner Email</label>
          <input
            type="email"
            :value="workflow?.ownerEmail ?? ''"
            @input="updateWorkflow('ownerEmail', $event.target.value)"
            class="form-input"
            placeholder="email@example.com"
          />
        </div>

        <div class="form-group">
          <label class="form-label">Timeout Policy</label>
          <select
            :value="workflow?.timeoutPolicy ?? 'ALERT_ONLY'"
            @change="updateWorkflow('timeoutPolicy', $event.target.value)"
            class="form-select"
          >
            <option value="ALERT_ONLY">Alert Only</option>
            <option value="TIME_OUT_WF">Time Out Workflow</option>
          </select>
        </div>

        <div class="form-group checkbox-group">
          <label class="form-label inline">
            <input
              type="checkbox"
              :checked="!!workflow?.restartable"
              @change="updateWorkflow('restartable', $event.target.checked)"
              class="form-checkbox"
            />
            <span class="checkbox-label">Restartable</span>
          </label>
        </div>
      </div>

      <!-- Task Properties -->
      <div v-else class="property-group">
        <h3 class="group-title">Task Details</h3>

        <div class="form-group">
          <label class="form-label">Task Name</label>
          <input
            type="text"
            :value="selectedTask?.name ?? ''"
            @input="updateTask('name', $event.target.value)"
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label class="form-label">Task Reference Name</label>
          <input
            type="text"
            :value="selectedTask?.taskReferenceName ?? ''"
            @input="updateTask('taskReferenceName', $event.target.value)"
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label class="form-label">Type</label>
          <div
            class="task-type-display"
            :style="{ background: getTaskColor(selectedTask?.type) }"
          >
            {{ selectedTask?.type ?? '-' }}
          </div>
        </div>

        <!-- HTTP Task Specific -->
        <template v-if="selectedTask?.type === 'HTTP'">
          <h3 class="group-title">HTTP Configuration</h3>

          <div class="form-group">
            <label class="form-label">URL</label>
            <input
              type="text"
              :value="selectedTask?.inputParameters?.http_request?.uri ?? ''"
              @input="updateInputParam('http_request.uri', $event.target.value)"
              class="form-input"
              placeholder="https://api.example.com/endpoint"
            />
          </div>

          <div class="form-group">
            <label class="form-label">Method</label>
            <select
              :value="selectedTask?.inputParameters?.http_request?.method ?? 'GET'"
              @change="updateInputParam('http_request.method', $event.target.value)"
              class="form-select"
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PUT">PUT</option>
              <option value="DELETE">DELETE</option>
              <option value="PATCH">PATCH</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Headers (JSON)</label>
            <textarea
              :value="headersJson"
              @input="onHeadersInput($event.target.value)"
              class="form-textarea code"
              rows="4"
              placeholder='{"Content-Type": "application/json"}'
            ></textarea>
            <div v-if="headersError" class="error-text">Invalid JSON: {{ headersError }}</div>
          </div>

          <div class="form-group">
            <label class="form-label">Body (JSON)</label>
            <textarea
              :value="bodyJson"
              @input="onBodyInput($event.target.value)"
              class="form-textarea code"
              rows="4"
              placeholder='{"key": "value"}'
            ></textarea>
            <div v-if="bodyError" class="error-text">Invalid JSON: {{ bodyError }}</div>
          </div>
        </template>

        <!-- INLINE Task Specific -->
        <template v-if="selectedTask?.type === 'INLINE'">
          <h3 class="group-title">Inline Configuration</h3>

          <div class="form-group">
            <label class="form-label">Evaluator Type</label>
            <select
              :value="selectedTask?.inputParameters?.evaluatorType ?? 'javascript'"
              @change="updateInputParam('evaluatorType', $event.target.value)"
              class="form-select"
            >
              <option value="javascript">JavaScript</option>
              <option value="value-param">Value Param</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Expression</label>
            <textarea
              :value="selectedTask?.inputParameters?.expression ?? ''"
              @input="updateInputParam('expression', $event.target.value)"
              class="form-textarea code"
              rows="10"
              placeholder="(function() { return {...}; })()"
            ></textarea>
          </div>
        </template>

        <!-- SIMPLE Task Specific -->
        <template v-if="selectedTask?.type === 'SIMPLE'">
          <h3 class="group-title">Simple Task Configuration</h3>

          <div class="form-group">
            <label class="form-label">Input Parameters (JSON)</label>
            <textarea
              :value="inputParamsAllJson"
              @input="onInputParamsAllInput($event.target.value)"
              class="form-textarea code"
              rows="6"
              placeholder='{"param1": "value1"}'
            ></textarea>
            <div v-if="inputParamsAllError" class="error-text">Invalid JSON: {{ inputParamsAllError }}</div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

/**
 * Props
 * - workflow: object (the workflow definition)
 * - selectedTask: object|null (the currently selected task)
 *
 * Emits:
 * - 'update-workflow' (field, value)
 * - 'update-task' (field, value)  -> field may be 'inputParameters' to pass full object
 */
const props = defineProps({
  workflow: {
    type: Object,
    required: true
  },
  selectedTask: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update-workflow', 'update-task'])

// Helper: emit workflow update
const updateWorkflow = (field, value) => {
  emit('update-workflow', field, value)
}

// Helper: emit task update (field name and value)
// If selectedTask is null, ignore updates
const updateTask = (field, value) => {
  if (!props.selectedTask) return
  emit('update-task', field, value)
}

// Safe version for version input (avoid NaN)
const onVersionInput = (val) => {
  const parsed = parseInt(val)
  if (!isNaN(parsed) && parsed > 0) {
    updateWorkflow('version', parsed)
  } else {
    // if invalid, set to 1
    updateWorkflow('version', 1)
  }
}

/**
 * updateInputParam:
 * path = 'http_request.uri' or 'http_request.method' or 'expression' etc.
 * value = any
 */
const updateInputParam = (path, value) => {
  if (!props.selectedTask) return

  const keys = path.split('.')
  // clone existing inputParameters or create new object
  const orig = props.selectedTask.inputParameters ?? {}
  const newInputParams = deepClone(orig)

  let current = newInputParams
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i]
    if (!current[k] || typeof current[k] !== 'object') current[k] = {}
    current = current[k]
  }
  current[keys[keys.length - 1]] = value

  updateTask('inputParameters', newInputParams)
}

// JSON-aware helpers with validation & feedback
const headersJson = ref('')
const headersError = ref(null)
const bodyJson = ref('')
const bodyError = ref(null)
const inputParamsAllJson = ref('')
const inputParamsAllError = ref(null)

// Populate these refs when selectedTask changes
const populateJsonFields = () => {
  // headers
  const headers = props.selectedTask?.inputParameters?.http_request?.headers ?? {}
  headersJson.value = safeStringify(headers)

  // body
  const body = props.selectedTask?.inputParameters?.http_request?.body ?? {}
  bodyJson.value = safeStringify(body)

  // input params all
  const all = props.selectedTask?.inputParameters ?? {}
  inputParamsAllJson.value = safeStringify(all)

  // clear errors
  headersError.value = null
  bodyError.value = null
  inputParamsAllError.value = null
}

watch(() => props.selectedTask, () => {
  populateJsonFields()
}, { immediate: true })

// Called when user edits headers textarea
const onHeadersInput = (text) => {
  headersJson.value = text
  try {
    const parsed = JSON.parse(text)
    headersError.value = null
    updateInputParam('http_request.headers', parsed)
  } catch (e) {
    headersError.value = e.message
    // do not emit update while invalid
  }
}

// Called when user edits body textarea
const onBodyInput = (text) => {
  bodyJson.value = text
  try {
    const parsed = JSON.parse(text)
    bodyError.value = null
    updateInputParam('http_request.body', parsed)
  } catch (e) {
    bodyError.value = e.message
  }
}

// Called when editing whole inputParameters for SIMPLE task
const onInputParamsAllInput = (text) => {
  inputParamsAllJson.value = text
  try {
    const parsed = JSON.parse(text)
    inputParamsAllError.value = null
    updateTask('inputParameters', parsed)
  } catch (e) {
    inputParamsAllError.value = e.message
  }
}

/* Utility helpers */
function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj ?? {}))
}

function safeStringify(obj) {
  try {
    return JSON.stringify(obj ?? {}, null, 2)
  } catch (e) {
    return '{}'
  }
}

function updateInputParamJSON(path, jsonString) {
  try {
    const value = JSON.parse(jsonString)
    updateInputParam(path, value)
  } catch (e) {
    // ignore invalid JSON
  }
}

function updateInputParamsAll(jsonString) {
  try {
    const value = JSON.parse(jsonString)
    updateTask('inputParameters', value)
  } catch (e) {
    // ignore invalid JSON
  }
}

const getTaskColor = (type) => {
  const colors = {
    'INLINE': '#3b82f6',
    'HTTP': '#10b981',
    'SIMPLE': '#8b5cf6'
  }
  return colors[type] || '#6b7280'
}

// computed fallback values to bind textarea values in templates that used JSON.stringify inline
// but we now use reactive refs (headersJson, bodyJson, inputParamsAllJson) so templates are consistent.
</script>

<style scoped>
.properties-panel{
  width:100%;
  max-width:420px;
  background:#fff;
  border-radius:8px;
  box-shadow:0 6px 18px rgba(0,0,0,0.06);
  overflow:hidden;
  font-family:Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial;
}

.panel-header{
  padding:12px 16px;
  border-bottom:1px solid #eee;
  background:#fafafa;
}

.panel-title{
  margin:0;
  font-size:16px;
  font-weight:600;
  color:#111827;
}

.panel-content{
  padding:12px 16px;
  max-height:75vh;
  overflow:auto;
}

.group-title{
  margin:0 0 10px 0;
  font-size:14px;
  font-weight:600;
  color:#111827;
}

.property-group{
  margin-bottom:12px;
}

.form-group{
  margin-bottom:12px;
  display:flex;
  flex-direction:column;
}

.form-label{
  font-size:12px;
  color:#374151;
  margin-bottom:6px;
}

.form-input,
.form-textarea,
.form-select{
  padding:8px 10px;
  border-radius:6px;
  border:1px solid #e5e7eb;
  background:#ffffff;
  font-size:13px;
  color:#111827;
  outline:none;
}

.form-input:focus,
.form-textarea:focus,
.form-select:focus{
  border-color:#60a5fa;
  box-shadow:0 0 0 3px rgba(96,165,250,0.12);
}

.form-textarea.code{
  font-family: "Fira Code", monospace;
  font-size:13px;
  background:#f8fafc;
}

.task-type-display{
  display:inline-block;
  padding:6px 10px;
  color:#fff;
  border-radius:6px;
  font-weight:600;
  min-width:80px;
  text-align:center;
}

.checkbox-group .inline{
  display:flex;
  align-items:center;
  gap:8px;
}

.form-checkbox{
  width:16px;
  height:16px;
}

.checkbox-label{
  font-size:13px;
  color:#374151;
}

.error-text{
  margin-top:6px;
  color:#dc2626;
  font-size:12px;
}
</style>
