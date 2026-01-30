/**
 * Audiences data
 * 
 * Target audience information for the Audience section.
 * Uses translation keys for i18n support.
 */

import type { Icon } from "@tabler/icons-react";
import { IconCode, IconBrush, IconRocket } from "@tabler/icons-react";

export interface Audience {
  icon: Icon;
  titleKey: string;
  descriptionKey: string;
  pointKeys: string[];
}

export const audiences: Audience[] = [
  {
    icon: IconCode,
    titleKey: "audience.frontendDevelopers.title",
    descriptionKey: "audience.frontendDevelopers.description",
    pointKeys: [
      "audience.frontendDevelopers.point1",
      "audience.frontendDevelopers.point2",
      "audience.frontendDevelopers.point3",
    ],
  },
  {
    icon: IconBrush,
    titleKey: "audience.designEngineers.title",
    descriptionKey: "audience.designEngineers.description",
    pointKeys: [
      "audience.designEngineers.point1",
      "audience.designEngineers.point2",
      "audience.designEngineers.point3",
    ],
  },
  {
    icon: IconRocket,
    titleKey: "audience.agenciesStartups.title",
    descriptionKey: "audience.agenciesStartups.description",
    pointKeys: [
      "audience.agenciesStartups.point1",
      "audience.agenciesStartups.point2",
      "audience.agenciesStartups.point3",
    ],
  },
];
