
import React, { useState } from "react";
import {
  UserPlus,
  User,
  Briefcase,
  GraduationCap,
  Upload,
  FileText,
  Send,
  X,
  CheckCircle,
} from "lucide-react";

import { createMentorApplication } from "../services/api";
import "./MentorOnboarding.css";

const initialFormData = {
  full_name: "",
  email: "",
  phone: "",
  location: "",
  organization: "",
  designation: "",
  experience_years: "",
  expertise: "",
  skills: "",
  linkedin_url: "",
  bio: "",
};

function MentorOnboarding() {
  const [formData, setFormData] = useState(initialFormData);

  const [profileFile, setProfileFile] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle text input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Validate uploaded files
  const validateFile = (file, type) => {
    if (!file) return "";

    if (type === "profile") {
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
      ];

      if (!allowedTypes.includes(file.type)) {
        return "Profile photo must be JPG, PNG or WEBP.";
      }

      if (file.size > 2 * 1024 * 1024) {
        return "Profile photo must be smaller than 2 MB.";
      }
    }

    if (type === "resume") {
      const allowedTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ];

      if (!allowedTypes.includes(file.type)) {
        return "Resume must be PDF, DOC or DOCX.";
      }

      if (file.size > 5 * 1024 * 1024) {
        return "Resume must be smaller than 5 MB.";
      }
    }

    return "";
  };

  // Handle profile photo selection
  const handleProfileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const validationError = validateFile(file, "profile");

    if (validationError) {
      setError(validationError);
      setProfileFile(null);
      event.target.value = "";
      return;
    }

    setError("");
    setProfileFile(file);
  };

  // Handle resume selection
  const handleResumeChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const validationError = validateFile(file, "resume");

    if (validationError) {
      setError(validationError);
      setResumeFile(null);
      event.target.value = "";
      return;
    }

    setError("");
    setResumeFile(file);
  };

  // Submit application to FastAPI and Supabase
  const handleSubmit = async (event) => {
    event.preventDefault();

    setSuccess("");
    setError("");

    if (!formData.full_name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!formData.email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!formData.phone.trim()) {
      setError("Please enter your phone number.");
      return;
    }

    if (!formData.expertise.trim()) {
      setError("Please enter your area of expertise.");
      return;
    }

    const experience = Number(formData.experience_years);

    if (
      formData.experience_years === "" ||
      !Number.isInteger(experience) ||
      experience < 0
    ) {
      setError("Please enter a valid experience in whole years.");
      return;
    }

    setIsSubmitting(true);

    try {
      const applicationData = {
        full_name: formData.full_name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        location: formData.location.trim() || null,
        organization: formData.organization.trim() || null,
        designation: formData.designation.trim() || null,
        experience_years: experience,
        expertise: formData.expertise.trim(),
        skills: formData.skills.trim() || null,
        linkedin_url: formData.linkedin_url.trim() || null,
        bio: formData.bio.trim() || null,
      };

      // Call FastAPI POST /mentor-applications
      const response = await createMentorApplication(applicationData);

      console.log("Mentor application response:", response);

      setSuccess(
        "Your mentor application has been submitted successfully!"
      );

      // Reset form after successful submission
      setFormData(initialFormData);
      setProfileFile(null);
      setResumeFile(null);

      event.target.reset();

    } catch (submitError) {
      console.error("Mentor application error:", submitError);

      setError(
        submitError.message ||
        "Unable to submit your application. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Remove selected profile photo
  const removeProfile = () => {
    setProfileFile(null);

    const input = document.getElementById("profile-upload");

    if (input) {
      input.value = "";
    }
  };

  // Remove selected resume
  const removeResume = () => {
    setResumeFile(null);

    const input = document.getElementById("resume-upload");

    if (input) {
      input.value = "";
    }
  };

  return (
    <div className="mentor-onboarding-page">

      {/* Page Heading */}
      <div className="onboarding-heading">
        <div className="onboarding-heading-icon">
          <UserPlus size={26} />
        </div>

        <div>
          <span className="onboarding-eyebrow">
            MENTOR MANAGEMENT
          </span>

          <h1>Mentor Onboarding</h1>

          <p>
            Register new mentors and collect their professional
            information.
          </p>
        </div>
      </div>

      {/* Success Message */}
      {success && (
        <div className="onboarding-alert onboarding-success">
          <CheckCircle size={20} />
          <span>{success}</span>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="onboarding-alert onboarding-error">
          <X size={20} />
          <span>{error}</span>
        </div>
      )}

      <form
        className="onboarding-form"
        onSubmit={handleSubmit}
      >

        {/* Personal Information */}
        <section className="onboarding-section">

          <div className="onboarding-section-heading">
            <User size={20} />

            <div>
              <h2>Personal Information</h2>
              <p>Enter the mentor's basic contact details.</p>
            </div>
          </div>

          <div className="onboarding-grid">

            <div className="onboarding-field">
              <label htmlFor="full_name">
                Full Name <span>*</span>
              </label>

              <input
                id="full_name"
                type="text"
                name="full_name"
                placeholder="Enter full name"
                value={formData.full_name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="onboarding-field">
              <label htmlFor="email">
                Email Address <span>*</span>
              </label>

              <input
                id="email"
                type="email"
                name="email"
                placeholder="example@email.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="onboarding-field">
              <label htmlFor="phone">
                Phone Number <span>*</span>
              </label>

              <input
                id="phone"
                type="tel"
                name="phone"
                placeholder="Enter phone number"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="onboarding-field">
              <label htmlFor="location">
                Location
              </label>

              <input
                id="location"
                type="text"
                name="location"
                placeholder="City, State"
                value={formData.location}
                onChange={handleChange}
              />
            </div>

          </div>
        </section>

        {/* Professional Information */}
        <section className="onboarding-section">

          <div className="onboarding-section-heading">
            <Briefcase size={20} />

            <div>
              <h2>Professional Information</h2>
              <p>Provide your current professional details.</p>
            </div>
          </div>

          <div className="onboarding-grid">

            <div className="onboarding-field">
              <label htmlFor="organization">
                Organization
              </label>

              <input
                id="organization"
                type="text"
                name="organization"
                placeholder="Company or organization"
                value={formData.organization}
                onChange={handleChange}
              />
            </div>

            <div className="onboarding-field">
              <label htmlFor="designation">
                Designation
              </label>

              <input
                id="designation"
                type="text"
                name="designation"
                placeholder="Current designation"
                value={formData.designation}
                onChange={handleChange}
              />
            </div>

            <div className="onboarding-field">
              <label htmlFor="experience_years">
                Years of Experience <span>*</span>
              </label>

              <input
                id="experience_years"
                type="number"
                name="experience_years"
                min="0"
                step="1"
                placeholder="e.g. 5"
                value={formData.experience_years}
                onChange={handleChange}
                required
              />
            </div>

            <div className="onboarding-field">
              <label htmlFor="linkedin_url">
                LinkedIn Profile URL
              </label>

              <input
                id="linkedin_url"
                type="url"
                name="linkedin_url"
                placeholder="https://linkedin.com/in/your-profile"
                value={formData.linkedin_url}
                onChange={handleChange}
              />
            </div>

          </div>
        </section>

        {/* Profile and Expertise */}
        <section className="onboarding-section">

          <div className="onboarding-section-heading">
            <GraduationCap size={20} />

            <div>
              <h2>Profile & Expertise</h2>
              <p>Describe your expertise, skills and background.</p>
            </div>
          </div>

          <div className="onboarding-grid">

            <div className="onboarding-field">
              <label htmlFor="expertise">
                Area of Expertise <span>*</span>
              </label>

              <input
                id="expertise"
                type="text"
                name="expertise"
                placeholder="e.g. AI, Marketing, Finance"
                value={formData.expertise}
                onChange={handleChange}
                required
              />
            </div>

            <div className="onboarding-field">
              <label htmlFor="skills">
                Skills
              </label>

              <input
                id="skills"
                type="text"
                name="skills"
                placeholder="e.g. Leadership, Strategy, Business"
                value={formData.skills}
                onChange={handleChange}
              />
            </div>

            <div className="onboarding-field onboarding-full-width">
              <label htmlFor="bio">
                Professional Bio
              </label>

              <textarea
                id="bio"
                name="bio"
                rows="5"
                placeholder="Write a short professional introduction..."
                value={formData.bio}
                onChange={handleChange}
              />
            </div>

          </div>
        </section>

        {/* Document Upload */}
        <section className="onboarding-section">

          <div className="onboarding-section-heading">
            <Upload size={20} />

            <div>
              <h2>Upload Documents</h2>

              <p>
                Upload your profile photo and professional resume.
              </p>
            </div>
          </div>

          <div className="onboarding-upload-grid">

            {/* Profile Photo */}
            <div className="onboarding-upload-box">

              <User size={25} />

              <h3>Profile Photo</h3>

              <p>JPG, PNG or WEBP (Maximum 2 MB)</p>

              <label
                className="onboarding-upload-button"
                htmlFor="profile-upload"
              >
                <Upload size={16} />
                Choose Photo
              </label>

              <input
                id="profile-upload"
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={handleProfileChange}
                hidden
              />

              {profileFile && (
                <div className="onboarding-file-selected">
                  <span>{profileFile.name}</span>

                  <button
                    type="button"
                    onClick={removeProfile}
                    aria-label="Remove profile photo"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

            </div>

            {/* Resume */}
            <div className="onboarding-upload-box">

              <FileText size={25} />

              <h3>Resume / CV</h3>

              <p>PDF, DOC or DOCX (Maximum 5 MB)</p>

              <label
                className="onboarding-upload-button"
                htmlFor="resume-upload"
              >
                <Upload size={16} />
                Choose Resume
              </label>

              <input
                id="resume-upload"
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleResumeChange}
                hidden
              />

              {resumeFile && (
                <div className="onboarding-file-selected">
                  <span>{resumeFile.name}</span>

                  <button
                    type="button"
                    onClick={removeResume}
                    aria-label="Remove resume"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

            </div>

          </div>
        </section>

        {/* Submit */}
        <div className="onboarding-form-footer">

          <p>
            <span>*</span> Required fields
          </p>

          <button
            type="submit"
            className="onboarding-submit-button"
            disabled={isSubmitting}
          >
            <Send size={17} />

            {isSubmitting
              ? "Submitting..."
              : "Submit Application"}
          </button>

        </div>

      </form>
    </div>
  );
}

export default MentorOnboarding;
