import { create } from 'zustand';

export interface UnifiedInputState {
  moveX: number; // -1 left, +1 right
  moveZ: number; // -1 backward, +1 forward
  run: boolean;
  jumpRequested: boolean;
  interactRequested: boolean;
  primaryActionRequested: boolean;
  secondaryActionRequested: boolean;
  lookDeltaX: number;
  lookDeltaY: number;

  setAxis: (moveX: number, moveZ: number) => void;
  setRun: (run: boolean) => void;
  triggerJump: () => void;
  triggerInteract: () => void;
  triggerPrimaryAction: () => void;
  triggerSecondaryAction: () => void;
  addLookDelta: (dx: number, dy: number) => void;
  consumeOneShots: () => {
    jump: boolean;
    interact: boolean;
    primary: boolean;
    secondary: boolean;
    lookX: number;
    lookY: number;
  };
  resetAll: () => void;
}

export const useInputStore = create<UnifiedInputState>((set, get) => ({
  moveX: 0,
  moveZ: 0,
  run: false,
  jumpRequested: false,
  interactRequested: false,
  primaryActionRequested: false,
  secondaryActionRequested: false,
  lookDeltaX: 0,
  lookDeltaY: 0,

  setAxis: (moveX, moveZ) => set({ moveX, moveZ }),
  setRun: (run) => set({ run }),
  triggerJump: () => set({ jumpRequested: true }),
  triggerInteract: () => set({ interactRequested: true }),
  triggerPrimaryAction: () => set({ primaryActionRequested: true }),
  triggerSecondaryAction: () => set({ secondaryActionRequested: true }),
  addLookDelta: (dx, dy) =>
    set((s) => ({
      lookDeltaX: s.lookDeltaX + dx,
      lookDeltaY: s.lookDeltaY + dy,
    })),

  consumeOneShots: () => {
    const s = get();
    const snapshot = {
      jump: s.jumpRequested,
      interact: s.interactRequested,
      primary: s.primaryActionRequested,
      secondary: s.secondaryActionRequested,
      lookX: s.lookDeltaX,
      lookY: s.lookDeltaY,
    };
    if (
      snapshot.jump ||
      snapshot.interact ||
      snapshot.primary ||
      snapshot.secondary ||
      snapshot.lookX !== 0 ||
      snapshot.lookY !== 0
    ) {
      set({
        jumpRequested: false,
        interactRequested: false,
        primaryActionRequested: false,
        secondaryActionRequested: false,
        lookDeltaX: 0,
        lookDeltaY: 0,
      });
    }
    return snapshot;
  },

  resetAll: () =>
    set({
      moveX: 0,
      moveZ: 0,
      run: false,
      jumpRequested: false,
      interactRequested: false,
      primaryActionRequested: false,
      secondaryActionRequested: false,
      lookDeltaX: 0,
      lookDeltaY: 0,
    }),
}));
