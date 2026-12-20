
import {
  useState,
  useEffect,
  useRef,
  useCallback,
} from 'react';

import type {
  Todo,
  LoadStatus,
  SaveStatus,
} from '../types/todo.types';

import type {
  TodoRepository,
} from '../repositories/todo.repository';

interface PersistenceOptions {
  todos: Todo[];
  repository: TodoRepository;
  onHydrate: (todos: Todo[]) => void;
}

interface SaveResult {
  snapshot: Todo[];
  attempt: number;
  status: 'saved' | 'error';
}

export function useTodoPersistence({
  todos,
  repository,
  onHydrate,
}: PersistenceOptions) {
  const [loadStatus, setLoadStatus] =
    useState<LoadStatus>('loading');

  const [loadAttempt, setLoadAttempt] =
    useState(0);

  const [saveAttempt, setSaveAttempt] =
    useState(0);

  const [saveResult, setSaveResult] =
    useState<SaveResult | null>(null);

  const persistedSnapshotRef =
    useRef<Todo[] | null>(null);

  // HYDRATION
  useEffect(() => {
    let active = true;

    const hydrate = async () => {
      try {
        const savedTodos =
          await repository.load();

        if (!active) return;

        persistedSnapshotRef.current =
          savedTodos;

        onHydrate(savedTodos);

        setSaveResult({
          snapshot: savedTodos,
          attempt: 0,
          status: 'saved',
        });

        setLoadStatus('ready');
      } catch (error) {
        if (!active) return;

        console.error(
          'Failed to hydrate todos:',
          error
        );

        setLoadStatus('error');
      }
    };

    void hydrate();

    return () => {
      active = false;
    };
  }, [
    repository,
    onHydrate,
    loadAttempt,
  ]);

  // PERSISTENCE
  useEffect(() => {
    if (loadStatus !== 'ready') return;

    if (persistedSnapshotRef.current === todos) {
      return;
    }

    let active = true;

    const persist = async () => {
      try {
        await repository.save(todos);

        if (!active) return;

        persistedSnapshotRef.current =
          todos;

        setSaveResult({
          snapshot: todos,
          attempt: saveAttempt,
          status: 'saved',
        });
      } catch (error) {
        if (!active) return;

        console.error(
          'Failed to save todos:',
          error
        );

        setSaveResult({
          snapshot: todos,
          attempt: saveAttempt,
          status: 'error',
        });
      }
    };

    void persist();

    return () => {
      active = false;
    };
  }, [
    todos,
    repository,
    loadStatus,
    saveAttempt,
  ]);

  // RETRY HYDRATION
  const retryLoad = useCallback(() => {
    if (loadStatus !== 'error') return;

    setLoadStatus('loading');

    setLoadAttempt(prev => prev + 1);
  }, [loadStatus]);

  // RETRY SAVE
  const retrySave = useCallback(() => {
    setSaveAttempt(prev => prev + 1);
  }, []);

  // DERIVED SAVE STATUS
  const saveStatus: SaveStatus =
    loadStatus !== 'ready'
      ? 'idle'
      : saveResult?.snapshot === todos &&
        saveResult.attempt === saveAttempt
      ? saveResult.status
      : 'saving';

  return {
    loadStatus,
    saveStatus,
    retryLoad,
    retrySave,
  };
}
