import { editImage, type EditOperations } from './editImage';

export interface EditImageTaskPayload {
  bytes: ArrayBuffer;
  type: string;
  operations: EditOperations;
}

export interface EditImageTaskResult {
  bytes: ArrayBuffer;
  type: string;
  size: number;
}

export async function editImageInWorker(
  payload: EditImageTaskPayload,
): Promise<EditImageTaskResult> {
  const blob = new Blob([payload.bytes], { type: payload.type });
  const result = await editImage({ blob, operations: payload.operations });
  return {
    bytes: await result.arrayBuffer(),
    type: result.type,
    size: result.size,
  };
}
