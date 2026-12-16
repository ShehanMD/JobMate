
import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

import serviceAccount from "../private/serviceAccountKey.json" with { type: "json" };

initializeApp({
  credential: cert(serviceAccount),
});

async function setAdmin() {
  try {
    const uid = process.argv[2];

    if (!uid) {
      throw new Error("Please provide a Firebase UID.");
    }

    const user = await getAuth().getUser(uid);

    // Preserve existing custom claims
    const existingClaims = user.customClaims || {};

    await getAuth().setCustomUserClaims(user.uid, {
      ...existingClaims,
      admin: true,
    });

    console.log("================================");
    console.log("Admin access assigned successfully!");
    console.log("UID:", user.uid);
    console.log("Email:", user.email || "No email");
    console.log("Name:", user.displayName || "No name");
    console.log("================================");

  } catch (error) {
    console.error("Error:", error.message);
    process.exitCode = 1;
  }
}

setAdmin();
