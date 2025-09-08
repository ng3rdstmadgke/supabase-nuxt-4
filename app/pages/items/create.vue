<script setup>
const supabase = useSupabaseClient()
const user = useSupabaseUser()
watch(user, () => {
  if (!user.value) {
    return navigateTo('/login')
  }
}, { immediate: true })

const loading = ref(false)
const title = ref('')
const body = ref('')
const errorMessage = ref('')

async function createItem() {
  try {
    loading.value = true
    errorMessage.value = ''

    const id = Date.now() // bigint id (ms since epoch)
    const now = new Date().toISOString()

    const payload = {
      id,
      title: title.value,
      body: body.value,
      created_at: now,
      updated_at: now,
      user_id: user.value.id,
    }

    const { error } = await supabase.from('items').insert(payload)
    if (error) throw error

    await navigateTo(`/items/${id}`)
  } catch (e) {
    errorMessage.value = e.message || 'Failed to create item'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="container">
    <h1 class="mainHeader">Create Item</h1>

    <div v-if="errorMessage" class="card" style="border-color:#a33; color:#faa;">{{ errorMessage }}</div>

    <form class="form-widget card" @submit.prevent="createItem" style="gap: 12px;">
      <div>
        <label for="title">Title</label>
        <input id="title" type="text" v-model="title" required />
      </div>
      <div>
        <label for="body">Body</label>
        <textarea id="body" v-model="body" rows="6" style="width:100%; padding:8px; background:#101010; border:1px solid #333; border-radius:5px;"></textarea>
      </div>
      <div class="flex" style="gap: 8px; justify-content:flex-end;">
        <NuxtLink class="button" to="/items">Cancel</NuxtLink>
        <button type="submit" class="button primary" :disabled="loading">{{ loading ? 'Saving...' : 'Create' }}</button>
      </div>
    </form>
  </div>
  </template>
