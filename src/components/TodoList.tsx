'use client';

import { Checkbox, Button, Box, Typography, List, ListItem, IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { Todo } from '../lib/db';

interface TodoListProps {
  todos: Todo[];
  onToggle: (id: number, done: boolean) => void;
  onDelete: (id: number) => void;
}

export default function TodoList({ todos, onToggle, onDelete }: TodoListProps) {
  if (todos.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
        No tasks for this day.
      </Typography>
    );
  }

  return (
    <List sx={{ mt: 2, width: '100%' }}>
      {todos.map((todo) => (
        <ListItem
          key={todo.id}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            py: 1.5,
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Checkbox
            checked={!!todo.done}
            onChange={(e) => onToggle(todo.id!, e.target.checked)}
            color="primary"
          />
          <Typography
            variant="body1"
            sx={{
              flex: 1,
              textDecoration: todo.done ? 'line-through' : 'none',
              color: todo.done ? 'text.secondary' : 'text.primary',
            }}
          >
            {todo.title}
          </Typography>
          <IconButton
            onClick={() => onDelete(todo.id!)}
            color="error"
            size="small"
            aria-label="delete"
          >
            <DeleteIcon />
          </IconButton>
        </ListItem>
      ))}
    </List>
  );
}

