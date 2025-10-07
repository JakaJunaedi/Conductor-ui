// src/composables/useConductorAPI.js
import { ref } from 'vue'

const API_BASE_URL = '/api' // Gunakan proxy dari vite.config.js

export function useConductorAPI() {
  const loading = ref(false)
  const error = ref(null)

  // 🔹 Simpan workflow ke Conductor API
  const saveWorkflow = async (workflow) => {
    loading.value = true
    error.value = null
    try {
      const res = await fetch(`${API_BASE_URL}/metadata/workflow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(workflow),
      })

      if (!res.ok) {
        const text = await res.text()
        throw new Error(`Failed to save workflow: ${res.status} - ${text}`)
      }

      const result = await res.json()
      console.log('✅ Workflow saved:', result)
      return result
    } catch (err) {
      console.error('❌ Save workflow failed:', err)
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  // 🔹 Ambil daftar task definition
  const fetchTaskDefs = async () => {
    loading.value = true
    error.value = null
    try {
      const res = await fetch(`${API_BASE_URL}/metadata/taskdefs`)
      if (!res.ok) throw new Error(`Failed to fetch task defs: ${res.status}`)
      return await res.json()
    } catch (err) {
      error.value = err.message
      console.error(err)
    } finally {
      loading.value = false
    }
  }

  // 🔹 Ambil workflow definition tertentu
  const fetchWorkflow = async (name, version = 1) => {
    loading.value = true
    error.value = null
    try {
      const res = await fetch(`${API_BASE_URL}/metadata/workflow/${name}?version=${version}`)
      if (!res.ok) throw new Error(`Failed to fetch workflow: ${res.status}`)
      return await res.json()
    } catch (err) {
      error.value = err.message
      console.error(err)
    } finally {
      loading.value = false
    }
  }

  return {
    loading,
    error,
    saveWorkflow,   // ✅ ini harus ada
    fetchTaskDefs,
    fetchWorkflow,
  }
}
