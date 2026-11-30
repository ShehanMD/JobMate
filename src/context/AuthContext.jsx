import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  FacebookAuthProvider,
  onAuthStateChanged,
  signOut,
  getIdTokenResult,
  getIdToken,
  reload,
  sendEmailVerification,
  deleteUser,
} from "firebase/auth";

import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  updateDoc,
  increment,
  collection,
  writeBatch,
} from "firebase/firestore";

import { auth, db } from "../firebase/firebase";

const AuthContext = createContext(null);


// ======================================
// EMAIL VERIFICATION SETTINGS
// ======================================

const getEmailActionSettings = () => ({
  url: `${window.location.origin}/verify-email`,
  handleCodeInApp: false,
});


// ======================================
// CREATE USER PROFILE
// ======================================

const createUserProfile = async (
  user,
  role,
  name = "",
  phone = "",
  location = ""
) => {
  const userRef = doc(db, "users", user.uid);

  const snapshot = await getDoc(userRef);

  if (!snapshot.exists()) {
    const profile = {
      uid: user.uid,
      name: name || user.displayName || "New User",
      email: user.email || "",
      photoURL: user.photoURL || "",

      role: role === "worker" ? "worker" : "user",

      phone: phone || "",
      location: location || "",

      status: "Active",

      totalLogins: 0,
      lastActive: null,

      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(userRef, profile);
  } else {
    const existingData = snapshot.data();

    const updates = {};

    if (!("phone" in existingData)) {
      updates.phone = phone || "";
    }

    if (!("location" in existingData)) {
      updates.location = location || "";
    }

    if (!("status" in existingData)) {
      updates.status = "Active";
    }

    if (!("totalLogins" in existingData)) {
      updates.totalLogins = 0;
    }

    if (!("lastActive" in existingData)) {
      updates.lastActive = null;
    }

    if (Object.keys(updates).length > 0) {
      updates.updatedAt = serverTimestamp();
      await updateDoc(userRef, updates);
    }
  }

  const updatedSnapshot = await getDoc(userRef);

  return updatedSnapshot.exists()
    ? updatedSnapshot.data()
    : null;
};


// ======================================
// GET ACCOUNT DETAILS
// ======================================

const getAccountDetails = async (user) => {
  const token = await getIdTokenResult(user, true);

  const admin = token.claims.admin === true;

  const userRef = doc(db, "users", user.uid);

  const snapshot = await getDoc(userRef);

  const profile = snapshot.exists()
    ? snapshot.data()
    : null;

  if (admin) {
    return {
      profile,
      isAdmin: true,
    };
  }

  if (!profile) {
    throw new Error("ACCOUNT_PROFILE_NOT_FOUND");
  }

  if (
    String(profile.status || "Active").toLowerCase() === "inactive"
  ) {
    throw new Error("ACCOUNT_INACTIVE");
  }

  return {
    profile,
    isAdmin: false,
  };
};


// ======================================
// RECORD USER LOGIN ACTIVITY
// ======================================

const recordUserLogin = async (user) => {
  try {
    const userRef = doc(db, "users", user.uid);

    const userSnapshot = await getDoc(userRef);

    if (!userSnapshot.exists()) {
      return;
    }

    const batch = writeBatch(db);

    batch.update(userRef, {
      totalLogins: increment(1),
      lastActive: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const activityRef = doc(
      collection(userRef, "activity")
    );

    batch.set(activityRef, {
      action: "Logged into the platform",
      createdAt: serverTimestamp(),
    });

    await batch.commit();

  } catch (error) {
    console.error(
      "Login activity tracking failed:",
      error
    );
  }
};


// ======================================
// DELETE INCOMPLETE ACCOUNT
// ======================================

const deleteCreatedAccount = async (user) => {
  await deleteUser(user);
};


// ======================================
// AUTH PROVIDER
// ======================================

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);

  const [userData, setUserData] = useState(null);

  const [isAdmin, setIsAdmin] = useState(false);

  const [emailVerified, setEmailVerified] = useState(false);

  const [loading, setLoading] = useState(true);

  const authActionInProgress = useRef(false);


  // ======================================
  // CLEAR AUTH STATE
  // ======================================

  const clearAuthState = () => {
    setCurrentUser(null);
    setUserData(null);
    setIsAdmin(false);
    setEmailVerified(false);
  };


  // ======================================
  // EMAIL REGISTRATION
  // ======================================

  const register = async (
    name,
    email,
    password,
    role,
    phone,
    location
  ) => {
    authActionInProgress.current = true;

    let createdUser = null;
    let profileCreated = false;

    try {
      const result = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      createdUser = result.user;

      // Send verification email.
      await sendEmailVerification(
        result.user,
        getEmailActionSettings()
      );

      // Save Firestore account profile.
      const profile = await createUserProfile(
        result.user,
        role,
        name,
        phone,
        location
      );

      if (!profile) {
        throw new Error("PROFILE_CREATION_FAILED");
      }

      profileCreated = true;

      // Keep user signed in temporarily.
      // ProtectedRoute will restrict unverified access.
      setCurrentUser(result.user);
      setUserData(profile);
      setIsAdmin(false);
      setEmailVerified(false);

      return result.user;

    } catch (error) {
      if (
        createdUser &&
        !profileCreated &&
        auth.currentUser?.uid === createdUser.uid
      ) {
        try {
          await deleteCreatedAccount(createdUser);
        } catch (deleteError) {
          console.error(
            "Unable to remove incomplete account:",
            deleteError
          );

          if (auth.currentUser) {
            await signOut(auth);
          }
        }

      } else if (auth.currentUser) {
        await signOut(auth);
      }

      clearAuthState();

      throw error;

    } finally {
      authActionInProgress.current = false;
    }
  };


  // ======================================
  // EMAIL LOGIN
  // ======================================

  const login = async (email, password) => {
    authActionInProgress.current = true;

    try {
      const result = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      await reload(result.user);

      const account = await getAccountDetails(result.user);

      const verified =
        account.isAdmin || result.user.emailVerified;

      // Record login only after verification.
      if (!account.isAdmin && verified) {
        await recordUserLogin(result.user);
      }

      setCurrentUser(result.user);
      setUserData(account.profile);
      setIsAdmin(account.isAdmin);
      setEmailVerified(verified);

      return result.user;

    } catch (error) {
      if (auth.currentUser) {
        await signOut(auth);
      }

      clearAuthState();

      throw error;

    } finally {
      authActionInProgress.current = false;
    }
  };


  // ======================================
  // GOOGLE / FACEBOOK REGISTRATION
  // ======================================

  const socialRegister = async (providerName, role) => {
    let provider;

    if (providerName === "google") {
      provider = new GoogleAuthProvider();
    } else if (providerName === "facebook") {
      provider = new FacebookAuthProvider();
    } else {
      throw new Error("Unsupported registration provider.");
    }

    authActionInProgress.current = true;

    try {
      const result = await signInWithPopup(auth, provider);
      if (!result.user.email) {
        throw new Error("SOCIAL_EMAIL_REQUIRED");
      }

      const userRef = doc(db, "users", result.user.uid);

      const snapshot = await getDoc(userRef);

      if (snapshot.exists()) {
        throw new Error("ACCOUNT_ALREADY_REGISTERED");
      }

      // Send verification email if the social provider
      // has not already verified the email.
      if (result.user.email && !result.user.emailVerified) {
        await sendEmailVerification(
          result.user,
          getEmailActionSettings()
        );
      }

      const profile = await createUserProfile(
        result.user,
        role
      );

      if (!profile) {
        throw new Error("PROFILE_CREATION_FAILED");
      }

      const verified = result.user.emailVerified;

      setCurrentUser(result.user);
      setUserData(profile);
      setIsAdmin(false);
      setEmailVerified(verified);

      return result.user;

    } catch (error) {
      if (auth.currentUser) {
        await signOut(auth);
      }

      clearAuthState();

      throw error;

    } finally {
      authActionInProgress.current = false;
    }
  };


  // ======================================
  // GOOGLE / FACEBOOK LOGIN
  // ======================================

  const socialLogin = async (providerName) => {
    let provider;

    if (providerName === "google") {
      provider = new GoogleAuthProvider();
    } else if (providerName === "facebook") {
      provider = new FacebookAuthProvider();
    } else {
      throw new Error("Unsupported login provider.");
    }

    authActionInProgress.current = true;

    try {
      const result = await signInWithPopup(auth, provider);

      await reload(result.user);

      const account = await getAccountDetails(result.user);

      if (!account.isAdmin && !result.user.email) {
        throw new Error("SOCIAL_EMAIL_REQUIRED");
      }

      const verified =
        account.isAdmin || result.user.emailVerified;

      if (!account.isAdmin && verified) {
        await recordUserLogin(result.user);
      }

      setCurrentUser(result.user);
      setUserData(account.profile);
      setIsAdmin(account.isAdmin);
      setEmailVerified(verified);

      return result.user;

    } catch (error) {
      if (auth.currentUser) {
        await signOut(auth);
      }

      clearAuthState();

      throw error;

    } finally {
      authActionInProgress.current = false;
    }
  };


  // ======================================
  // RESEND VERIFICATION EMAIL
  // ======================================

  const resendVerificationEmail = async () => {
    const user = auth.currentUser;

    if (!user) {
      throw new Error("LOGIN_REQUIRED");
    }

    await reload(user);

    if (user.emailVerified) {
      setEmailVerified(true);
      return false;
    }

    if (!user.email) {
      throw new Error("EMAIL_NOT_AVAILABLE");
    }

    await sendEmailVerification(
      user,
      getEmailActionSettings()
    );

    return true;
  };


  // ======================================
  // CHECK EMAIL VERIFICATION
  // ======================================

  const refreshEmailVerification = async () => {
    const user = auth.currentUser;

    if (!user) {
      throw new Error("LOGIN_REQUIRED");
    }

    // Get the latest verification status from Firebase.
    await reload(user);

    // Refresh token claims for Firestore security rules.
    await getIdToken(user, true);

    const verified = user.emailVerified;

    setEmailVerified(verified);

    if (verified) {
      const account = await getAccountDetails(user);

      setCurrentUser(user);
      setUserData(account.profile);
      setIsAdmin(account.isAdmin);
    }

    return verified;
  };


  // ======================================
  // LOGOUT
  // ======================================

  const logout = async () => {
    authActionInProgress.current = true;

    try {
      await signOut(auth);
      clearAuthState();

    } finally {
      authActionInProgress.current = false;
    }
  };


  // ======================================
  // AUTHENTICATION STATE LISTENER
  // ======================================

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (user) => {
        if (authActionInProgress.current) {
          setLoading(false);
          return;
        }

        try {
          if (!user || user.isAnonymous) {
            clearAuthState();
            return;
          }

          // Refresh latest Firebase account information.
          await reload(user);

          const account = await getAccountDetails(user);

          const verified =
            account.isAdmin ||
            user.emailVerified ||
            !user.email;

          setCurrentUser(user);
          setUserData(account.profile);
          setIsAdmin(account.isAdmin);
          setEmailVerified(verified);

        } catch (error) {
          console.error(
            "Authentication state check failed:",
            error
          );

          authActionInProgress.current = true;

          try {
            if (auth.currentUser) {
              await signOut(auth);
            }
          } finally {
            authActionInProgress.current = false;
          }

          clearAuthState();

        } finally {
          setLoading(false);
        }
      }
    );

    return unsubscribe;
  }, []);


  // ======================================
  // CONTEXT VALUES
  // ======================================

const value = {
  currentUser,
  userData,
  isAdmin,
  loading,

  emailVerified,

  register,
  login,
  socialRegister,
  socialLogin,
  logout,

  resendVerificationEmail,
  refreshEmailVerification,
};

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}


// ======================================
// CUSTOM AUTH HOOK
// ======================================

export function useAuth() {
  return useContext(AuthContext);
}