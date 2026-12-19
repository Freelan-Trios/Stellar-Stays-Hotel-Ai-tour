import { create } from 'zustand';

interface SceneControl { roomYaw: number; setRoomYaw(rad: number): void; tourActive: boolean; setTourActive(b: boolean): void }
export const useSceneControl = create<SceneControl>((set) => ({
  roomYaw: 0,
  setRoomYaw: (roomYaw) => set({ roomYaw }),
  tourActive: false,
  setTourActive: (tourActive) => set({ tourActive }),
}));
