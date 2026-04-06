import { create } from 'zustand';
export type UserRole = 'land_consultant' | 'landowner' | null;

export interface ActiveParcel {
    id: string;
    name: string;
    geojson: GeoJSON.Feature;
    centroid: [number, number]; // [lng, lat]
}

export interface SoilData {
    ph: number;
    organicCarbon: number;
    clay: number;
}

export interface DummyUser {
    uid: string;
    email: string;
    name?: string;
}

export interface AppState {
    // Auth
    firebaseUser: DummyUser | null;
    userRole: UserRole;
    isAuthLoading: boolean;

    // Parcel
    activeParcel: ActiveParcel | null;

    // Soil
    soilData: SoilData | null;
    isSoilLoading: boolean;

    // Actions
    setFirebaseUser: (user: DummyUser | null) => void;
    setUserRole: (role: UserRole) => void;
    setAuthLoading: (loading: boolean) => void;
    setActiveParcel: (parcel: ActiveParcel | null) => void;
    setSoilData: (data: SoilData | null) => void;
    setSoilLoading: (loading: boolean) => void;
    clearAuth: () => void;
}

const useAppStore = create<AppState>((set) => ({
    // Initial state
    firebaseUser: null,
    userRole: null,
    isAuthLoading: true,
    activeParcel: null,
    soilData: null,
    isSoilLoading: false,

    // Actions
    setFirebaseUser: (user) => set({ firebaseUser: user }),
    setUserRole: (role) => set({ userRole: role }),
    setAuthLoading: (loading) => set({ isAuthLoading: loading }),
    setActiveParcel: (parcel) => set({ activeParcel: parcel }),
    setSoilData: (data) => set({ soilData: data }),
    setSoilLoading: (loading) => set({ isSoilLoading: loading }),
    clearAuth: () =>
        set({
            firebaseUser: null,
            userRole: null,
            activeParcel: null,
            soilData: null,
        }),
}));

export default useAppStore;
