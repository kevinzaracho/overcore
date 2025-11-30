import { modals } from "@mantine/modals";
import { LicensesContent } from "./LicensesContent";
import { LogoText } from "./LogoText";

export function openLicensesModal() {
  modals.open({
    title: <LogoText />,
    size: "lg",
    children: <LicensesContent />,
  });
}
