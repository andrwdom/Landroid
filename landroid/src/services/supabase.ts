// PURE DUMMY SERVICE - NO EXTERNAL SDKS
// This file is simplified to fix the "import.meta" error on web

export interface Profile {
    id: string;
    firebase_uid: string;
    role: 'land_consultant' | 'landowner';
    display_name: string | null;
    phone_number: string | null;
    created_at: string;
}

export const supabase = {}; // Dummy object

export async function getProfileByFirebaseUid(
    firebaseUid: string,
): Promise<Profile | null> {
    console.log('Dummy getProfileByFirebaseUid called for:', firebaseUid);
    return null;
}

export async function createProfile(
    payload: Omit<Profile, 'id' | 'created_at'>,
): Promise<Profile> {
    console.log('Dummy createProfile called with:', payload);
    return {
        id: 'dummy_id',
        created_at: new Date().toISOString(),
        ...payload,
    } as Profile;
}

export async function updateProfileRole(
    firebaseUid: string,
    role: 'land_consultant' | 'landowner',
): Promise<void> {
    console.log('Dummy updateProfileRole called for:', firebaseUid, role);
}
