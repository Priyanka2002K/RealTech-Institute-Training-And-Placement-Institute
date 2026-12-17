
import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import "./Dropdown.css";

export default function Dropdown({
  label,
  value,
  options = [],
  onChange,
  className = "",
  disabled = false,
}) {
  const id = useId();
  const rootRef = useRef(null);
  const buttonRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  );

  const selectedOption = options.find(
    (option) => option.value === value
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (event) => {
      if (
        rootRef.current &&
        !rootRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      setActiveIndex(selectedIndex);
    }
  }, [open, selectedIndex]);

  // Select option
  const chooseOption = (option) => {
    onChange?.(option.value);
    setOpen(false);
    buttonRef.current?.focus();
  };

  // Keyboard navigation
  const handleKeyDown = (event) => {
    if (disabled || options.length === 0) return;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();

        if (!open) {
          setActiveIndex(selectedIndex);
          setOpen(true);
        } else {
          setActiveIndex((index) =>
            Math.min(index + 1, options.length - 1)
          );
        }
        break;

      case "ArrowUp":
        event.preventDefault();

        if (!open) {
          setActiveIndex(selectedIndex);
          setOpen(true);
        } else {
          setActiveIndex((index) =>
            Math.max(index - 1, 0)
          );
        }
        break;

      case "Home":
        if (open) {
          event.preventDefault();
          setActiveIndex(0);
        }
        break;

      case "End":
        if (open) {
          event.preventDefault();
          setActiveIndex(options.length - 1);
        }
        break;

      case "Enter":
      case " ":
        event.preventDefault();

        if (open) {
          if (options[activeIndex]) {
            chooseOption(options[activeIndex]);
          }
        } else {
          setActiveIndex(selectedIndex);
          setOpen(true);
        }
        break;

      case "Tab":
        setOpen(false);
        break;

      default:
        break;
    }
  };

  return (
    <div
      ref={rootRef}
      className={`common-dropdown ${className}`.trim()}
    >
      <button
        ref={buttonRef}
        type="button"
        className="common-dropdown__trigger"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-listbox`}
        aria-activedescendant={
          open ? `${id}-option-${activeIndex}` : undefined
        }
        disabled={disabled}
        onClick={() => {
          if (!open) {
            setActiveIndex(selectedIndex);
          }
          setOpen((current) => !current);
        }}
        onKeyDown={handleKeyDown}
      >
        <span className="common-dropdown__value">
          {selectedOption?.label ?? value ?? "Select"}
        </span>

        <ChevronDown
          className={`common-dropdown__chevron ${
            open ? "is-open" : ""
          }`}
          size={16}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          id={`${id}-listbox`}
          className="common-dropdown__menu"
          role="listbox"
          aria-label={label}
        >
          {options.map((option, index) => {
            const selected = option.value === value;
            const active = index === activeIndex;

            return (
              <li
                key={option.value}
                id={`${id}-option-${index}`}
                role="option"
                aria-selected={selected}
                className={[
                  "common-dropdown__option",
                  active ? "is-active" : "",
                  selected ? "is-selected" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => chooseOption(option)}
              >
                <span>{option.label}</span>

                {selected && (
                  <Check size={16} aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
