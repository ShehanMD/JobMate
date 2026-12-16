
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ImagePlus,
  X,
  UploadCloud,
} from "lucide-react";

import "./CreateJob.css";
import DistrictDropdown from "../../components/common/DistrictDropdown";

import {
  createJob,
  getTodayColomboDate,
} from "../../services/jobService";

import {
  uploadJobImage,
  validateJobImage,
} from "../../services/cloudinaryService";

// ========================================
// JOB CATEGORIES
// ========================================

const JOB_CATEGORIES = [
  "IT-Sware/DB/QA/Web/Graphics/GIS",
  "IT-HWare/Networks/Systems",
  "Accounting/Auditing/Finance",
  "Banking & Finance/Insurance",
  "Sales/Marketing/Merchandising",
  "HR/Training",
  "Corporate Management/Analysts",
  "Office Admin/Secretary/Receptionist",
  "Civil Eng/Interior Design/Architecture",
  "IT-Telecoms",
  "Customer Relations/Public Relations",
  "Logistics/Warehouse/Transport",
  "Eng-Mech/Auto/Elec",
  "Manufacturing/Operations",
  "Media/Advert/Communication",
  "Hotel/Restaurant/Hospitality",
  "Travel/Tourism",
  "Sports/Fitness/Recreation",
  "Medical/Nursing/Healthcare",
  "Legal/Law",
  "Supervision/Quality Control",
  "Apparel/Clothing",
  "Ticketing/Airline/Marine",
  "Education",
  "R&D/Science/Research",
  "Agriculture/Dairy/Environment",
  "Security",
  "Fashion/Design/Beauty",
  "International Development",
  "KPO/BPO",
  "Imports/Exports",
];

// ========================================
// JOB TYPES
// ========================================

const JOB_TYPES = [
  "Full-time",
  "Part-time",
  "Internship",
  "Contract",
  "Freelance",
];

// ========================================
// CREATE JOB
// ========================================

function CreateJob() {
  const navigate = useNavigate();
  const imageInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: "",
    company: "",
    location: "",
    type: "",
    salary: "",
    category: "",
    description: "",
    requirements: "",
    deadline: "",
    keywords: "",
    seoTitle: "",
    seoDescription: "",
  });

  const [jobImage, setJobImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // ========================================
  // CLEANUP IMAGE PREVIEW URL
  // ========================================

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // ========================================
  // HANDLE FORM INPUTS
  // ========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setMessage("");
  };

  // ========================================
  // HANDLE IMAGE SELECTION
  // ========================================

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    setMessage("");

    if (!file) return;

    const validationError = validateJobImage(file);

    if (validationError) {
      setJobImage(null);
      setImagePreview("");

      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }

      setMessage(validationError);
      return;
    }

    setJobImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // ========================================
  // REMOVE SELECTED IMAGE
  // ========================================

  const handleRemoveImage = () => {
    setJobImage(null);
    setImagePreview("");

    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }

    setMessage("");
  };

  // ========================================
  // VALIDATE FORM
  // ========================================

  const validateForm = (status) => {
    if (status === "Active") {
      const requiredFields = [
        formData.title,
        formData.company,
        formData.location,
        formData.type,
        formData.salary,
        formData.category,
        formData.description,
      ];

      if (requiredFields.some((field) => !String(field || "").trim())) {
        setMessage(
          "Please fill in all required fields before publishing."
        );

        return false;
      }
    }

    if (
      formData.deadline &&
      formData.deadline < getTodayColomboDate()
    ) {
      setMessage("Please select a valid future deadline.");
      return false;
    }

    return true;
  };

  // ========================================
  // SAVE JOB
  // ========================================

  const handleSaveJob = async (status) => {
    if (saving) return;

    setMessage("");

    if (!validateForm(status)) return;

    try {
      setSaving(true);

      let imageUrl = "";

      // Upload selected image to Cloudinary.
      if (jobImage) {
        setUploadingImage(true);

        imageUrl = await uploadJobImage(jobImage);

        if (!imageUrl || typeof imageUrl !== "string") {
          throw new Error("Image upload failed. Please try again.");
        }

        setUploadingImage(false);
      }

      // Save job details and image URL to Firestore.
      await createJob(
        {
          ...formData,
          imageUrl,
        },
        status
      );

      alert(
        status === "Draft"
          ? "Job saved as draft successfully!"
          : "Job published successfully!"
      );

      navigate("/admin/jobs");

    } catch (error) {
      console.error("Unable to save job:", error);

      setMessage(
        error?.message ||
        "Unable to save the job. Please try again."
      );

    } finally {
      setSaving(false);
      setUploadingImage(false);
    }
  };

  // ========================================
  // CANCEL
  // ========================================

  const handleCancel = () => {
    if (saving) return;

    navigate("/admin/jobs");
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="create-job-page">

      <div className="create-job-header">
        <h1>Create New Job</h1>
        <p>Add a new job vacancy to PattaJobs.</p>
      </div>

      <div className="create-job-card">

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSaveJob("Active");
          }}
        >

          <div className="create-job-grid">

            {/* JOB TITLE */}

            <div className="create-job-field">
              <label htmlFor="jobTitle">Job Title *</label>

              <input
                id="jobTitle"
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter job title"
                required
                disabled={saving}
              />
            </div>

            {/* COMPANY NAME */}

            <div className="create-job-field">
              <label htmlFor="company">Company Name *</label>

              <input
                id="company"
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                placeholder="Enter company name"
                required
                disabled={saving}
              />
            </div>

            {/* LOCATION */}

            <div className="create-job-field">
              <label>Location *</label>

              <DistrictDropdown
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
                placeholder="Select District"
              />
            </div>

            {/* JOB TYPE */}

            <div className="create-job-field">
              <label htmlFor="jobType">Job Type *</label>

              <select
                id="jobType"
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
                disabled={saving}
              >
                <option value="">Select job type</option>

                {JOB_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            {/* SALARY */}

            <div className="create-job-field">
              <label htmlFor="salary">Salary *</label>

              <input
                id="salary"
                type="text"
                name="salary"
                value={formData.salary}
                onChange={handleChange}
                placeholder="Enter salary range"
                required
                disabled={saving}
              />
            </div>

            {/* CATEGORY */}

            <div className="create-job-field">
              <label htmlFor="category">Category *</label>

              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                disabled={saving}
              >
                <option value="">Select category</option>

                {JOB_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* JOB DESCRIPTION */}

            <div className="create-job-field full-width">
              <label htmlFor="description">
                Job Description *
              </label>

              <textarea
                id="description"
                rows="5"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the job role..."
                required
                disabled={saving}
              />
            </div>

            {/* REQUIREMENTS */}

            <div className="create-job-field full-width">
              <label htmlFor="requirements">
                Requirements
              </label>

              <textarea
                id="requirements"
                rows="5"
                name="requirements"
                value={formData.requirements}
                onChange={handleChange}
                placeholder="Enter job requirements..."
                disabled={saving}
              />
            </div>

            {/* ======================================
    SEO SETTINGS
====================================== */}

            <div className="create-job-field full-width seo-settings">

              <div className="seo-heading">
                <h3>SEO Settings</h3>
                <p>
                  Help job seekers discover this vacancy through Google.
                </p>
              </div>

              <label htmlFor="keywords">
                SEO Keywords
              </label>

              <textarea
                id="keywords"
                name="keywords"
                rows="3"
                value={formData.keywords}
                onChange={handleChange}
                placeholder="Kitchen Helper, Hotel Jobs, Matale Jobs, Hospitality Jobs in Sri Lanka"
                disabled={saving}
              />

              <small>
                Enter relevant keywords separated by commas.
              </small>


              <label htmlFor="seoTitle">
                SEO Page Title
              </label>

              <input
                id="seoTitle"
                type="text"
                name="seoTitle"
                maxLength={70}
                value={formData.seoTitle}
                onChange={handleChange}
                placeholder="Kitchen Helper Jobs in Matale | PattaJobs"
                disabled={saving}
              />


              <label htmlFor="seoDescription">
                SEO Description
              </label>

              <textarea
                id="seoDescription"
                name="seoDescription"
                rows="3"
                maxLength={160}
                value={formData.seoDescription}
                onChange={handleChange}
                placeholder="Write a short description of this job for search results..."
                disabled={saving}
              />

              <small>
                Write a clear description that explains the job opportunity.
              </small>

            </div>

            {/* JOB DETAILS IMAGE */}

            <div className="create-job-field full-width">

              <label>Job Details Image (Optional)</label>

              <div className="job-image-upload-box">

                {!imagePreview ? (

                  <label
                    className="job-image-upload-label"
                    htmlFor="jobDetailsImage"
                  >
                    <ImagePlus size={38} />

                    <strong>Upload Job Image</strong>

                    <span>
                      Click here to select an image
                    </span>

                    <small>
                      JPG, PNG or WEBP · Maximum 5MB
                    </small>

                    <input
                      ref={imageInputRef}
                      id="jobDetailsImage"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageChange}
                      disabled={saving}
                      hidden
                    />
                  </label>

                ) : (

                  <div className="job-image-preview">

                    <img
                      src={imagePreview}
                      alt="Selected job details preview"
                    />

                    <button
                      type="button"
                      className="job-image-remove"
                      onClick={handleRemoveImage}
                      disabled={saving}
                      aria-label="Remove selected image"
                    >
                      <X size={19} />
                    </button>

                    <div className="job-image-preview-info">
                      <ImagePlus size={17} />

                      <span>{jobImage?.name}</span>
                    </div>

                  </div>

                )}

              </div>

              <p className="job-image-help">
                This image will appear in the job details page.
              </p>

            </div>

            {/* APPLICATION DEADLINE */}

            <div className="create-job-field">
              <label htmlFor="deadline">
                Application Deadline
              </label>

              <input
                id="deadline"
                type="date"
                name="deadline"
                value={formData.deadline}
                min={getTodayColomboDate()}
                onChange={handleChange}
                disabled={saving}
              />
            </div>

          </div>

          {/* ERROR MESSAGE */}

          {message && (
            <p className="create-job-error" role="alert">
              {message}
            </p>
          )}

          {/* UPLOAD STATUS */}

          {uploadingImage && (
            <p className="job-image-upload-status">
              <UploadCloud size={18} />
              Uploading job image to Cloudinary...
            </p>
          )}

          {/* ACTION BUTTONS */}

          <div className="create-job-actions">

            <button
              type="button"
              className="create-job-cancel"
              onClick={handleCancel}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="button"
              className="create-job-draft"
              onClick={() => handleSaveJob("Draft")}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save as Draft"}
            </button>

            <button
              type="submit"
              className="create-job-publish"
              disabled={saving}
            >
              {saving
                ? uploadingImage
                  ? "Uploading Image..."
                  : "Publishing..."
                : "Publish Job"}
            </button>

          </div>

        </form>

      </div>
    </div>
  );
}

export default CreateJob;
