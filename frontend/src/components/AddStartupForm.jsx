
import { useState } from "react";
import {
  X,
  Building2,
  Upload,
  LoaderCircle
} from "lucide-react";

import "./AddStartupForm.css";

function AddStartupForm({ onClose, onAddStartup }) {
  const [formData, setFormData] = useState({
    name: "",
    founder: "",
    email: "",
    phone: "",
    sector: "",
    stage: "",
    location: "",
    establishmentDate: "",
    website: "",
    description: ""
  });

  const [document, setDocument] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // ======================================
  // HANDLE INPUT CHANGES
  // ======================================

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: ""
    }));
  }

  // ======================================
  // HANDLE DOCUMENT SELECTION
  // ======================================

  function handleDocumentChange(e) {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) {
      setDocument(null);
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setErrors((previous) => ({
        ...previous,
        document: "Only PDF, DOC and DOCX files are allowed."
      }));

      e.target.value = "";
      setDocument(null);
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setErrors((previous) => ({
        ...previous,
        document: "Document size must not exceed 5 MB."
      }));

      e.target.value = "";
      setDocument(null);
      return;
    }

    setErrors((previous) => ({
      ...previous,
      document: ""
    }));

    setDocument(selectedFile);
  }

  // ======================================
  // VALIDATE FORM
  // ======================================

  function validateForm() {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Startup name is required.";
    }

    if (!formData.founder.trim()) {
      newErrors.founder = "Founder name is required.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Contact number is required.";
    } else if (!/^[0-9+\-\s()]{7,20}$/.test(formData.phone)) {
      newErrors.phone = "Enter a valid contact number.";
    }

    if (!formData.sector) {
      newErrors.sector = "Select a startup sector.";
    }

    if (!formData.stage) {
      newErrors.stage = "Select the development stage.";
    }

    if (!formData.location.trim()) {
      newErrors.location = "Startup location is required.";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Startup description is required.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  // ======================================
  // SUBMIT STARTUP REGISTRATION
  // ======================================

  async function handleSubmit(e) {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);

      const newStartup = {
        ...formData,
        name: formData.name.trim(),
        founder: formData.founder.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        location: formData.location.trim(),
        description: formData.description.trim(),
        website: formData.website.trim(),
        documentName: document?.name || null
      };

      // Parent component sends this data to FastAPI
      // and saves it in Supabase.
      await onAddStartup(newStartup);

    } catch (error) {
      console.error("Startup registration error:", error);
      setErrors((previous) => ({
        ...previous,
        submit: error.message || "Startup registration failed."
      }));
    } finally {
      setSubmitting(false);
    }
  }

  // ======================================
  // FORM UI
  // ======================================

  return (
    <div
      className="add-startup-overlay"
      onClick={submitting ? undefined : onClose}
    >
      <div
        className="add-startup-modal"
        onClick={(e) => e.stopPropagation()}
      >

        {/* Header */}

        <div className="add-startup-header">
          <div>
            <h2>
              <Building2 size={21} />
              Register New Startup
            </h2>

            <p>
              Enter the startup information to register it
              with your incubator.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close registration form"
          >
            <X size={22} />
          </button>
        </div>

        {/* Form */}

        <form onSubmit={handleSubmit}>

          <div className="startup-form-grid">

            {/* Startup Name */}

            <div className="startup-form-group">
              <label htmlFor="startup-name">
                Startup Name *
              </label>

              <input
                id="startup-name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter startup name"
                required
              />

              {errors.name && (
                <small className="form-error">{errors.name}</small>
              )}
            </div>

            {/* Founder Name */}

            <div className="startup-form-group">
              <label htmlFor="startup-founder">
                Founder Name *
              </label>

              <input
                id="startup-founder"
                name="founder"
                value={formData.founder}
                onChange={handleChange}
                placeholder="Enter founder name"
                required
              />

              {errors.founder && (
                <small className="form-error">{errors.founder}</small>
              )}
            </div>

            {/* Email */}

            <div className="startup-form-group">
              <label htmlFor="startup-email">
                Email Address *
              </label>

              <input
                id="startup-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email address"
                required
              />

              {errors.email && (
                <small className="form-error">{errors.email}</small>
              )}
            </div>

            {/* Phone */}

            <div className="startup-form-group">
              <label htmlFor="startup-phone">
                Contact Number *
              </label>

              <input
                id="startup-phone"
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter contact number"
                required
              />

              {errors.phone && (
                <small className="form-error">{errors.phone}</small>
              )}
            </div>

            {/* Sector */}

            <div className="startup-form-group">
              <label htmlFor="startup-sector">
                Startup Sector *
              </label>

              <select
                id="startup-sector"
                name="sector"
                value={formData.sector}
                onChange={handleChange}
                required
              >
                <option value="">Select sector</option>
                <option value="Information Technology">
                  Information Technology
                </option>
                <option value="Agriculture">Agriculture</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Clean Energy">Clean Energy</option>
                <option value="Education">Education</option>
                <option value="FinTech">FinTech</option>
                <option value="Manufacturing">Manufacturing</option>
                <option value="Other">Other</option>
              </select>

              {errors.sector && (
                <small className="form-error">{errors.sector}</small>
              )}
            </div>

            {/* Stage */}

            <div className="startup-form-group">
              <label htmlFor="startup-stage">
                Development Stage *
              </label>

              <select
                id="startup-stage"
                name="stage"
                value={formData.stage}
                onChange={handleChange}
                required
              >
                <option value="">Select stage</option>
                <option value="Ideation">Ideation</option>
                <option value="Validation">Validation</option>
                <option value="Early Stage">Early Stage</option>
                <option value="Growth">Growth</option>
              </select>

              {errors.stage && (
                <small className="form-error">{errors.stage}</small>
              )}
            </div>

            {/* Location */}

            <div className="startup-form-group">
              <label htmlFor="startup-location">
                Location *
              </label>

              <input
                id="startup-location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="City, State"
                required
              />

              {errors.location && (
                <small className="form-error">{errors.location}</small>
              )}
            </div>

            {/* Establishment Date */}

            <div className="startup-form-group">
              <label htmlFor="startup-date">
                Date of Establishment
              </label>

              <input
                id="startup-date"
                type="date"
                name="establishmentDate"
                value={formData.establishmentDate}
                onChange={handleChange}
              />
            </div>

            {/* Website */}

            <div className="startup-form-group full-width">
              <label htmlFor="startup-website">
                Website URL
              </label>

              <input
                id="startup-website"
                type="url"
                name="website"
                value={formData.website}
                onChange={handleChange}
                placeholder="https://example.com"
              />
            </div>

            {/* Description */}

            <div className="startup-form-group full-width">
              <label htmlFor="startup-description">
                Startup Description *
              </label>

              <textarea
                id="startup-description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your startup, business idea and solution..."
                rows={4}
                required
              />

              {errors.description && (
                <small className="form-error">
                  {errors.description}
                </small>
              )}
            </div>

            {/* Registration Document */}

            <div className="startup-form-group full-width">
              <label htmlFor="startup-document">
                Registration Document
              </label>

              <div className="startup-file-input">
                <Upload size={18} />

                <input
                  id="startup-document"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleDocumentChange}
                />
              </div>

              {document && (
                <small className="selected-file">
                  Selected: {document.name}
                </small>
              )}

              {errors.document && (
                <small className="form-error">{errors.document}</small>
              )}

              <small className="file-help">
                PDF, DOC or DOCX. Maximum size: 5 MB.
              </small>
            </div>

          </div>

          {/* Submission Error */}

          {errors.submit && (
            <div className="form-submit-error">
              {errors.submit}
            </div>
          )}

          {/* Footer */}

          <div className="startup-form-footer">

            <button
              type="button"
              className="cancel-startup-button"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="save-startup-button"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <LoaderCircle size={16} />
                  Registering...
                </>
              ) : (
                "Register Startup"
              )}
            </button>

          </div>

        </form>

      </div>
    </div>
  );
}

export default AddStartupForm;
