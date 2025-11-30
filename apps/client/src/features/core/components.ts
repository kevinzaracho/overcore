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

export const components = {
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

export type TypeAvailableComponents = keyof typeof components;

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

export type TypeComponent = {
  [K in keyof TypeComponentPropsMap]: {
    id: string;
    type: K;
    props: Omit<Partial<TypeComponentPropsMap[K]>, "children">;
    children?: TypeComponent[];
  };
}[keyof TypeComponentPropsMap];
