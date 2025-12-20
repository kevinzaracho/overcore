import { database as db } from "@lib/storage";
import { TypePageParsed, TypePageSaved } from "./pages.types";

export async function savePageTree(pages: TypePageParsed[]) {
  // Flatten the tree structure into a list
  const flattenedPages: TypePageSaved[] = [];

  function flatten(page: TypePageParsed, parentId?: string) {
    flattenedPages.push({
      id: page.id,
      name: page.name,
      parentId: parentId,
      childrenId: page.children.map((child) => child.id),
    });
    page.children.forEach((child) => flatten(child, page.id));
  }

  pages.forEach((page) => flatten(page));

  // Save each page to the database
  for (const page of flattenedPages) {
    await db.set(`page-${page.id}`, page);
  }

  return true;
}
