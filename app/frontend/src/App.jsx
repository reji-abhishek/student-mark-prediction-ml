import React, { useMemo, useState } from "react";
import Aurora from "./components/Aurora";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const fieldConfig = [
  { key: "Previous_CGPA", label: "Previous CGPA", type: "number", step: "0.01" },
  { key: "Study_Hours", label: "Study Hours", type: "number", step: "0.1" },
  { key: "Attendance", label: "Attendance (%)", type: "number", step: "0.1" },
  { key: "Assignment_Completion", label: "Assignment Completion (%)", type: "number", step: "0.1" },
  { key: "Sleep_Hours", label: "Sleep Hours", type: "number", step: "0.1" },
  { key: "Family_Income", label: "Family Income", type: "number", step: "0.01" },
  { key: "Internet_Access", label: "Internet Access", type: "number", step: "1" },
  { key: "Extra_Hours", label: "Extracurricular Hours", type: "number", step: "0.1" }
];

const initialValues = fieldConfig.reduce((acc, field) => {
  acc[field.key] = "";
  return acc;
}, {});

function App() {
  const [started, setStarted] = useState(false);
  const [values, setValues] = useState(initialValues);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isFormComplete = useMemo(() => {
    return fieldConfig.every((field) => values[field.key] !== "");
  }, [values]);

  const onInputChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const onPredict = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setPrediction(null);

    try {
      const payload = Object.fromEntries(
        Object.entries(values).map(([key, value]) => [key, Number(value)])
      );

      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const serverText = await response.text();
        throw new Error(serverText || "Prediction request failed");
      }

      const result = await response.json();
      setPrediction(result.predicted_final_score);
    } catch (err) {
      setError(err.message || "Something went wrong while predicting.");
    } finally {
      setLoading(false);
    }
  };

  if (!started) {
    return (
      <main className="page landing">
        <div className="landing-aurora" aria-hidden="true">
          <Aurora
            colorStops={["#7cff67", "#B497CF", "#5227FF"]}
            blend={0.42}
            amplitude={0.88}
            speed={0.55}
          />
        </div>
        <section className="hero-card">
          <h1>
            <span className="hero-heading-prefix">Welcome to</span>
            <span className="hero-heading-main">Marks Prediction</span>
          </h1>
          <button className="primary-btn" onClick={() => setStarted(true)}>
            Predict
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="page form-page">
      <div className="form-aurora" aria-hidden="true">
        <Aurora
          colorStops={["#7cff67", "#B497CF", "#5227FF"]}
          blend={0.42}
          amplitude={0.88}
          speed={0.55}
        />
      </div>
      <section className="card form-card">
        <h2>Enter Student Details</h2>
        <form onSubmit={onPredict} className="prediction-form">
          {fieldConfig.map((field) => (
            <label key={field.key} className="form-field">
              <span>{field.label}</span>
              <input
                name={field.key}
                type={field.type}
                step={field.step}
                value={values[field.key]}
                onChange={onInputChange}
                required
              />
            </label>
          ))}

          <button type="submit" className="primary-btn" disabled={!isFormComplete || loading}>
            {loading ? "Predicting..." : "Predict"}
          </button>
        </form>

        {error && <p className="status error">{error}</p>}

        {prediction !== null && !error && (
          <div className="result-box">
            <p>Predicted Final Score</p>
            <strong>{Number(prediction).toFixed(2)}</strong>
          </div>
        )}
      </section>
    </main>
  );
}

export default App;
