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
const item = ref(null)
const errorMessage = ref('')

const confirmOpen = ref(false)
const deleting = ref(false)

async function fetchItem() {
  try {
    loading.value = true
    errorMessage.value = ''
    const { data, error } = await supabase
      .from('items')
      .select('id, title, body, created_at, updated_at, user_id')
      .eq('id', id.value)
      .eq('user_id', user.value.id)
      .single()

    if (error) throw error
    item.value = data
  } catch (e) {
    errorMessage.value = e.message || 'Failed to load item'
  } finally {
    loading.value = false
  }
}

function openConfirm() { confirmOpen.value = true }
function closeConfirm() { confirmOpen.value = false }

async function deleteItem() {
  try {
    deleting.value = true
    const { error } = await supabase
      .from('items')
      .delete()
      .eq('id', id.value)
      .eq('user_id', user.value.id)
    if (error) throw error
    await navigateTo('/items')
  } catch (e) {
    alert(e.message || 'Failed to delete item')
  } finally {
    deleting.value = false
  }
}

onMounted(fetchItem)
</script>

<template>
  <div class="container">
    <div class="mainHeader flex items-center" style="justify-content: space-between;">
      <h1 style="margin: 0;">Item Detail</h1>
      <div class="flex" style="gap: 8px;">
        <NuxtLink class="button" to="/items">Back</NuxtLink>
        <NuxtLink v-if="item" class="button" :to="`/items/${item.id}/edit`">Edit</NuxtLink>
        <button class="button" @click="openConfirm">Delete</button>
      </div>
    </div>

    <div v-if="errorMessage" class="card" style="border-color:#a33; color:#faa;">{{ errorMessage }}</div>
    <div v-if="loading" class="card">Loading...</div>
    <div v-else-if="!item" class="card">Item not found.</div>

    <div v-else class="card">
      <h2 style="margin-top: 0;">{{ item.title }}</h2>
      <div class="text-sm opacity-half" style="margin-bottom: 10px;">ID: {{ item.id }}</div>
      <p style="white-space: pre-wrap;">{{ item.body }}</p>
      <div class="text-sm opacity-half" style="margin-top: 12px;">
        Created: {{ new Date(item.created_at).toLocaleString() }}
        <br />
        Updated: {{ new Date(item.updated_at).toLocaleString() }}
      </div>
    </div>

    <div v-if="confirmOpen" class="modal-overlay">
      <div class="modal">
        <h3 style="margin-top:0">Confirm deletion</h3>
        <p>Are you sure you want to delete this item?</p>
        <div class="flex" style="gap: 8px; justify-content: flex-end;">
          <button class="button" @click="closeConfirm" :disabled="deleting">Cancel</button>
          <button class="button primary" @click="deleteItem" :disabled="deleting">{{ deleting ? 'Deleting...' : 'Delete' }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
}
.modal {
  background: #181818;
  border: 1px solid #333;
  border-radius: 6px;
  padding: 16px;
  width: 90%;
  max-width: 420px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.6);
}
</style>
