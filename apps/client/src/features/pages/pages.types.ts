export interface TypePageSaved {
  id: string;
  name: string;
  childrenId?: string[];
  parentId?: string;
}

export interface TypePageParsed {
  id: string;
  name: string;
  children: TypePageParsed[];
}
