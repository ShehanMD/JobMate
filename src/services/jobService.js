
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";

import { auth, db } from "../firebase/firebase";

const jobsCollection = collection(db, "jobs");

// ========================================
// NORMALIZE JOB KEYWORDS
// ========================================

const normalizeKeywords = (keywords) => {
  const items = Array.isArray(keywords)
    ? keywords
    : String(keywords || "").split(",");

  return [
    ...new Set(
      items
        .map((item) => String(item || "").trim())
        .filter(Boolean)
        .slice(0, 10)
    ),
  ];
};

// ========================================
// SRI LANKA DATE
// YYYY-MM-DD FORMAT
// ========================================

export const getTodayColomboDate = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}`;
};

// ========================================
// CHECK JOB EXPIRY
// ========================================

export const isJobExpired = (job) => {
  return (
    Boolean(job?.deadline) &&
    job.deadline < getTodayColomboDate()
  );
};

// ========================================
// GET DISPLAY STATUS
// ========================================

export const getJobDisplayStatus = (job) => {
  if (
    job?.status === "Active" &&
    isJobExpired(job)
  ) {
    return "Expired";
  }

  return job?.status || "Draft";
};

// ========================================
// SORT JOBS
// ========================================

const sortJobs = (jobs) => {
  return [...jobs].sort((a, b) => {
    const dateA = a.createdAt?.toMillis
      ? a.createdAt.toMillis()
      : new Date(a.createdAt || 0).getTime();

    const dateB = b.createdAt?.toMillis
      ? b.createdAt.toMillis()
      : new Date(b.createdAt || 0).getTime();

    return dateB - dateA;
  });
};

// ========================================
// CREATE JOB
// ========================================

export const createJob = async (formData, status) => {
  const newJob = {
    // BASIC JOB DETAILS

    title: String(formData.title || "").trim(),

    company: String(formData.company || "").trim(),

    location: String(formData.location || "").trim(),

    type: String(formData.type || "").trim(),

    salary: String(formData.salary || "").trim(),

    category: String(formData.category || "").trim(),

    description: String(formData.description || "").trim(),

    requirements: String(formData.requirements || "").trim(),

    deadline: formData.deadline || null,

    // ====================================
    // JOB IMAGE
    // ====================================

    imageUrl: String(formData.imageUrl || "").trim(),

    // ====================================
    // SEO INFORMATION
    // ====================================

    keywords: normalizeKeywords(formData.keywords),

    seoTitle: String(formData.seoTitle || "").trim(),

    seoDescription: String(formData.seoDescription || "").trim(),

    // ====================================
    // APPLICATION DETAILS
    // ====================================

    applicationType: String(
      formData.applicationType || ""
    ).trim(),

    applicationLink: String(
      formData.applicationLink || ""
    ).trim(),

    // ====================================
    // JOB STATUS
    // ====================================

    status,

    // ====================================
    // ADMIN INFORMATION
    // ====================================

    createdBy: auth.currentUser?.uid || null,

    // ====================================
    // TIMESTAMPS
    // ====================================

    createdAt: serverTimestamp(),

    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(jobsCollection, newJob);

  return docRef.id;
};

// ========================================
// UPDATE EXISTING JOB
// ========================================

export const updateJob = async (jobId, updatedData) => {
  const jobRef = doc(db, "jobs", jobId);

  const updates = {
    ...updatedData,
    updatedAt: serverTimestamp(),
  };

  // Normalize keywords if supplied.
  if ("keywords" in updatedData) {
    updates.keywords = normalizeKeywords(
      updatedData.keywords
    );
  }

  // Clean SEO title.
  if ("seoTitle" in updatedData) {
    updates.seoTitle = String(
      updatedData.seoTitle || ""
    ).trim();
  }

  // Clean SEO description.
  if ("seoDescription" in updatedData) {
    updates.seoDescription = String(
      updatedData.seoDescription || ""
    ).trim();
  }

  // Clean image URL.
  if ("imageUrl" in updatedData) {
    updates.imageUrl = String(
      updatedData.imageUrl || ""
    ).trim();
  }

  // Clean application type.
  if ("applicationType" in updatedData) {
    updates.applicationType = String(
      updatedData.applicationType || ""
    ).trim();
  }

  // Clean application link.
  if ("applicationLink" in updatedData) {
    updates.applicationLink = String(
      updatedData.applicationLink || ""
    ).trim();
  }

  await updateDoc(jobRef, updates);
};

// ========================================
// DELETE JOB
// ========================================

export const deleteJob = async (jobId) => {
  const jobRef = doc(db, "jobs", jobId);

  await deleteDoc(jobRef);
};

// ========================================
// ADMIN: SUBSCRIBE TO ALL JOBS
// ========================================

export const subscribeToAllJobs = (callback, onError) => {
  return onSnapshot(
    jobsCollection,

    (snapshot) => {
      const jobs = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }));

      callback(sortJobs(jobs));
    },

    onError
  );
};

// ========================================
// PUBLIC: SUBSCRIBE TO ACTIVE JOBS
// ========================================

export const subscribeToPublicJobs = (callback, onError) => {
  const activeJobsQuery = query(
    jobsCollection,
    where("status", "==", "Active")
  );

  return onSnapshot(
    activeJobsQuery,

    (snapshot) => {
      const jobs = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }));

      callback(sortJobs(jobs));
    },

    onError
  );
};

// ========================================
// SUBSCRIBE TO A SINGLE JOB
// ========================================

export const subscribeToJob = (jobId, callback, onError) => {
  return onSnapshot(
    doc(db, "jobs", jobId),

    (snapshot) => {
      callback(
        snapshot.exists()
          ? {
              id: snapshot.id,
              ...snapshot.data(),
            }
          : null
      );
    },

    onError
  );
};
