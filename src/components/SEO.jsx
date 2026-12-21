
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE_URL = "https://pattajobs.lk";

const seoData = {
  "/": {
    title: "PattaJobs | Jobs & Skilled Workers in Sri Lanka",
    description:
      "Find the latest job vacancies in Sri Lanka and connect with skilled workers. Explore career opportunities and skilled services with PattaJobs.",
    index: true,
  },

  "/jobs": {
    title: "Latest Job Vacancies in Sri Lanka | PattaJobs",
    description:
      "Explore the latest job vacancies in Sri Lanka. Discover career opportunities across different industries with PattaJobs.",
    index: true,
  },

  "/workers": {
    title: "Find Skilled Workers in Sri Lanka | PattaJobs",
    description:
      "Find skilled workers in Sri Lanka, including electricians, plumbers, carpenters and other service professionals.",
    index: true,
  },

  "/categories": {
    title: "Job Categories in Sri Lanka | PattaJobs",
    description:
      "Explore different job categories and discover career opportunities in Sri Lanka with PattaJobs.",
    index: true,
  },

  "/about": {
    title: "About PattaJobs | Sri Lankan Job Platform",
    description:
      "Learn about PattaJobs, a platform connecting job seekers, employers and skilled workers across Sri Lanka.",
    index: true,
  },

  "/privacy": {
    title: "Privacy Policy | PattaJobs",
    description:
      "Read the PattaJobs Privacy Policy and learn how information is handled when using our platform.",
    index: true,
  },

  "/terms": {
    title: "Terms & Conditions | PattaJobs",
    description:
      "Read the terms and conditions for using the PattaJobs platform.",
    index: true,
  },

  "/login": {
    title: "Login | PattaJobs",
    description: "Log in to your PattaJobs account.",
    index: false,
  },

  "/register": {
    title: "Create an Account | PattaJobs",
    description: "Create your PattaJobs account.",
    index: false,
  },

  "/verify-email": {
    title: "Email Verification | PattaJobs",
    description: "Verify your PattaJobs account email address.",
    index: false,
  },
};

function updateMeta(name, content, attribute = "name") {
  let element = document.head.querySelector(
    `meta[${attribute}="${name}"]`
  );

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, name);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function setCanonical(url) {
  const existing = document.head.querySelectorAll('link[rel="canonical"]');
  existing.forEach((el, index) => {
    if (index > 0) el.remove();
  });

  let canonical = existing[0];
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    document.head.appendChild(canonical);
  }

  canonical.setAttribute("href", url);
}

function SEO() {
  const location = useLocation();

  useEffect(() => {
    const pathname = location.pathname.replace(/\/+$/, "") || "/";
    const page = seoData[pathname];

    const isAdminPage = pathname.startsWith("/admin");
    const isDashboardPage =
      pathname === "/dashboard" ||
      pathname === "/worker-dashboard" ||
      pathname === "/profile" ||
      pathname === "/owner-control";

// Individual public job pages (/jobs/:id)
  const isPublicJobDetails = /^\/jobs\/[^/]+$/.test(pathname);

  const canonicalUrl = `${SITE_URL}${pathname === "/" ? "/" : pathname}`;

    if (isPublicJobDetails) {
      updateMeta("robots", "index, follow");
      setCanonical(canonicalUrl);
      updateMeta("og:url", canonicalUrl, "property");
      return;
    }

    const shouldIndex =
      page?.index === true && !isAdminPage && !isDashboardPage;

    const title =
      page?.title || "PattaJobs | Jobs & Skilled Workers in Sri Lanka";

    const description =
      page?.description ||
      "Find job opportunities and connect with skilled workers across Sri Lanka with PattaJobs.";

    // Page title
    document.title = title;

    // Basic SEO
    updateMeta("description", description);
    updateMeta(
      "robots",
      shouldIndex ? "index, follow" : "noindex, nofollow"
    );

    // Canonical URL
    setCanonical(canonicalUrl);

    // Open Graph
    updateMeta("og:type", "website", "property");
    updateMeta("og:site_name", "PattaJobs", "property");
    updateMeta("og:title", title, "property");
    updateMeta("og:description", description, "property");
    updateMeta("og:url", canonicalUrl, "property");

    // Twitter
    updateMeta("twitter:card", "summary_large_image");
    updateMeta("twitter:title", title);
    updateMeta("twitter:description", description);
  }, [location.pathname]);

  return null;
}

export default SEO;
