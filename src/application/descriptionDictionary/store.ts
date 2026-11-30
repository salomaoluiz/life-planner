import { DescriptionDictionaryEntity } from "@domain/entities/financial/DescriptionDictionaryEntity";

type Listener = () => void;

// Spec 129: the dictionary in memory, read synchronously by the transaction modal (the UI never waits for the network).
let current: DescriptionDictionaryEntity | undefined;
let currentUserId: string | undefined;
const listeners = new Set<Listener>();

function notify() {
  listeners.forEach((listener) => listener());
}

const descriptionDictionaryStore = {
  clear() {
    current = undefined;
    currentUserId = undefined;
    notify();
  },
  get: () => current,
  getUserId: () => currentUserId,
  set(dictionary: DescriptionDictionaryEntity | undefined, userId?: string) {
    current = dictionary;
    currentUserId = userId ?? currentUserId;
    notify();
  },
  subscribe(listener: Listener) {
    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  },
};

export default descriptionDictionaryStore;
