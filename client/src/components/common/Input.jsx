import React from "react";
import "./input.css";

const Input = ({
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  name,
}) => {
  return (
    <div className="input-group">
      {label && <label className="input-label">{label}</label>}

      <input
        className="input-field"
        type={type}
        placeholder={placeholder}
        value={value}
        name={name}
        onChange={onChange}
      />
    </div>
  );
};

export default Input;
