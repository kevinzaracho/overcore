/**
 * Logo Component
 * 
 * Overcore brand logo that adapts to the current theme colors.
 */

import { useMantineTheme, useComputedColorScheme, Box } from "@mantine/core";

export interface LogoProps {
  size?: number;
  fill?: string;
  fillText?: string;
}

export function Logo({ size = 32, fill, fillText }: LogoProps) {
  const theme = useMantineTheme();
  const scheme = useComputedColorScheme();

  const primaryShade =
    typeof theme.primaryShade === "number"
      ? theme.primaryShade
      : theme.primaryShade[scheme];

  const computedFill = fill ?? theme.colors[theme.primaryColor][primaryShade];
  const computedFillText = fillText ?? theme.colors[theme.primaryColor][0];

  return (
    <Box w={size} h={size}>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 500 500"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0 250C0 44.125 44.125 0 250 0C455.875 0 500 44.125 500 250C500 455.875 455.875 500 250 500C44.125 500 0 455.875 0 250Z"
          fill={computedFill}
        />
        <path
          d="M167.719 397C156.421 397 154 394.567 154 383.214L154 311.125C154 299.772 156.421 297.339 167.719 297.339H181.603C192.901 297.339 195.322 299.772 195.322 311.125V383.214C195.322 394.567 192.901 397 181.603 397H167.719Z"
          fill={computedFillText}
        />
        <path
          d="M174.661 229.237C186.072 229.237 195.322 238.533 195.322 250C195.322 261.467 186.072 270.763 174.661 270.763C163.25 270.763 154 261.467 154 250C154 238.533 163.25 229.237 174.661 229.237Z"
          fill={computedFillText}
        />
        <path
          d="M167.719 202.661C156.421 202.661 154 200.228 154 188.875L154 116.786C154 105.433 156.421 103 167.719 103L181.603 103C192.901 103 195.322 105.433 195.322 116.786L195.322 188.875C195.322 200.228 192.901 202.661 181.603 202.661H167.719Z"
          fill={computedFillText}
        />
        <path
          d="M235.488 397C224.19 397 221.769 394.567 221.769 383.214V369.261C221.769 357.908 224.19 355.475 235.488 355.475H340.281C351.579 355.475 354 357.908 354 369.261V383.214C354 394.567 351.579 397 340.281 397H235.488Z"
          fill={computedFillText}
        />
        <path
          d="M235.488 328.898C224.19 328.898 221.769 326.465 221.769 315.112L221.769 184.888C221.769 173.535 224.19 171.102 235.488 171.102H249.372C260.669 171.102 263.091 173.535 263.091 184.888L263.091 315.112C263.091 326.465 260.67 328.898 249.372 328.898H235.488Z"
          fill={computedFillText}
        />
        <path
          d="M235.488 144.525C224.19 144.525 221.769 142.092 221.769 130.739V116.786C221.769 105.433 224.19 103 235.488 103L340.281 103C351.579 103 354 105.433 354 116.786V130.739C354 142.092 351.579 144.525 340.281 144.525H235.488Z"
          fill={computedFillText}
        />
      </svg>
    </Box>
  );
}
