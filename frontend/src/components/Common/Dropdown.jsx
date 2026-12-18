import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import "./Dropdown.css";

/* options: [{ value, label }]
   className: common-dropdown--filter | --header | --compact (or none = full width) */
export default function Dropdown({
  label,
  value,
  options = [],
  onChange,
  className = "",
  disabled = false,
  placeholder = "Select",
}) {
  const id = useId();
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const [open, setOpen] = useState(false);

  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === value));
  const selectedOption = options.find((o) => o.value === value);
  const [activeIndex, setActiveIndex] = useState(selectedIndex);

  useEffect(() => {
    if (!open) return undefined;
    const outside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", outside);
    document.addEventListener("touchstart", outside);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("touchstart", outside);
    };
  }, [open]);

  useEffect(() => {
    if (!open) setActiveIndex(selectedIndex);
  }, [open, selectedIndex]);

  useEffect(() => {
    if (open) {
      document
        .getElementById(`${id}-option-${activeIndex}`)
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [open, activeIndex, id]);

  const openMenu = () => {
    setActiveIndex(selectedIndex);
    setOpen(true);
  };

  const choose = (option) => {
    onChange?.(option.value);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const onKeyDown = (e) => {
    if (disabled || options.length === 0) return;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!open) openMenu();
        else setActiveIndex((i) => Math.min(i + 1, options.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!open) openMenu();
        else setActiveIndex((i) => Math.max(i - 1, 0));
        break;
      case "Home":
        if (open) {
          e.preventDefault();
          setActiveIndex(0);
        }
        break;
      case "End":
        if (open) {
          e.preventDefault();
          setActiveIndex(options.length - 1);
        }
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (open) choose(options[activeIndex]);
        else openMenu();
        break;
      case "Escape":
        if (open) {
          e.preventDefault();
          e.stopPropagation(); // do not close a modal behind the dropdown
          setOpen(false);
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
      /* stops an enclosing <label> from re-clicking the button */
      onClick={(e) => e.preventDefault()}
    >
      <button
        ref={buttonRef}
        type="button"
        className="common-dropdown__trigger"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-listbox`}
        aria-activedescendant={open ? `${id}-option-${activeIndex}` : undefined}
        disabled={disabled}
        onClick={() => {
          if (disabled) return;
          if (open) setOpen(false);
          else openMenu();
          buttonRef.current?.focus();
        }}
        onKeyDown={onKeyDown}
        onKeyUp={(e) => e.key === " " && e.preventDefault()}
      >
        <span className={`common-dropdown__value ${selectedOption ? "" : "is-placeholder"}`}>
          {selectedOption?.label ?? placeholder}
        </span>
        <ChevronDown
          className={`common-dropdown__chevron ${open ? "is-open" : ""}`}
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
            return (
              <li
                key={String(option.value)}
                id={`${id}-option-${index}`}
                role="option"
                aria-selected={selected}
                className={[
                  "common-dropdown__option",
                  index === activeIndex ? "is-active" : "",
                  selected ? "is-selected" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(option)}
              >
                <span>{option.label}</span>
                {selected && <Check size={16} aria-hidden="true" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}