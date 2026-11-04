import { useEffect, useId, useState } from "react";
import { api, friendlyMessage } from "../api.js";
import Button from "./Button.jsx";
import { ChevronDownIcon } from "./Icons.jsx";
import "./TextField.css";
import "./ModelPicker.css";

const activeName = (models) => models.find((m) => m.active)?.name ?? "";

// Admin only: pick which model answers checks, then Save. The backend still checks the role (403 otherwise).
function ModelPicker({ onSnackbar }) {
  const selectId = useId();
  const hintId = useId();
  const [models, setModels] = useState(null);
  const [chosen, setChosen] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .models()
      .then((list) => {
        setModels(list);
        setChosen(activeName(list));
      })
      .catch((err) => {
        console.error("Couldn't load models", err);
        setError(friendlyMessage(err));
      });
  }, []);

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const active = await api.switchModel(chosen);
      setModels((current) => current.map((m) => ({ ...m, active: m.name === active.name })));
      onSnackbar(`Saved. Links are now checked with ${active.name}.`);
    } catch (err) {
      console.error(`Couldn't switch to model ${chosen}`, err);
      onSnackbar(`We couldn’t switch the model. ${friendlyMessage(err)}`);
    } finally {
      setSaving(false);
    }
  }

  if (error) return <p className="model-picker model-picker--message" role="alert">We couldn’t load the models. {error}</p>;
  if (!models) return <p className="model-picker model-picker--message" role="status">Loading models...</p>;

  const picked = models.find((m) => m.name === chosen);
  const unchanged = chosen === activeName(models);

  return (
    <form className="model-picker" onSubmit={save}>
      <div className="text-field model-picker__field">
        <div className="text-field__box">
          <label className="text-field__label" htmlFor={selectId}>
            Model
          </label>
          <select
            className="text-field__input model-picker__select"
            id={selectId}
            aria-describedby={hintId}
            value={chosen}
            disabled={saving}
            onChange={(event) => setChosen(event.target.value)}
          >
            {models.map((m) => (
              <option key={m.name} value={m.name}>
                {m.name}{m.active ? " (active)" : ""}
              </option>
            ))}
          </select>
          <span className="text-field__trailing model-picker__chevron" aria-hidden="true">
            <ChevronDownIcon />
          </span>
        </div>
        <p className="text-field__supporting" id={hintId}>
          {picked ? `Flags a link as phishing above ${Math.round(picked.threshold * 100)}%` : ""}
          {unchanged ? " · in use now" : ""}
        </p>
      </div>
      <Button type="submit" size="medium" disabled={unchanged || saving}>
        {saving ? "Saving..." : "Save"}
      </Button>
    </form>
  );
}

export default ModelPicker;
