
const express = require('express')
const cors = require('cors')
const Database = require('better-sqlite3')

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(cors())
app.use(express.json())

// Connect to SQLite database
const db = new Database(process.env.DB_PATH || 'notes.db')

// Create notes table if it doesn't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL
  )
`)

// GET: Retrieve all notes
app.get('/api/notes', (req, res) => {
  const notes = db.prepare('SELECT * FROM notes ORDER BY id DESC').all()
  res.json(notes)
})

// POST: Create a new note
app.post('/api/notes', (req, res) => {
  const { title, content } = req.body

  if (!title?.trim() || !content?.trim()) {
    return res.status(400).json({ error: 'Title and content are required' })
  }

  const result = db.prepare(
    'INSERT INTO notes (title, content) VALUES (?, ?)'
  ).run(title.trim(), content.trim())

  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(result.lastInsertRowid)

  res.status(201).json(note)
})

// PUT: Update an existing note
app.put('/api/notes/:id', (req, res) => {
  const { title, content } = req.body
  const id = Number(req.params.id)

  if (!title?.trim() || !content?.trim()) {
    return res.status(400).json({ error: 'Title and content are required' })
  }

  const result = db.prepare(
    'UPDATE notes SET title = ?, content = ? WHERE id = ?'
  ).run(title.trim(), content.trim(), id)

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Note not found' })
  }

  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(id)
  res.json(note)
})

// DELETE: Delete a note
app.delete('/api/notes/:id', (req, res) => {
  const result = db.prepare(
    'DELETE FROM notes WHERE id = ?'
  ).run(Number(req.params.id))

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Note not found' })
  }

  res.json({ message: 'Note deleted successfully' })
})

// Start server
app.listen(PORT, () => {
  console.log(`Backend server running at http://localhost:${PORT}`)
})
