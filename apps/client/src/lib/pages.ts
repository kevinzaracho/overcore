import { TypeComponent } from "./components";

export interface TypePage {
  id: string;
  displayName: string;
  children: TypePage[];
  components: TypeComponent[];
}
