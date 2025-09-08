<script setup>
const route = useRoute()
const supabase = useSupabaseClient()
const user = useSupabaseUser()

const id = computed(() => Number(route.params.id))
watch(user, () => {
  if (!user.value) {
    return navigateTo('/login')
  }
}, { immediate: true })

const loading = ref(true)
const saving = ref(false)
const errorMessage = ref('')

const title = ref('')
const body = ref('')

async function load() {
  try {
    loading.value = true
    errorMessage.value = ''
    const { data, error } = await supabase
      .from('items')
      .select('id, title, body')
      .eq('id', id.value)
      .eq('user_id', user.value.id)
      .single()
    if (error) throw error
    title.value = data.title
    body.value = data.body
  } catch (e) {
    errorMessage.value = e.message || 'Failed to load item'
  } finally {
    loading.value = false
  }
}

async function updateItem() {
  try {
    saving.value = true
    errorMessage.value = ''
    const { error } = await supabase
      .from('items')
      .update({ title: title.value, body: body.value, updated_at: new Date().toISOString() })
      .eq('id', id.value)
      .eq('user_id', user.value.id)
    if (error) throw error
    await navigateTo(`/items/${id.value}`)
  } catch (e) {
    errorMessage.value = e.message || 'Failed to update item'
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="container">
    <div class="mainHeader flex items-center" style="justify-content: space-between;">
      <h1 style="margin: 0;">Edit Item</h1>
      <div class="flex" style="gap: 8px;">
        <NuxtLink class="button" :to="`/items/${id}`">Back</NuxtLink>
      </div>
    </div>

    <div v-if="errorMessage" class="card" style="border-color:#a33; color:#faa;">{{ errorMessage }}</div>
    <div v-if="loading" class="card">Loading...</div>

    <form v-else class="form-widget card" @submit.prevent="updateItem" style="gap: 12px;">
      <div>
        <label for="title">Title</label>
        <input id="title" type="text" v-model="title" required />
      </div>
      <div>
        <label for="body">Body</label>
        <textarea id="body" v-model="body" rows="6" style="width:100%; padding:8px; background:#101010; border:1px solid #333; border-radius:5px;"></textarea>
      </div>
      <div class="flex" style="gap: 8px; justify-content:flex-end;">
        <NuxtLink class="button" :to="`/items/${id}`">Cancel</NuxtLink>
        <button type="submit" class="button primary" :disabled="saving">{{ saving ? 'Saving...' : 'Save' }}</button>
      </div>
    </form>
  </div>
</template>
