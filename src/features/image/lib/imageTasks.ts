import { createTask } from '@/tasks/createTask';

export const IMAGE_TASK_TIMEOUT_MS = 60_000;

export const compressImageTask = createTask('compressImage', {
  timeoutMs: IMAGE_TASK_TIMEOUT_MS,
});

export const convertImageTask = createTask('convertImage', {
  timeoutMs: IMAGE_TASK_TIMEOUT_MS,
});

export const editImageTask = createTask('editImage', {
  timeoutMs: IMAGE_TASK_TIMEOUT_MS,
});
