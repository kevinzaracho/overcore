import type { FC, ComponentType } from "react";
import {
  Accordion,
  AccordionChevron,
  AccordionChevronProps,
  AccordionControl,
  AccordionControlProps,
  AccordionItem,
  AccordionItemProps,
  AccordionPanel,
  AccordionPanelProps,
  AccordionProps,
  Anchor,
  AnchorProps,
  Box,
  BoxProps,
  Button,
  ButtonProps,
  Container,
  ContainerProps,
  Grid,
  GridCol,
  GridColProps,
  GridProps,
  Group,
  GroupProps,
  List,
  ListItem,
  ListItemProps,
  ListProps,
  Paper,
  PaperProps,
  Stack,
  StackProps,
  Table,
  TableProps,
  Text,
  Textarea,
  TextareaProps,
  TextInput,
  TextInputProps,
  TextProps,
  Title,
  TitleProps,
} from "@mantine/core";

export interface TypeComponentPropsMap {
  Box: BoxProps;
  Group: GroupProps;
  Button: ButtonProps;
  Paper: PaperProps;
  Container: ContainerProps;
  Text: TextProps;
  Anchor: AnchorProps;
  Title: TitleProps;
  Grid: GridProps;
  GridCol: GridColProps;
  Stack: StackProps;
  TextInput: TextInputProps;
  Textarea: TextareaProps;
  List: ListProps;
  ListItem: ListItemProps;
  Table: TableProps;
  Accordion: AccordionProps;
  AccordionItem: AccordionItemProps;
  AccordionControl: AccordionControlProps;
  AccordionChevron: AccordionChevronProps;
  AccordionPanel: AccordionPanelProps;
}

export type TypeAvailableComponents = keyof TypeComponentPropsMap;

// Typed map of components - each component accepts its corresponding props
type ComponentsMap = { 
  [K in TypeAvailableComponents]: FC<TypeComponentPropsMap[K]> | ComponentType<TypeComponentPropsMap[K]> 
};

export const components: ComponentsMap = {
  Box,
  Group,
  Button,
  Paper,
  Container,
  Text,
  Anchor,
  Title,
  Grid,
  GridCol,
  Stack,
  TextInput,
  Textarea,
  List,
  ListItem,
  Table,
  Accordion,
  AccordionItem,
  AccordionControl,
  AccordionChevron,
  AccordionPanel,
};

export type TypeComponent = {
  [K in keyof TypeComponentPropsMap]: {
    id: string;
    type: K;
    props: Omit<Partial<TypeComponentPropsMap[K]>, "children">;
    children?: TypeComponent[];
  };
}[keyof TypeComponentPropsMap];
