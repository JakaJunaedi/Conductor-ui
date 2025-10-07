<template>
  <div id="app">
    <WorkflowEditor />
  </div>
</template>

<script setup>
import WorkflowEditor from './components/WorkflowEditor.vue'
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
}

#app {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}
</style>