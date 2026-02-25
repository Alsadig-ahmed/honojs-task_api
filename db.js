import fs from 'node:fs/promises';

const DB_PATH = './tasks.json';

export const readTasks = async () => {
  const data = await fs.readFile(DB_PATH, 'utf-8');
  return JSON.parse(data);
};

export const writeTasks = async (tasks) => {
  await fs.writeFile(DB_PATH, JSON.stringify(tasks, null, 2));
};