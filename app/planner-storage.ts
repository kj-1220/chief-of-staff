type StorageAccess = Pick<Storage, 'getItem' | 'setItem'>;
let disk: StorageAccess | undefined;

export function useDiskStorage(storage: StorageAccess | undefined) {
  disk = storage;
}

export function plannerStorage(): StorageAccess {
  return disk ?? window.localStorage;
}
