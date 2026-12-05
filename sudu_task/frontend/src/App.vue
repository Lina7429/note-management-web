

<script setup>
import { ref, onMounted } from 'vue'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/notes'

const notes = ref([])
const title = ref('')
const content = ref('')
const editingId = ref(null)

async function loadNotes() {
  try {
    const response = await fetch(API_URL)

    if (!response.ok) {
      throw new Error('Failed to load notes')
    }

    notes.value = await response.json()
  } catch (error) {
    alert('Unable to load notes.Try again')
    console.error(error)
  }
}

async function saveNote() {
  if (!title.value.trim() || !content.value.trim()) {
    alert('Please enter both a title and content.')
    return
  }

  const isEditing = editingId.value !== null

  try {
    const response = await fetch(
      isEditing ? `${API_URL}/${editingId.value}` : API_URL,
      {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: title.value,
          content: content.value
        })
      }
    )

    if (!response.ok) {
      throw new Error('Failed to save note')
    }

    await loadNotes()
    clearForm()
  } catch (error) {
    alert('Unable to save note. Please try again.')
    console.error(error)
  }
}

function editNote(note) {
  title.value = note.title
  content.value = note.content
  editingId.value = note.id
}

async function deleteNote(id) {
  if (!confirm('Delete?')) {
    return
  }

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    })

    if (!response.ok) {
      throw new Error('Failed to delete note')
    }

    await loadNotes()
  } catch (error) {
    alert('Unable to delete note. Please try again.')
    console.error(error)
  }
}

function clearForm() {
  title.value = ''
  content.value = ''
  editingId.value = null
}

onMounted(loadNotes)
</script>


<template>
  <main class="container">
    <header>
      <h1>My Notes</h1>

    </header>

    <section class="editor">
      <h2>{{ editingId !== null ? 'Edit Note' : 'Create a Note' }}</h2>

      <form @submit.prevent="saveNote">
        <input
          v-model="title"
          type="text"
          placeholder="Note title"
        />

        <textarea
          v-model="content"
          placeholder="Your note"
          rows="5"
        ></textarea>

        <div class="actions">
          <button type="submit">
            {{ editingId !== null ? 'Update Note' : 'Add Note' }}
          </button>

          <button
            v-if="editingId !== null"
            type="button"
            class="cancel"
            @click="clearForm"
          >
            Cancel
          </button>
        </div>
      </form>
    </section>

    <section class="notes">
      <h2>Your Notes ({{ notes.length }})</h2>

      <p v-if="notes.length === 0" class="empty">
        No notes yet.
      </p>

      <article v-for="note in notes" :key="note.id" class="note-card">
        <h3>{{ note.title }}</h3>
        <p>{{ note.content }}</p>

        <div class="actions">
          <button @click="editNote(note)">Edit</button>
          <button class="delete" @click="deleteNote(note.id)">Delete</button>
        </div>
      </article>
    </section>
  </main>
</template>

