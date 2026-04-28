const fs = require('fs')
const path = require('path')
const { v4: uuidv4 } = require('uuid')

const DATA_DIR = path.join(__dirname, '..', 'data')

function ensureFile(name, defaultValue = []) {
  const filePath = path.join(DATA_DIR, name)
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultValue, null, 2))
  }
  return filePath
}

function readFile(name, defaultValue = []) {
  const filePath = ensureFile(name, defaultValue)
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'))
  } catch {
    return defaultValue
  }
}

function writeFile(name, data) {
  const filePath = path.join(DATA_DIR, name)
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2))
}

// Users
const usersDb = {
  findAll: () => readFile('users.json'),
  findOne: (query) => readFile('users.json').find(u => {
    if (query.email) return u.email === query.email
    if (query._id) return u._id === query._id
    return false
  }),
  create: (data) => {
    const users = readFile('users.json')
    const user = { _id: uuidv4(), ...data, createdAt: new Date().toISOString() }
    users.push(user)
    writeFile('users.json', users)
    return user
  },
  update: (_id, data) => {
    const users = readFile('users.json')
    const idx = users.findIndex(u => u._id === _id)
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...data }
      writeFile('users.json', users)
      return users[idx]
    }
    return null
  }
}

// Recordings
const recordingsDb = {
  findAll: (query = {}) => {
    let recs = readFile('recordings.json')
    if (query.user) recs = recs.filter(r => r.user === query.user)
    return recs
  },
  findOne: (_id) => readFile('recordings.json').find(r => r._id === _id),
  create: (data) => {
    const recs = readFile('recordings.json')
    const rec = { _id: uuidv4(), ...data, createdAt: new Date().toISOString() }
    recs.push(rec)
    writeFile('recordings.json', recs)
    return rec
  },
  update: (_id, data) => {
    const recs = readFile('recordings.json')
    const idx = recs.findIndex(r => r._id === _id)
    if (idx !== -1) {
      recs[idx] = { ...recs[idx], ...data }
      writeFile('recordings.json', recs)
      return recs[idx]
    }
    return null
  },
  delete: (_id) => {
    const recs = readFile('recordings.json').filter(r => r._id !== _id)
    writeFile('recordings.json', recs)
  }
}

// Chats
const chatsDb = {
  findAll: (query = {}) => {
    let chats = readFile('chats.json', [])
    if (query.user) chats = chats.filter(c => c.user === query.user)
    return chats
  },
  findOne: (_id) => readFile('chats.json', []).find(c => c._id === _id),
  findToday: (userId) => {
    const today = new Date().toDateString()
    return readFile('chats.json', []).find(c => 
      c.user === userId && new Date(c.createdAt).toDateString() === today
    )
  },
  create: (data) => {
    const chats = readFile('chats.json', [])
    const chat = { _id: uuidv4(), ...data, createdAt: new Date().toISOString() }
    chats.push(chat)
    writeFile('chats.json', chats)
    return chat
  },
  update: (_id, data) => {
    const chats = readFile('chats.json', [])
    const idx = chats.findIndex(c => c._id === _id)
    if (idx !== -1) {
      chats[idx] = { ...chats[idx], ...data }
      writeFile('chats.json', chats)
      return chats[idx]
    }
    return null
  }
}

// Progress
const progressDb = {
  findAll: () => readFile('progress.json', []),
  findOne: (query) => readFile('progress.json', []).find(p => {
    if (query.user) return p.user === query.user
    return false
  }),
  create: (data) => {
    const progress = readFile('progress.json', [])
    const p = { _id: uuidv4(), ...data, createdAt: new Date().toISOString() }
    progress.push(p)
    writeFile('progress.json', progress)
    return p
  },
  update: (_id, data) => {
    const progress = readFile('progress.json', [])
    const idx = progress.findIndex(p => p._id === _id)
    if (idx !== -1) {
      progress[idx] = { ...progress[idx], ...data }
      writeFile('progress.json', progress)
      return progress[idx]
    }
    return null
  }
}

module.exports = { usersDb, recordingsDb, chatsDb, progressDb }
