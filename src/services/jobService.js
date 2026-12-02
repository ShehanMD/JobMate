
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
// SRI LANKA DATE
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
    Boolean(job.deadline) &&
    job.deadline < getTodayColomboDate()
  );
};

// ========================================
// GET DISPLAY STATUS
// ========================================

export const getJobDisplayStatus = (job) => {
  if (job.status === "Active" && isJobExpired(job)) {
    return "Expired";
  }

  return job.status || "Draft";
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
    title: formData.title.trim(),
    company: formData.company.trim(),
    location: formData.location,
    type: formData.type,
    salary: formData.salary.trim(),
    category: formData.category,
    description: formData.description.trim(),
    requirements: formData.requirements.trim(),
    deadline: formData.deadline || null,

    // Cloudinary image URL
    imageUrl: formData.imageUrl || "",

    status,

    createdBy: auth.currentUser?.uid || null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(jobsCollection, newJob);

  return docRef.id;
};

// ========================================
// UPDATE JOB
// ========================================

export const updateJob = async (jobId, updatedData) => {
  const jobRef = doc(db, "jobs", jobId);

  await updateDoc(jobRef, {
    ...updatedData,
    updatedAt: serverTimestamp(),
  });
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
// PUBLIC WEBSITE: SUBSCRIBE TO ACTIVE JOBS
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
// SUBSCRIBE TO SINGLE JOB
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
