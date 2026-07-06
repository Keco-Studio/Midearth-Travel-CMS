import { getModuleFieldViewModels } from "@/lib/module-editor";
import type { ContentValue, FieldDefinition, HomeModuleRecord } from "@/types/cms";

type HomeModuleEditorProps = {
  module: HomeModuleRecord;
  onChange: (key: string, value: ContentValue) => void;
};

export function HomeModuleEditor({ module, onChange }: HomeModuleEditorProps) {
  const fields = getModuleFieldViewModels(module);

  return (
    <section className="editor-panel" aria-labelledby="module-editor-title">
      <div className="editor-heading">
        <div>
          <p className="eyebrow">Fixed homepage module</p>
          <h3 id="module-editor-title">{module.name}</h3>
        </div>
        <span className="version-pill">Published v{module.publishedVersion}</span>
      </div>

      <div className="field-grid">
        {fields.map((field) => (
          <FieldControl
            errors={field.errors}
            key={field.definition.key}
            definition={field.definition}
            value={field.value}
            onChange={onChange}
          />
        ))}
      </div>
    </section>
  );
}

type FieldControlProps = {
  definition: FieldDefinition;
  value: ContentValue | "";
  errors: string[];
  onChange: (key: string, value: ContentValue) => void;
};

function FieldControl({ definition, value, errors, onChange }: FieldControlProps) {
  const inputId = `field-${definition.key}`;
  const stringValue = typeof value === "string" || typeof value === "number" ? String(value) : "";

  return (
    <label className="field-control" htmlFor={inputId}>
      <span className="field-label">
        {definition.label}
        {definition.required ? <strong>Required</strong> : null}
      </span>
      {renderControl(definition, inputId, value, stringValue, onChange)}
      {definition.helper ? <span className="field-helper">{definition.helper}</span> : null}
      {definition.maxLength ? (
        <span className="field-helper">
          {stringValue.length}/{definition.maxLength} characters
        </span>
      ) : null}
      {errors.map((error) => (
        <span className="field-error" key={error}>
          {error}
        </span>
      ))}
    </label>
  );
}

function renderControl(
  definition: FieldDefinition,
  inputId: string,
  value: ContentValue | "",
  stringValue: string,
  onChange: (key: string, value: ContentValue) => void,
) {
  if (definition.type === "textarea") {
    return (
      <textarea
        id={inputId}
        maxLength={definition.maxLength}
        onChange={(event) => onChange(definition.key, event.target.value)}
        rows={5}
        value={stringValue}
      />
    );
  }

  if (definition.type === "toggle") {
    return (
      <span className="toggle-row">
        <input
          checked={Boolean(value)}
          id={inputId}
          onChange={(event) => onChange(definition.key, event.target.checked)}
          type="checkbox"
        />
        <span>{Boolean(value) ? "Visible" : "Hidden"}</span>
      </span>
    );
  }

  if (definition.type === "select") {
    return (
      <select
        id={inputId}
        onChange={(event) => onChange(definition.key, event.target.value)}
        value={stringValue}
      >
        {(definition.options ?? []).map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    );
  }

  if (definition.type === "readonly") {
    return <input id={inputId} readOnly type="text" value={stringValue} />;
  }

  return (
    <div className={definition.type === "image" ? "asset-input-row" : undefined}>
      <input
        id={inputId}
        maxLength={definition.maxLength}
        onChange={(event) => onChange(definition.key, coerceInputValue(definition, event.target.value))}
        type={definition.type === "number" ? "number" : "text"}
        value={stringValue}
      />
      {definition.type === "image" ? (
        <button className="ghost-button compact" type="button">
          Select Media
        </button>
      ) : null}
    </div>
  );
}

function coerceInputValue(definition: FieldDefinition, value: string): ContentValue {
  if (definition.type === "number") {
    return Number(value);
  }

  return value;
}
