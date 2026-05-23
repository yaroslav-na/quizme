<script setup lang="ts">
import { TooltipProvider } from '@/shared/components/ui/tooltip'
import { RouterView } from 'vue-router'
</script>

<template>
  <TooltipProvider>
    <RouterView />
  </TooltipProvider>
</template>
