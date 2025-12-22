/**
 * Font Search Input with debounce and clear button
 */

import { TextInput, CloseButton } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";
import { useDebouncedCallback } from "@mantine/hooks";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

interface FontSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  debounceMs?: number;
}

export function FontSearchInput({
  value,
  onChange,
  debounceMs = 150,
}: FontSearchInputProps) {
  const { t } = useTranslation("editor");
  const [localValue, setLocalValue] = useState(value);

  // Sync local value when external value changes
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const debouncedOnChange = useDebouncedCallback((newValue: string) => {
    onChange(newValue);
  }, debounceMs);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.currentTarget.value;
    setLocalValue(newValue);
    debouncedOnChange(newValue);
  };

  const handleClear = () => {
    setLocalValue("");
    onChange("");
  };

  return (
    <TextInput
      autoFocus
      value={localValue}
      onChange={handleChange}
      leftSection={<IconSearch size="1rem" />}
      rightSection={
        localValue.length > 0 ? (
          <CloseButton
            size="sm"
            onClick={handleClear}
            aria-label={t("clearSearch")}
          />
        ) : null
      }
      placeholder={t("searchFonts")}
      size="sm"
    />
  );
}
