import type {
  CompressImageTaskPayload,
  CompressImageTaskResult,
} from '@/features/image/lib/compressImageTask';
import type {
  ConvertImageTaskPayload,
  ConvertImageTaskResult,
} from '@/features/image/lib/convertImageTask';

interface Task<Payload, Result> {
  payload: Payload;
  result: Result;
}

export interface TaskMap {
  smokeDouble: Task<number, number>;
  compressImage: Task<CompressImageTaskPayload, CompressImageTaskResult>;
  convertImage: Task<ConvertImageTaskPayload, ConvertImageTaskResult>;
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
  convertImage: () =>
    import('@/features/image/lib/convertImageTask').then(
      (module) => module.convertImageInWorker,
    ),
};
