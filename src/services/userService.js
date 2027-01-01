// Use the app's Firestore database for both private user data and the limited collaborator directory.
import { db } from '../config/firebase';
import { doc, getDoc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';

// Use one stable Firestore document ID for email lookup, including emails with special characters.
const emailLookupId = (email) => encodeURIComponent(email.trim().toLowerCase());

// Keep a small, readable profile separate from the private user document used by account settings.
async function syncPublicProfile(user, overrides = {}) {
    const email = user.email?.trim();
    const profileRef = doc(db, 'public_profiles', user.uid);
    // Read the old profile so a changed email can have its previous lookup removed.
    const currentProfile = await getDoc(profileRef);
    const previousEmail = currentProfile.exists() ? currentProfile.data().email : null;
    const displayName = overrides.displayName ?? user.displayName ?? '';
    const photoURL = overrides.photoURL ?? user.photoURL ?? '';

    // Publish only the identity fields collaborators need; anonymous users keep an empty email.
    await setDoc(profileRef, {
        uid: user.uid,
        displayName: String(displayName).slice(0, 100),
        photoURL: String(photoURL).slice(0, 2048),
        email: email || ''
    });

    // Remove the prior index when an account changes email to avoid stale invitations.
    if (previousEmail && previousEmail.toLowerCase() !== email?.toLowerCase()) {
        await deleteDoc(doc(db, 'user_email_lookup', emailLookupId(previousEmail)));
    }

    // Index only real email accounts; anonymous accounts cannot be invited by email.
    if (email) {
        await setDoc(doc(db, 'user_email_lookup', emailLookupId(email)), {
            uid: user.uid,
            email
        });
    }
}

/**
 * Service to handle user profile and premium status
 */
const userService = {
    /**
     * Initializes or updates a user profile in Firestore
     * @param {Object} user - Firebase user object
     */
    async syncUserProfile(user) {
        if (!user) return;

        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        let overrides = {};

        if (!userSnap.exists()) {
            await setDoc(userRef, {
                displayName: user.displayName || '',
                email: user.email || '',
                photoURL: user.photoURL || '',
                tier: 'free',
                createdAt: new Date().toISOString()
            });
        } else {
            const existing = userSnap.data();
            overrides = {
                displayName: existing.displayName || user.displayName || '',
                photoURL: existing.photoURL || user.photoURL || ''
            };
            await updateDoc(userRef, {
                lastLogin: new Date().toISOString()
            });
        }

        // Refresh the collaborator-visible record without blocking private profile sync if rules are pending.
        try {
            await syncPublicProfile(user, overrides);
        } catch (error) {
            console.warn('Public profile sync skipped:', error?.message || error);
        }
    },

    /**
     * Gets user data from Firestore
     * @param {string} uid - User ID
     * @returns {Promise<Object>} - User data
     */
    async getUserData(uid) {
        const userRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userRef);
        return userSnap.exists() ? userSnap.data() : null;
    },

    /**
     * Creates a new user profile with additional data (role, etc.)
     * @param {Object} user - Firebase user object
     * @param {Object} additionalData - Extra fields (role, institution)
     */
    async createUserProfile(user, additionalData = {}) {
        if (!user) return;
        const displayName = additionalData.name || user.displayName || '';
        const photoURL = user.photoURL || '';
        const userRef = doc(db, 'users', user.uid);
        await setDoc(userRef, {
            displayName,
            email: user.email || '',
            photoURL,
            role: additionalData.role || 'user',
            institution: additionalData.institution || '',
            fieldOfStudy: additionalData.fieldOfStudy || '',
            primaryLanguage: additionalData.primaryLanguage || '',
            tier: 'free',
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString()
        });
        // Create the public profile immediately so the new account can be invited by email.
        try {
            await syncPublicProfile(user, { displayName, photoURL });
        } catch (error) {
            console.warn('Public profile sync skipped:', error?.message || error);
        }
    },

    /**
     * Upgrades a user tier
     * @param {string} uid - User ID
     * @param {string} tier - 'supporter', 'enterprise', etc.
     */
    async upgradeUserTier(uid, tier) {
        const userRef = doc(db, 'users', uid);
        await updateDoc(userRef, {
            tier: tier,
            premiumSince: new Date().toISOString()
        });
    },

    /**
     * Updates arbitrary user profile fields
     * @param {string} uid - User ID
     * @param {Object} data - Fields to update
     */
    async updateUserProfile(uid, data) {
        const userRef = doc(db, 'users', uid);
        await updateDoc(userRef, data);

        // Keep public collaborator display name/avatar in sync when edited on the profile page.
        const publicUpdates = {};
        if (typeof data.displayName === 'string') publicUpdates.displayName = data.displayName.slice(0, 100);
        if (typeof data.photoURL === 'string') publicUpdates.photoURL = data.photoURL.slice(0, 2048);
        if (Object.keys(publicUpdates).length > 0) {
            try {
                const publicRef = doc(db, 'public_profiles', uid);
                const publicSnap = await getDoc(publicRef);
                if (publicSnap.exists()) {
                    await updateDoc(publicRef, publicUpdates);
                }
            } catch (error) {
                console.warn('Public profile update skipped:', error?.message || error);
            }
        }
    },

    /**
     * Gets multiple user profiles by ID
     */
    async getUsersByIds(uids) {
        if (!uids || (Array.isArray(uids) && uids.length === 0)) return [];

        // Read individual public documents (rules allow get, not collection listing) and cap at project max.
        const uniqueIds = [...new Set(uids)].slice(0, 25);
        const profiles = await Promise.all(uniqueIds.map(async (uid) => {
            try {
                const snap = await getDoc(doc(db, 'public_profiles', uid));
                return snap.exists() ? { uid: snap.id, ...snap.data() } : { uid, displayName: 'Member' };
            } catch (error) {
                console.warn('Could not read public profile:', uid, error?.message || error);
                return { uid, displayName: 'Member' };
            }
        }));
        return profiles;
    }
};

export default userService;
