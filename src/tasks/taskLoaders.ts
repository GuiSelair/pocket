import type {
  CompressImageTaskPayload,
  CompressImageTaskResult,
} from '@/features/image/lib/compressImageTask';
import type {
  EditImageTaskPayload,
  EditImageTaskResult,
} from '@/features/image/lib/editImageTask';

interface Task<Payload, Result> {
  payload: Payload;
  result: Result;
}

export interface TaskMap {
  smokeDouble: Task<number, number>;
  compressImage: Task<CompressImageTaskPayload, CompressImageTaskResult>;
  editImage: Task<EditImageTaskPayload, EditImageTaskResult>;
}

export type TaskName = keyof TaskMap;
export type TaskPayload<Name extends TaskName> = TaskMap[Name]['payload'];
export type TaskResult<Name extends TaskName> = TaskMap[Name]['result'];

type TaskHandler<Name extends TaskName> = (
  payload: TaskPayload<Name>,
) => TaskResult<Name> | Promise<TaskResult<Name>>;

/**
 * Each task module is imported the first time that task runs. WASM modules
 * stay inside that import, so they instantiate in the worker.
 */
export const taskLoaders: {
  [Name in TaskName]: () => Promise<TaskHandler<Name>>;
} = {
  smokeDouble: () =>
    import('@/features/smoke/lib/smokeDouble').then(
      (module) => module.smokeDouble,
    ),
  compressImage: () =>
    import('@/features/image/lib/compressImageTask').then(
      (module) => module.compressImageInWorker,
    ),
  editImage: () =>
    import('@/features/image/lib/editImageTask').then(
      (module) => module.editImageInWorker,
    ),
};
