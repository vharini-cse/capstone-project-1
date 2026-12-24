import React, { useState } from "react";
import PageHeader from "../PageHeader";
import {
  ArrowRightIcon,
  ClipboardIcon,
  MapPinIcon,
  UserIcon,
} from "../Icons";

function ReportForm({ user, onCreateReport }) {
  const [formData, setFormData] = useState({
    area: "",
    landmark: "",
    description: "",
    wasteType: "Household",
  });

  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setIsError(false);

    if (formData.description.trim().length < 10) {
      setMessage("Description must be at least 10 characters.");
      setIsError(true);
      return;
    }

    setIsSubmitting(true);

    try {
      await onCreateReport(formData);

      setMessage("Your report was saved successfully.");
      setIsError(false);

      setFormData({
        area: "",
        landmark: "",
        description: "",
        wasteType: "Household",
      });
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Could not save the report. Check that the backend is running."
      );
      setIsError(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="page">
      <PageHeader
        eyebrow="Community Reporting"
        icon={<MapPinIcon size={15} />}
        title="Report a Garbage Problem"
        description="Tell us where waste needs attention and help our team keep the neighborhood clean."
      />

      <div className="notice notice-info">
        <UserIcon size={18} />
        <span>
          Reporting as <strong>{user.name}</strong> ({user.email})
        </span>
      </div>

      <form className="report-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label>
            Area
            <input
              name="area"
              value={formData.area}
              onChange={handleChange}
              placeholder="e.g. Greenview Avenue"
              maxLength={120}
              required
            />
          </label>

          <label>
            Landmark
            <input
              name="landmark"
              value={formData.landmark}
              onChange={handleChange}
              placeholder="e.g. Near the community park"
              maxLength={120}
              required
            />
          </label>
        </div>

        <label>
          Description
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe the waste issue and how long it has been there..."
            minLength={10}
            maxLength={1000}
            required
          />
        </label>

        <label className="form-field-half">
          Waste type
          <select
            name="wasteType"
            value={formData.wasteType}
            onChange={handleChange}
          >
            <option>Household</option>
            <option>Plastic</option>
            <option>Construction</option>
            <option>Other</option>
          </select>
        </label>

        <div className="form-actions">
          <button type="submit" disabled={isSubmitting}>
            <ClipboardIcon size={18} />
            <span>{isSubmitting ? "Submitting..." : "Submit Report"}</span>
            {!isSubmitting && <ArrowRightIcon size={17} />}
          </button>
        </div>
      </form>

      {message && (
        <p className={isError ? "notice notice-error" : "notice notice-success"}>
          {message}
        </p>
      )}
    </section>
  );
}

export default ReportForm;
