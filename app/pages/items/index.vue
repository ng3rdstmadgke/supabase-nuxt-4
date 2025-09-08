<script setup>
const supabase = useSupabaseClient()
const user = useSupabaseUser()
watch(user, () => {
  if (!user.value) {
    return navigateTo('/login')
  }
}, { immediate: true })

const loading = ref(true)
const items = ref([])
const errorMessage = ref('')

const confirmOpen = ref(false)
const deleting = ref(false)
const deleteTargetId = ref(null)

async function fetchItems() {
  try {
    loading.value = true
    errorMessage.value = ''
    const { data, error } = await supabase
      .from('items')
      .select('id, title, body, created_at, updated_at, user_id')
      .eq('user_id', user.value.id)
      .order('created_at', { ascending: false })

    if (error) throw error
    items.value = data || []
  } catch (e) {
    errorMessage.value = e.message || 'Failed to load items'
  } finally {
    loading.value = false
  }
}

function confirmDelete(id) {
  deleteTargetId.value = id
  confirmOpen.value = true
}

function closeConfirm() {
  confirmOpen.value = false
  deleteTargetId.value = null
}

async function deleteItem() {
  if (!deleteTargetId.value) return
  try {
    deleting.value = true
    const { error } = await supabase
      .from('items')
      .delete()
      .eq('id', deleteTargetId.value)
      .eq('user_id', user.value.id)

    if (error) throw error
    await fetchItems()
    closeConfirm()
  } catch (e) {
    alert(e.message || 'Failed to delete item')
  } finally {
    deleting.value = false
  }
}

onMounted(fetchItems)
</script>

<template>
  <div class="container">
    <div class="mainHeader flex items-center" style="justify-content: space-between;">
      <h1 style="margin: 0;">Items</h1>
      <NuxtLink class="button primary" to="/items/create">Create</NuxtLink>
    </div>

    <div v-if="errorMessage" class="card" style="border-color: #a33; color: #faa;">
      {{ errorMessage }}
    </div>

    <div v-if="loading" class="card">Loading...</div>

    <div v-else>
      <div v-if="items.length === 0" class="card">No items yet.</div>

      <div v-else class="card">
        <div class="row" style="font-weight: 600; border-bottom: 1px solid #333; padding-bottom: 8px;">
          <div class="col-8">Title</div>
          <div class="col-4 text-right">Actions</div>
        </div>
        <div v-for="item in items" :key="item.id" class="row" style="align-items:center; padding: 8px 0; border-bottom: 1px solid #222;">
          <div class="col-8">
            <NuxtLink :to="`/items/${item.id}`" style="text-decoration: none;">{{ item.title }}</NuxtLink>
          </div>
          <div class="col-4 text-right">
            <NuxtLink class="button" :to="`/items/${item.id}`" style="margin-right: 6px;">View</NuxtLink>
            <NuxtLink class="button" :to="`/items/${item.id}/edit`" style="margin-right: 6px;">Edit</NuxtLink>
            <button class="button" @click="confirmDelete(item.id)">Delete</button>
          </div>
        </div>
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
