<script setup>
// 测试组件
</script>

<template>
  <div class="test-home-container">
    <h1>测试页面</h1>
    <p>这是一个测试页面，用于验证路由是否正常工作。</p>
    <p>如果您看到这个页面，说明路由配置是正确的。</p>
  </div>
</template>

<style scoped>
.test-home-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: #f5f5f5;
  padding: 20px;
  text-align: center;
}

h1 {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin-bottom: 20px;
}

p {
  font-size: 16px;
  color: #666;
  margin-bottom: 10px;
}
</style>