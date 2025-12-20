import { database as db } from "@lib/storage";
import { TypePageSaved, TypePageParsed } from "./pages.types";

export async function getPageTree() {
  const keys = await db.keys();

  const pagesKeys = keys.filter((key) => {
    return String(key).startsWith("page-");
  }) as string[];

  const pages = await db.getMany<TypePageSaved>(pagesKeys);

  const pageMap: Record<string, TypePageParsed> = {};

  pages.forEach((page: TypePageSaved) => {
    pageMap[page.id] = {
      id: page.id,
      name: page.name,
      children: [],
    };
  });

  const rootPages: TypePageParsed[] = [];

  pages.forEach((page: TypePageSaved) => {
    if (page.parentId) {
      const parentPage = pageMap[page.parentId];
      if (parentPage) {
        parentPage.children.push(pageMap[page.id]);
      }
    } else {
      rootPages.push(pageMap[page.id]);
    }
  });

  return rootPages;
}
