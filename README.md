# NextJS + IndexedDB (Dexie) + Tauri — Daily Todo (Installable, Local-only)

This repository scaffold builds a small daily todo list app using Next.js (static export), Dexie (IndexedDB wrapper) for local data storage, and Tauri to wrap it as a local installable desktop app. The app is fully offline-first and stores all data only on the user's machine.

---

## Project structure

```
next-tauri-todo/
├─ src/
│  ├─ pages/
│  │  ├─ _app.js
│  │  └─ index.js
│  ├─ components/
│  │  ├─ TodoInput.jsx
│  │  └─ TodoList.jsx
│  ├─ lib/
│  │  └─ db.js        // Dexie setup
│  └─ styles/
│     └─ globals.css
├─ public/
│  └─ icon.png
├─ package.json
├─ next.config.js
├─ tauri.conf.json
└─ README.md
```

---

## Highlights

* Next.js used as a static React app (no server-side features required).
* Dexie.js (IndexedDB) for robust local DB with versioning and indexes.
* Tauri to bundle the static export into a native installable app (Windows/Mac/Linux).
* All data lives on the device — no cloud sync by default.

---

## Key files (copy into your project)

### package.json

```json
{
  "name": "next-tauri-todo",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev -p 3000",
    "build": "next build && next export -o out",
    "start": "next start -p 3000",
    "tauri:dev": "tauri dev",
    "tauri:build": "tauri build"
  },
  "dependencies": {
    "next": "14.0.0",
    "react": "18.2.0",
    "react-dom": "18.2.0",
    "dexie": "4.0.0"
  },
  "devDependencies": {
    "@tauri-apps/cli": "^2.0.0"
  }
}
```

> Note: Pin versions as suitable; update `next` version if you prefer.

---

### next.config.js

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'export'
}
module.exports = nextConfig
```

This config enables static export (`next export`).

---

### src/lib/db.js (Dexie)

```js
import Dexie from 'dexie';

export const db = new Dexie('todo_db');

// versioning: you can evolve schema safely
db.version(1).stores({
  todos: '++id, title, date, done, priority'
});

// Helpful helper functions
export const addTodo = async (todo) => {
  return await db.todos.add(todo);
}

export const getTodosByDate = async (dateStr) => {
  return await db.todos.where('date').equals(dateStr).sortBy('id');
}

export const updateTodo = async (id, patch) => {
  return await db.todos.update(id, patch);
}

export const deleteTodo = async (id) => {
  return await db.todos.delete(id);
}

export const clearAll = async () => {
  return await db.todos.clear();
}
```

---

### src/pages/_app.js

```jsx
import '../styles/globals.css'

export default function App({ Component, pageProps }) {
  return <Component {...pageProps} />
}
```

---

### src/pages/index.js (Main UI)

```jsx
import { useEffect, useState } from 'react'
import { addTodo, getTodosByDate, updateTodo, deleteTodo } from '../lib/db'
import TodoInput from '../components/TodoInput'
import TodoList from '../components/TodoList'

const todayStr = (d = new Date()) => d.toISOString().slice(0,10)

export default function Home(){
  const [date, setDate] = useState(todayStr())
  const [todos, setTodos] = useState([])

  const load = async (dt) => {
    const list = await getTodosByDate(dt)
    setTodos(list || [])
  }

  useEffect(()=>{ load(date) }, [date])

  const handleAdd = async (title) => {
    const id = await addTodo({ title, date, done:false, priority:0 })
    await load(date)
  }

  const handleToggle = async (id, done) => {
    await updateTodo(id, { done })
    await load(date)
  }

  const handleDelete = async (id) => {
    await deleteTodo(id)
    await load(date)
  }

  return (
    <main style={{padding:20,maxWidth:720,margin:'0 auto'}}>
      <h1>Daily Todo</h1>
      <label>
        Date: <input type="date" value={date} onChange={(e)=>setDate(e.target.value)} />
      </label>

      <TodoInput onAdd={handleAdd} />

      <TodoList todos={todos} onToggle={handleToggle} onDelete={handleDelete} />

    </main>
  )
}
```

---

### src/components/TodoInput.jsx

```jsx
import { useState } from 'react'

export default function TodoInput({ onAdd }){
  const [text, setText] = useState('')
  const submit = (e) => {
    e.preventDefault()
    if(!text.trim()) return
    onAdd(text.trim())
    setText('')
  }
  return (
    <form onSubmit={submit} style={{marginTop:16}}>
      <input value={text} onChange={(e)=>setText(e.target.value)} placeholder="Add a task" />
      <button type="submit">Add</button>
    </form>
  )
}
```

---

### src/components/TodoList.jsx

```jsx
export default function TodoList({ todos=[], onToggle, onDelete }){
  if(todos.length === 0) return <p>No tasks for this day.</p>
  return (
    <ul style={{marginTop:16}}>
      {todos.map(t=> (
        <li key={t.id} style={{display:'flex',alignItems:'center',gap:8,marginBottom:8}}>
          <input type="checkbox" checked={!!t.done} onChange={(e)=>onToggle(t.id, e.target.checked)} />
          <div style={{flex:1, textDecoration: t.done ? 'line-through' : 'none'}}>{t.title}</div>
          <button onClick={()=>onDelete(t.id)}>Delete</button>
        </li>
      ))}
    </ul>
  )
}
```

---

### src/styles/globals.css

```css
html,body,#__next{height:100%}
body{font-family:Inter, Arial, sans-serif;line-height:1.4}
input,button{padding:8px 10px;border-radius:6px;border:1px solid #ddd}
button{cursor:pointer}
```

---

### tauri.conf.json (minimal)

```json
{
  "package": {"productName": "Next Todo", "version": "0.1.0"},
  "build": {"beforeBuildCommand": "", "beforeDevCommand": "npm run dev"},
  "tauri": {
    "bundle": {"identifier": "com.example.nexttodo", "active": true},
    "allowlist": {"all": false},
    "security": {"csp": null},
    "windows": [{"title": "Next Todo", "width": 900, "height": 700}]
  }
}
```

> For Tauri v2+, initialize a Tauri project by running `npx tauri init` and merge/adjust this sample config accordingly.

---

## Why static export + Tauri?

* `next export` produces a static site that can be distributed as static files.
* Tauri hosts static files inside the native app and provides a small runtime with a secure Rust backend.
* For an offline local-only app, static export is simplest and most portable.

**Tradeoffs:** dynamic server-only Next features (server-side rendering, API routes that require Node) will not work with static export. For a todo app that's fine.

---

## Running locally (development)

1. Install Node (LTS) and Rust (for Tauri). Rust: [https://www.rust-lang.org/tools/install](https://www.rust-lang.org/tools/install)
2. `npm install`
3. `npm run dev` to run Next dev at [http://localhost:3000](http://localhost:3000)
4. `npx tauri dev` to run the Tauri app in dev mode (this expects your `beforeDevCommand` to start dev server)

---

## Building an installer

1. `npm run build` — creates static `out/` folder (from `next export`).
2. `npx tauri build` — Tauri will package the static assets into native installers for target OSes.

> On first Tauri use: run `npx tauri init` to create a `src-tauri/` folder. Move the `tauri.conf.json` there and edit as needed.

---

## IndexedDB considerations

* All data is stored locally using IndexedDB via Dexie.
* Dexie provides versioning and easy queries.
* You can add migrations using `db.version(2).stores({...})`.
* For backup/export you can add a JSON export/import UI using `db.todos.toArray()` and `db.todos.bulkAdd()`.

---

## Security & distribution notes

* By default the app is local-only. Don't add network code if you want purely offline.
* Tauri's Rust side should not enable remote file access or unneeded APIs. Keep allowlist minimal.
* If later you add an online sync, make it opt-in and clearly explain where data goes.

---

**License:** MIT
