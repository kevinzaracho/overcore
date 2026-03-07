/**
 * UnitInput - Text input with popover unit selector
 *
 * Compact input with the value and a right-side unit button (px▾)
 * that opens a popover for unit selection.
 *
 * When unit is "token", switches to an Autocomplete that suggests
 * spacing tokens (xs, sm, md, lg, xl) but accepts any free text.
 */

import { Autocomplete, Popover, Stack, Text, TextInput, UnstyledButton } from "@mantine/core";
import { IconChevronDown } from "@tabler/icons-react";
import { useState, useCallback, useRef, useMemo } from "react";
import classes from "./DesignerStyleProps.module.css";

const SPACING_TOKENS = ["xs", "sm", "md", "lg", "xl"];
const TOKEN_SUGGESTIONS = [
  ...SPACING_TOKENS,
  "auto",
  "0",
  "inherit",
  "initial",
  "unset",
  "fit-content",
  "min-content",
  "max-content",
];
const SPECIAL_VALUES = ["auto", "fit-content", "min-content", "max-content", "inherit", "initial", "unset"];

export interface UnitInputProps {
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  units?: string[];
  defaultUnit?: string;
  /** Allow negative numbers */
  allowNegative?: boolean;
  /** Placeholder text */
  placeholder?: string;
  /** Inline style for wrapper */
  style?: React.CSSProperties;
  /** Called on every keystroke for live preview */
  onPreview?: (value: string | undefined) => void;
}

const DEFAULT_UNITS = ["px", "rem", "%", "em", "vh", "vw"];

function parseValue(raw: string | undefined): {
  numericValue: string;
  unit: string;
  isKeyword: boolean;
} {
  if (!raw || raw === "") {
    return { numericValue: "", unit: "px", isKeyword: false };
  }
  const trimmed = raw.trim();
  if (SPACING_TOKENS.includes(trimmed) || SPACING_TOKENS.map((t) => `-${t}`).includes(trimmed)) {
    return { numericValue: trimmed, unit: "token", isKeyword: true };
  }
  if (SPECIAL_VALUES.includes(trimmed)) {
    return { numericValue: trimmed, unit: "", isKeyword: true };
  }
  const match = trimmed.match(/^(-?[\d.]+)\s*(px|rem|em|%|vh|vw|vmin|vmax|ch|ex|svh|svw|dvh|dvw|pt|pc|cm|mm|in)?$/);
  if (match) {
    return { numericValue: match[1], unit: match[2] || "px", isKeyword: false };
  }
  if (/^-?[\d.]+$/.test(trimmed)) {
    return { numericValue: trimmed, unit: "px", isKeyword: false };
  }
  return { numericValue: trimmed, unit: "", isKeyword: true };
}

function buildValue(numericValue: string, unit: string, isKeyword: boolean): string | undefined {
  if (!numericValue && numericValue !== "0") return undefined;
  if (isKeyword) return numericValue;
  if (unit === "token") return numericValue;
  if (numericValue === "0") return "0";
  return `${numericValue}${unit}`;
}

export function UnitInput({
  value,
  onChange,
  units = DEFAULT_UNITS,
  defaultUnit = "px",
  allowNegative = false,
  placeholder = "–",
  style,
  onPreview,
}: UnitInputProps) {
  const parsed = useMemo(() => parseValue(value), [value]);
  const [inputValue, setInputValue] = useState(parsed.numericValue);
  const [unit, setUnit] = useState(parsed.isKeyword ? (parsed.unit || "") : (parsed.unit || defaultUnit));
  const [isKeyword, setIsKeyword] = useState(parsed.isKeyword);
  const [unitPopoverOpen, setUnitPopoverOpen] = useState(false);
  const [prevValue, setPrevValue] = useState(value);
  const commitTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Adjust local state during render when the prop changes externally
  // (React-recommended pattern — avoids an extra effect render cycle)
  if (value !== prevValue) {
    setPrevValue(value);
    const p = parseValue(value);
    setInputValue(p.numericValue);
    setUnit(p.isKeyword ? (p.unit || "") : (p.unit || defaultUnit));
    setIsKeyword(p.isKeyword);
  }

  const commitValue = useCallback(
    (numStr: string, u: string, kw: boolean) => {
      const built = buildValue(numStr, u, kw);
      setPrevValue(built);
      onChange(built);
    },
    [onChange]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.currentTarget.value;
      setInputValue(raw);
      if (SPECIAL_VALUES.includes(raw.trim()) || SPACING_TOKENS.includes(raw.trim())) {
        setIsKeyword(true);
        const built = buildValue(raw.trim(), "", true);
        onPreview?.(built);
        if (commitTimeoutRef.current) clearTimeout(commitTimeoutRef.current);
        commitTimeoutRef.current = setTimeout(() => {
          commitValue(raw.trim(), "", true);
        }, 600);
        return;
      }
      setIsKeyword(false);
      const built = buildValue(raw, unit, false);
      onPreview?.(built);
    },
    [unit, onPreview, commitValue]
  );

  const handleInputBlur = useCallback(() => {
    if (commitTimeoutRef.current) clearTimeout(commitTimeoutRef.current);
    commitValue(inputValue.trim(), unit, isKeyword);
  }, [commitValue, inputValue, unit, isKeyword]);

  const handleInputKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        if (commitTimeoutRef.current) clearTimeout(commitTimeoutRef.current);
        commitValue(inputValue.trim(), unit, isKeyword);
        e.currentTarget.blur();
      }
      if (e.key === "Escape") {
        const p = parseValue(value);
        setInputValue(p.numericValue);
        setUnit(p.isKeyword ? (p.unit || "") : (p.unit || defaultUnit));
        setIsKeyword(p.isKeyword);
        e.currentTarget.blur();
      }
      if (!isKeyword && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        const num = parseFloat(inputValue);
        if (!isNaN(num)) {
          e.preventDefault();
          const step = e.shiftKey ? 10 : 1;
          const newNum = e.key === "ArrowUp" ? num + step : num - step;
          if (!allowNegative && newNum < 0) return;
          const newStr = String(newNum);
          setInputValue(newStr);
          const built = buildValue(newStr, unit, false);
          onPreview?.(built);
        }
      }
    },
    [commitValue, inputValue, unit, isKeyword, value, defaultUnit, allowNegative, onPreview]
  );

  const handleUnitSelect = useCallback(
    (newUnit: string) => {
      if (newUnit === "token") {
        // Switch to token mode: mark as keyword so value is passed raw
        setUnit("token");
        setIsKeyword(true);
        setUnitPopoverOpen(false);
        // If current input is a bare number, clear it (tokens aren't numbers)
        if (/^-?[\d.]+$/.test(inputValue.trim())) {
          setInputValue("");
          setPrevValue(undefined);
          onChange(undefined);
        } else {
          // Keep current text as-is
          const built = buildValue(inputValue, "token", true);
          setPrevValue(built);
          onChange(built);
        }
      } else {
        setUnit(newUnit);
        setIsKeyword(false);
        setUnitPopoverOpen(false);
        // If current input is a token like "sm", clear it when switching to numeric
        if (SPACING_TOKENS.includes(inputValue.trim())) {
          setInputValue("");
          setPrevValue(undefined);
          onChange(undefined);
        } else {
          const built = buildValue(inputValue, newUnit, false);
          setPrevValue(built);
          onChange(built);
        }
      }
    },
    [inputValue, onChange]
  );

  const showUnitButton = units.length > 0;
  const isTokenMode = unit === "token";

  /** Handle Autocomplete value change (token mode) */
  const handleTokenChange = useCallback(
    (val: string) => {
      setInputValue(val);
      setIsKeyword(true);
      const built = buildValue(val.trim(), "token", true);
      onPreview?.(built);
    },
    [onPreview]
  );

  /** Handle Autocomplete option submit (token mode) */
  const handleTokenOptionSubmit = useCallback(
    (val: string) => {
      setInputValue(val);
      setIsKeyword(true);
      const built = buildValue(val.trim(), "token", true);
      setPrevValue(built);
      onChange(built);
    },
    [onChange]
  );

  /** Handle Autocomplete blur (token mode) */
  const handleTokenBlur = useCallback(() => {
    if (commitTimeoutRef.current) clearTimeout(commitTimeoutRef.current);
    const built = buildValue(inputValue.trim(), "token", true);
    setPrevValue(built);
    onChange(built);
  }, [inputValue, onChange]);

  const unitButton = showUnitButton ? (
    <Popover
      opened={unitPopoverOpen}
      onChange={setUnitPopoverOpen}
      position="bottom-end"
      withArrow
      arrowSize={8}
      keepMounted={false}
      width="auto"
    >
      <Popover.Target>
        <UnstyledButton
          className={classes.unitButton}
          onClick={(e: React.MouseEvent) => {
            e.stopPropagation();
            setUnitPopoverOpen(!unitPopoverOpen);
          }}
          tabIndex={-1}
        >
          <span>{unit === "token" ? "tok" : unit}</span>
          <IconChevronDown size={10} />
        </UnstyledButton>
      </Popover.Target>
      <Popover.Dropdown p={4}>
        <Stack gap={0}>
          {units.map((u) => (
            <UnstyledButton
              key={u}
              className={`${classes.unitOption} ${u === unit ? classes.unitOptionActive : ""}`}
              onClick={() => handleUnitSelect(u)}
            >
              <Text size="xs">{u}</Text>
            </UnstyledButton>
          ))}
        </Stack>
      </Popover.Dropdown>
    </Popover>
  ) : undefined;

  if (isTokenMode) {
    return (
      <div className={classes.unitInput} style={style}>
        <Autocomplete
          className={classes.unitInputField}
          value={inputValue}
          onChange={handleTokenChange}
          onOptionSubmit={handleTokenOptionSubmit}
          onBlur={handleTokenBlur}
          data={TOKEN_SUGGESTIONS}
          placeholder={placeholder}
          size="xs"
          variant="unstyled"
          rightSection={unitButton}
          rightSectionWidth={showUnitButton ? "auto" : undefined}
        />
      </div>
    );
  }

  return (
    <div className={classes.unitInput} style={style}>
      <TextInput
        className={classes.unitInputField}
        value={inputValue}
        onChange={handleInputChange}
        onBlur={handleInputBlur}
        onKeyDown={handleInputKeyDown}
        placeholder={placeholder}
        size="xs"
        variant="unstyled"
        rightSection={unitButton}
        rightSectionWidth={showUnitButton ? "auto" : undefined}
      />
    </div>
  );
}
