'use client';

import { useEffect, useState } from 'react';
import { Container, Typography, Box } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs, { Dayjs } from 'dayjs';
import { addTodo, getTodosByDate, updateTodo, deleteTodo, Todo } from '../lib/db';
import TodoInput from '../components/TodoInput';
import TodoList from '../components/TodoList';

const todayStr = (d: Date = new Date()) => d.toISOString().slice(0, 10);

export default function Home() {
  const [date, setDate] = useState<Dayjs>(dayjs());
  const [dateStr, setDateStr] = useState(todayStr());
  const [todos, setTodos] = useState<Todo[]>([]);

  const load = async (dt: string) => {
    const list = await getTodosByDate(dt);
    setTodos(list || []);
  };

  useEffect(() => {
    load(dateStr);
  }, [dateStr]);

  const handleDateChange = (newDate: Dayjs | null) => {
    if (newDate) {
      setDate(newDate);
      const dateString = newDate.format('YYYY-MM-DD');
      setDateStr(dateString);
    }
  };

  const handleAdd = async (title: string) => {
    await addTodo({ title, date: dateStr, done: false, priority: 0 });
    await load(dateStr);
  };

  const handleToggle = async (id: number, done: boolean) => {
    await updateTodo(id, { done });
    await load(dateStr);
  };

  const handleDelete = async (id: number) => {
    await deleteTodo(id);
    await load(dateStr);
  };

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 600, color: 'primary.main' }}>
          Daily Todo
        </Typography>
        <Box sx={{ mt: 2 }}>
          <DatePicker
            label="Select Date"
            value={date}
            onChange={handleDateChange}
            slotProps={{
              textField: {
                size: 'small',
                fullWidth: true,
              },
            }}
          />
        </Box>
      </Box>

      <TodoInput onAdd={handleAdd} />

      <TodoList todos={todos} onToggle={handleToggle} onDelete={handleDelete} />
    </Container>
  );
}
