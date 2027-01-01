// Firebase Auth supplies the current UID for friendly owner checks; Firestore stores project data.
import { auth, db } from '../config/firebase';
import {
    collection,
    addDoc,
    query,
    where,
    getDocs,
    serverTimestamp,
    updateDoc,
    doc,
    arrayUnion,
    arrayRemove,
    getDoc
} from 'firebase/firestore';

const projectsRef = collection(db, 'projects');

const projectService = {
    async createProject({ name, description, ownerId }) {
        if (!ownerId) throw new Error('Missing owner');
        const payload = {
            name: name.trim(),
            description: description?.trim() || '',
            ownerId,
            memberIds: [ownerId],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        };
        const docRef = await addDoc(projectsRef, payload);
        return docRef.id;
    },

    async listProjectsForUser(uid) {
        if (!uid) return [];
        const q = query(
            projectsRef,
            where('memberIds', 'array-contains', uid)
        );
        const snap = await getDocs(q);
        const items = snap.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }));
        return items.sort((a, b) => {
            const aTime = a.updatedAt?.toMillis ? a.updatedAt.toMillis() : 0;
            const bTime = b.updatedAt?.toMillis ? b.updatedAt.toMillis() : 0;
            return bTime - aTime;
        });
    },

    async updateProject(projectId, updates) {
        const ref = doc(db, 'projects', projectId);
        await updateDoc(ref, { ...updates, updatedAt: serverTimestamp() });
    },

    /**
     * Adds a member by resolving their signed-in account's email lookup document.
     * The account must have signed in once so its public profile and lookup are synced.
     */
    async addMemberToProjectByEmail(projectId, email) {
        // Normalize input so pasted emails resolve to the same lookup ID.
        const normalizedEmail = email?.trim().toLowerCase();
        if (!normalizedEmail) throw new Error('Email is required');

        // A direct lookup avoids querying private user documents, which Firestore rules protect.
        const lookupRef = doc(db, 'user_email_lookup', encodeURIComponent(normalizedEmail));
        const lookupSnap = await getDoc(lookupRef);
        if (!lookupSnap.exists() || lookupSnap.data().email?.trim().toLowerCase() !== normalizedEmail) {
            throw new Error('User not found. They must sign up for AnyFileForge first.');
        }

        // Validate the resolved UID and project before attempting the rules-protected membership update.
        const { uid: newUserUid } = lookupSnap.data();
        if (!newUserUid) throw new Error('Could not find that user account.');
        const projectRef = doc(db, 'projects', projectId);
        const projectSnap = await getDoc(projectRef);
        if (!projectSnap.exists()) throw new Error('Project not found.');

        const project = projectSnap.data();
        // Give the owner a clear error; Firestore rules independently enforce the same restriction.
        if (auth.currentUser?.uid !== project.ownerId) throw new Error('Only the project owner can manage members.');
        if (project.memberIds?.includes(newUserUid)) throw new Error('That user is already a project member.');
        if ((project.memberIds?.length || 0) >= 25) throw new Error('This project has reached its 25-member limit.');

        // arrayUnion prevents duplicate IDs if two invite attempts race.
        await updateDoc(projectRef, {
            memberIds: arrayUnion(newUserUid),
            updatedAt: serverTimestamp()
        });

        const profileSnap = await getDoc(doc(db, 'public_profiles', newUserUid));
        return profileSnap.data()?.displayName || normalizedEmail;
    },

    async removeMember(projectId, memberUid) {
        // Guard bad input and fetch the project to enforce owner and owner-retention rules in the service layer.
        if (!memberUid) throw new Error('Member is required.');
        const projectRef = doc(db, 'projects', projectId);
        const projectSnap = await getDoc(projectRef);
        if (!projectSnap.exists()) throw new Error('Project not found.');

        const project = projectSnap.data();
        if (auth.currentUser?.uid !== project.ownerId) throw new Error('Only the project owner can manage members.');
        if (memberUid === project.ownerId) throw new Error('The project owner cannot be removed.');
        if (!project.memberIds?.includes(memberUid)) return;

        // arrayRemove updates membership without rewriting the rest of the project document.
        await updateDoc(projectRef, {
            memberIds: arrayRemove(memberUid),
            updatedAt: serverTimestamp()
        });
    }
};

export default projectService;
