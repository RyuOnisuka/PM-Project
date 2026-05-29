import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
const app = express();

app.use(cors());
app.use(express.json());

// Users API
app.get('/api/users', async (req, res) => {
  const users = await prisma.user.findMany();
  res.json(users);
});

// Tasks API
app.get('/api/tasks', async (req, res) => {
  const tasks = await prisma.task.findMany({
    include: {
      assignees: {
        include: {
          user: true
        }
      }
    }
  });
  
  // Format to match frontend expectations
  const formattedTasks = tasks.map(t => ({
    ...t,
    assignees: t.assignees.map(a => a.user)
  }));
  res.json(formattedTasks);
});

app.post('/api/tasks', async (req, res) => {
  const { name, status, priority, startDate, endDate, notes, fileLink, assignees } = req.body;
  
  const task = await prisma.task.create({
    data: {
      name,
      status: status || 'Todo',
      priority: priority || 'Medium',
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      notes,
      fileLink,
      assignees: assignees && assignees.length > 0 ? {
        create: assignees.map((userId) => ({
          user: { connect: { id: userId } }
        }))
      } : undefined
    },
    include: {
      assignees: {
        include: { user: true }
      }
    }
  });

  const formattedTask = {
    ...task,
    assignees: task.assignees.map(a => a.user)
  };
  res.json(formattedTask);
});

app.put('/api/tasks/:id', async (req, res) => {
  const { id } = req.params;
  const { name, status, priority, startDate, endDate, notes, fileLink, assignees } = req.body;
  
  // Update basic fields
  let dataToUpdate = {};
  if (name !== undefined) dataToUpdate.name = name;
  if (status !== undefined) dataToUpdate.status = status;
  if (priority !== undefined) dataToUpdate.priority = priority;
  if (startDate !== undefined) dataToUpdate.startDate = new Date(startDate);
  if (endDate !== undefined) dataToUpdate.endDate = new Date(endDate);
  if (notes !== undefined) dataToUpdate.notes = notes;
  if (fileLink !== undefined) dataToUpdate.fileLink = fileLink;

  // Handle assignees update (delete old, create new)
  if (assignees !== undefined) {
    dataToUpdate.assignees = {
      deleteMany: {}, // remove all existing
      create: assignees.map((userId) => ({
        user: { connect: { id: userId } }
      }))
    };
  }

  const task = await prisma.task.update({
    where: { id },
    data: dataToUpdate,
    include: {
      assignees: { include: { user: true } }
    }
  });

  const formattedTask = {
    ...task,
    assignees: task.assignees.map(a => a.user)
  };
  res.json(formattedTask);
});

app.delete('/api/tasks/:id', async (req, res) => {
  const { id } = req.params;
  await prisma.task.delete({
    where: { id }
  });
  res.json({ success: true });
});

// Seed Initial Data
app.post('/api/seed', async (req, res) => {
  // Check if users exist
  const count = await prisma.user.count();
  if (count === 0) {
    await prisma.user.createMany({
      data: [
        { name: 'Alice Smith', email: 'alice@example.com', role: 'Project Manager', avatar: 'https://i.pravatar.cc/150?u=a042581f4e29026024d' },
        { name: 'Bob Jones', email: 'bob@example.com', role: 'Team Member', avatar: 'https://i.pravatar.cc/150?u=a042581f4e29026704d' },
        { name: 'Charlie Brown', email: 'charlie@example.com', role: 'Team Member', avatar: 'https://i.pravatar.cc/150?u=a04258114e29026702d' },
      ]
    });
  }
  res.json({ success: true, message: "Database seeded!" });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
