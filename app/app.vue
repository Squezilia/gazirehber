<script setup lang="ts">
const { init } = useColorMode()

onMounted(() => {
  init()
})
</script>

<template>
  <div>
    <NuxtPwaManifest />
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
