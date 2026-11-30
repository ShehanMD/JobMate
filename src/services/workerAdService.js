
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  runTransaction,
} from "firebase/firestore";

import {
  signInAnonymously,
  getIdTokenResult,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";

import {
  auth,
  visitorAuth,
  db,
} from "../firebase/firebase";

const workerAdsCollection = collection(db, "workerAds");

// ======================================
// DATE HELPER
// ======================================

const toDate = (value) => {
  if (!value) return null;

  const date =
    typeof value.toDate === "function"
      ? value.toDate()
      : value instanceof Date
        ? value
        : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

// ======================================
// PUBLIC WORKER DETAILS
// ======================================

// Do not include private information such as
// email, date of birth, gender or full address.

const getPublicWorkerDetails = (profile) => ({
  skill: profile.skill ?? "",
  experienceYears: profile.experienceYears ?? "",
  skills: profile.skills ?? "",
  qualifications: profile.qualifications ?? "",
  workExperience: profile.workExperience ?? "",
  expectedSalary: profile.expectedSalary ?? "",
  availability: profile.availability ?? "",
  verificationStatus: profile.verificationStatus || "Pending",
  verifiedAt: profile.verifiedAt ?? null,
});

// ======================================
// REMAINING DAYS
// ======================================

export const getRemainingDays = (
  approvedAt,
  expiresAt = null
) => {
  const approvalDate = toDate(approvedAt);

  if (!approvalDate) return 0;

  const expiryDate =
    toDate(expiresAt) ||
    new Date(
      approvalDate.getTime() + 7 * 24 * 60 * 60 * 1000
    );

  return Math.max(
    0,
    Math.ceil(
      (expiryDate.getTime() - Date.now()) /
        (24 * 60 * 60 * 1000)
    )
  );
};

// ======================================
// EXPIRY CHECK
// ======================================

export const isWorkerAdExpired = (ad) => {
  if (!ad || ad.status !== "Approved") return false;

  return (
    getRemainingDays(ad.approvedAt, ad.expiresAt) <= 0
  );
};

// ======================================
// SORT ADS
// ======================================

const sortByDate = (ads, field = "submittedAt") => {
  return [...ads].sort((a, b) => {
    const dateA = toDate(a[field])?.getTime() || 0;
    const dateB = toDate(b[field])?.getTime() || 0;

    return dateB - dateA;
  });
};

// ======================================
// WORKER: OWN ADS
// ======================================

export const subscribeToWorkerAds = (
  workerId,
  callback,
  onError
) => {
  const workerQuery = query(
    workerAdsCollection,
    where("workerId", "==", workerId)
  );

  return onSnapshot(
    workerQuery,
    (snapshot) => {
      const ads = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }));

      callback(sortByDate(ads));
    },
    onError
  );
};

// ======================================
// ADMIN: ALL ADS
// ======================================

export const subscribeToAllWorkerAds = (
  callback,
  onError
) => {
  return onSnapshot(
    workerAdsCollection,
    (snapshot) => {
      const ads = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }));

      callback(sortByDate(ads));
    },
    onError
  );
};

// ======================================
// PUBLIC: APPROVED ADS
// ======================================

export const subscribeToApprovedWorkerAds = (
  callback,
  onError
) => {
  const approvedQuery = query(
    workerAdsCollection,
    where("status", "==", "Approved")
  );

  return onSnapshot(
    approvedQuery,
    (snapshot) => {
      const ads = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }));

      callback(sortByDate(ads, "approvedAt"));
    },
    onError
  );
};

// ======================================
// WORKER: CREATE AD
// ======================================

export const createWorkerAd = async (formData) => {
  const currentUser = auth.currentUser;

  if (!currentUser || currentUser.isAnonymous) {
    throw new Error("LOGIN_REQUIRED");
  }

  const userSnapshot = await getDoc(
    doc(db, "users", currentUser.uid)
  );

  if (!userSnapshot.exists()) {
    throw new Error("WORKER_PROFILE_NOT_FOUND");
  }

  const profile = userSnapshot.data();

  if (
    profile.role !== "worker" ||
    profile.status !== "Active"
  ) {
    throw new Error("WORKER_ACCOUNT_NOT_ACTIVE");
  }

  const newAd = {
    workerId: currentUser.uid,

    workerName: String(profile.name || "").trim(),

    workerPhone: String(profile.phone || "").trim(),

    title: String(formData.title || "").trim(),

    skill: String(formData.skill || "").trim(),

    district: String(formData.district || "").trim(),

    rate: String(formData.rate || "").trim(),

    description: String(formData.description || "").trim(),

    // Public-safe professional information.
    workerProfile: getPublicWorkerDetails(profile),

    status: "Pending",
    isVerified: false,

    rejectionReason: "",
    views: 0,

    submittedAt: serverTimestamp(),
    approvedAt: null,
    expiresAt: null,

    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const result = await addDoc(
    workerAdsCollection,
    newAd
  );

  return result.id;
};

// ======================================
// WORKER: EDIT / RESUBMIT
// ======================================

export const updateWorkerAd = async (
  adId,
  formData
) => {
  const currentUser = auth.currentUser;

  if (!currentUser || currentUser.isAnonymous) {
    throw new Error("LOGIN_REQUIRED");
  }

  const adRef = doc(db, "workerAds", adId);

  const adSnapshot = await getDoc(adRef);

  if (
    !adSnapshot.exists() ||
    adSnapshot.data().workerId !== currentUser.uid
  ) {
    throw new Error("ADVERTISEMENT_NOT_FOUND");
  }

  const profileSnapshot = await getDoc(
    doc(db, "users", currentUser.uid)
  );

  if (!profileSnapshot.exists()) {
    throw new Error("WORKER_PROFILE_NOT_FOUND");
  }

  const profile = profileSnapshot.data();

  if (
    profile.role !== "worker" ||
    profile.status !== "Active"
  ) {
    throw new Error("WORKER_ACCOUNT_NOT_ACTIVE");
  }

  await updateDoc(adRef, {
    workerName: String(profile.name || "").trim(),

    workerPhone: String(profile.phone || "").trim(),

    title: String(formData.title || "").trim(),

    skill: String(formData.skill || "").trim(),

    district: String(formData.district || "").trim(),

    rate: String(formData.rate || "").trim(),

    description: String(formData.description || "").trim(),

    workerProfile: getPublicWorkerDetails(profile),

    status: "Pending",
    rejectionReason: "",

    approvedAt: null,
    expiresAt: null,

    submittedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

// ======================================
// WORKER: DELETE AD
// ======================================

export const deleteWorkerAd = async (adId) => {
  const currentUser = auth.currentUser;

  if (!currentUser || currentUser.isAnonymous) {
    throw new Error("LOGIN_REQUIRED");
  }

  const adRef = doc(db, "workerAds", adId);

  const snapshot = await getDoc(adRef);

  if (
    !snapshot.exists() ||
    snapshot.data().workerId !== currentUser.uid
  ) {
    throw new Error("ADVERTISEMENT_NOT_FOUND");
  }

  await deleteDoc(adRef);
};

// ======================================
// ADMIN: APPROVE AD
// ======================================

export const approveWorkerAd = async (
  adId,
  workerId
) => {
  const workerSnapshot = await getDoc(
    doc(db, "users", workerId)
  );

  if (!workerSnapshot.exists()) {
    throw new Error("WORKER_PROFILE_NOT_FOUND");
  }

  const worker = workerSnapshot.data();

  if (
    worker.role !== "worker" ||
    worker.status !== "Active"
  ) {
    throw new Error("WORKER_ACCOUNT_NOT_ACTIVE");
  }

  const adRef = doc(db, "workerAds", adId);

  const adSnapshot = await getDoc(adRef);

  if (
    !adSnapshot.exists() ||
    adSnapshot.data().workerId !== workerId
  ) {
    throw new Error("ADVERTISEMENT_NOT_FOUND");
  }

  const isVerified =
    String(
      worker.verificationStatus || ""
    ).toLowerCase() === "verified";

  const expiryDate = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  );

  await updateDoc(adRef, {
    status: "Approved",

    isVerified,

    // Refresh public professional information.
    workerProfile: getPublicWorkerDetails(worker),

    approvedAt: serverTimestamp(),

    expiresAt: Timestamp.fromDate(expiryDate),

    rejectionReason: "",

    updatedAt: serverTimestamp(),
  });
};

// ======================================
// ADMIN: REJECT AD
// ======================================

export const rejectWorkerAd = async (
  adId,
  reason
) => {
  await updateDoc(
    doc(db, "workerAds", adId),
    {
      status: "Rejected",

      rejectionReason: String(
        reason ||
        "Please review your advertisement and try again."
      ),

      approvedAt: null,
      expiresAt: null,

      updatedAt: serverTimestamp(),
    }
  );
};

// ======================================
// ADMIN: DELETE AD
// ======================================

export const adminDeleteWorkerAd = async (adId) => {
  await deleteDoc(
    doc(db, "workerAds", adId)
  );
};

// ======================================
// ENSURE VIEWER AUTHENTICATION
// ======================================

// Signed-in visitors use their normal Firebase UID.
// Guests receive a persistent anonymous Firebase UID.

// ======================================
// ENSURE VIEWER AUTHENTICATION
// ======================================

// Wait until the main authentication state is restored.
let mainAuthReadyPromise = null;

const waitForMainAuthReady = () => {
  if (!mainAuthReadyPromise) {
    mainAuthReadyPromise = new Promise((resolve, reject) => {
      let unsubscribe = () => {};

      unsubscribe = onAuthStateChanged(
        auth,
        (user) => {
          unsubscribe();
          resolve(user);
        },
        (error) => {
          unsubscribe();
          reject(error);
        }
      );
    });
  }

  return mainAuthReadyPromise;
};

// Normal logged-in users use their actual Firebase UID.
// Guests use a separate persistent anonymous Firebase UID.
const getViewer = async () => {
  await waitForMainAuthReady();

  const mainUser = auth.currentUser;

  // Normal signed-in account
  if (mainUser && !mainUser.isAnonymous) {
    return mainUser;
  }

  // Clean up any old anonymous session created
  // previously on the main authentication instance.
  if (mainUser?.isAnonymous) {
    await signOut(auth);
  }

  // Reuse existing guest account
  if (visitorAuth.currentUser) {
    return visitorAuth.currentUser;
  }

  // Create a new guest account
  const result = await signInAnonymously(visitorAuth);

  return result.user;
};

// ======================================
// RECORD UNIQUE WORKER AD VIEW
// ======================================

export const recordWorkerAdView = async (adId) => {
  if (!adId) {
    throw new Error("ADVERTISEMENT_ID_REQUIRED");
  }

  const viewer = await getViewer();

  // Admin views are not included in public statistics.
  const token = await getIdTokenResult(viewer);

  if (token.claims.admin === true) {
    return {
      counted: false,
      reason: "ADMIN_VIEW",
    };
  }

  const adRef = doc(db, "workerAds", adId);

  // One viewer can have only one view document per ad.
  const viewRef = doc(
    db,
    "workerAds",
    adId,
    "views",
    viewer.uid
  );

  const counted = await runTransaction(
    db,
    async (transaction) => {

      // All reads happen before writes.
      const adSnapshot = await transaction.get(adRef);

      const viewSnapshot = await transaction.get(viewRef);

      if (!adSnapshot.exists()) {
        throw new Error("ADVERTISEMENT_NOT_FOUND");
      }

      const ad = adSnapshot.data();

      // Do not count a worker viewing their own advertisement.
      if (ad.workerId === viewer.uid) {
        return false;
      }

      // Do not count unapproved posts.
      if (ad.status !== "Approved") {
        return false;
      }

      // Existing viewer: no additional view.
      if (viewSnapshot.exists()) {
        return false;
      }

      // Check expiry.
      const expiryDate =
        toDate(ad.expiresAt) ||
        (() => {
          const approvalDate = toDate(ad.approvedAt);

          if (!approvalDate) return null;

          return new Date(
            approvalDate.getTime() +
              7 * 24 * 60 * 60 * 1000
          );
        })();

      if (
        !expiryDate ||
        expiryDate.getTime() <= Date.now()
      ) {
        return false;
      }

      const currentViews = Number(ad.views || 0);

      // Create the unique viewer record.
      transaction.set(viewRef, {
        viewerId: viewer.uid,
        createdAt: serverTimestamp(),
      });

      // Increment the advertisement counter atomically.
      transaction.update(adRef, {
        views: currentViews + 1,
      });

      return true;
    }
  );

  return {
    counted,
    viewerId: viewer.uid,
  };
};
